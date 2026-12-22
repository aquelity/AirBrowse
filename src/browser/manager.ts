import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  chromium,
  type Browser,
  type BrowserContext,
  type Page,
} from 'playwright-core';
import type { BrowserChannel, ResolvedConfig } from '../config/index.js';
import { ensureBackgroundBridgeDaemon } from './bridge-daemon.js';
import {
  ExtensionBridgeClient,
  type ExtensionBridgeStatus,
} from './extension-bridge.js';
import { ExtensionPage } from './extension-page.js';
import {
  allocateLocalDebugPort,
  clearSharedRuntime,
  isLocalCdpAlive,
  readSharedRuntime,
  writeSharedRuntime,
} from './shared-runtime.js';
import {
  mountTakeoverCapsule,
  setTakeoverCapsuleVisible,
  updateTakeoverCapsule,
} from './takeover-capsule.js';

export function parseExtensionTabPageId(pageId?: string): number | null {
  if (!pageId || typeof pageId !== 'string') return null;
  const match = /^tab:(\d+)$/.exec(pageId.trim());
  if (!match) return null;
  const tabId = Number(match[1]);
  return Number.isInteger(tabId) && tabId > 0 ? tabId : null;
}

export interface DetectedBrowser {
  available: boolean;
  channel?: 'chrome' | 'msedge';
  executablePath?: string;
  label: string;
}

export interface ManagedPageInfo {
  pageId: string;
  title: string;
  url: string;
  active: boolean;
}

export interface ConsoleErrorEntry {
  seq: number;
  text: string;
}

export interface FailedRequestEntry {
  seq: number;
  method: string;
  url: string;
  status?: number;
  errorText?: string;
}

export interface DownloadReceipt {
  seq: number;
  filename: string;
  savedPath?: string;
  status: 'pending' | 'completed' | 'failed';
  bytes?: number;
  error?: string;
}

export interface DialogReceipt {
  seq: number;
  type: string;
  message: string;
  action: 'accepted' | 'dismissed';
  promptText?: string;
}

export interface DialogPolicy {
  action: 'accept' | 'dismiss';
  promptText?: string;
}

export interface PageDiagnosticsSummary {
  consoleErrors?: string[];
  failedRequests?: string[];
}

export interface PageState {
  pageId: string;
  page: Page;
  observationVersion: number;
  savedTokens: number;
  isExtensionPage: boolean;
  lock: Promise<void>;
  nextDiagSeq: number;
  consoleErrors: ConsoleErrorEntry[];
  failedRequests: FailedRequestEntry[];
  downloads: DownloadReceipt[];
  pendingDownloads: Set<Promise<void>>;
  dialogs: DialogReceipt[];
  nextDialogPolicy?: DialogPolicy;
  lastChildPageId?: string;
}

const MAX_DIAG_BUFFER = 20;
const MAX_DOWNLOAD_BUFFER = 10;

function sanitizeDiagnosticUrl(rawUrl: string): string {
  const stripped = rawUrl.split(/[?#]/)[0] ?? rawUrl;
  return stripped.length > 140 ? `${stripped.slice(0, 137)}...` : stripped;
}

function reserveDownloadSavePath(homeDir: string, suggestedFilename: string): string {
  const dir = path.join(homeDir, 'downloads');
  fs.mkdirSync(dir, { recursive: true });
  const base = path.basename(suggestedFilename || 'download.bin').replace(/[<>:"/\\|?*\x00-\x1f]/g, '_') || 'download.bin';
  const ext = path.extname(base);
  const stem = ext ? base.slice(0, -ext.length) : base;
  for (let counter = 1; counter <= 200; counter += 1) {
    const candidate = path.join(dir, counter === 1 ? base : `${stem}-${counter}${ext}`);
    try {
      fs.closeSync(fs.openSync(candidate, 'wx'));
      return candidate;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    }
  }
  throw new Error('No available filename for this download');
}

function findExistingPath(candidates: string[]): string | undefined {
  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return undefined;
}

function cleanupStaleProfileLocks(profileDir: string): void {
  const lockPath = path.join(profileDir, 'SingletonLock');
  let linkTarget: string;
  try {
    linkTarget = fs.readlinkSync(lockPath);
  } catch {
    return;
  }
  const pidMatch = linkTarget.match(/-(\d+)$/);
  if (!pidMatch) return;
  const pid = Number(pidMatch[1]);
  if (!Number.isInteger(pid) || pid <= 0) return;

  try {
    process.kill(pid, 0);
    // Process is still alive; leave lock intact
    return;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== 'ESRCH') {
      return;
    }
  }

  for (const name of ['SingletonLock', 'SingletonSocket', 'SingletonCookie']) {
    try {
      fs.unlinkSync(path.join(profileDir, name));
    } catch {
      // Ignore missing lock artifacts
    }
  }
}

export function detectLocalBrowser(
  preferred: BrowserChannel = 'auto',
  platform: NodeJS.Platform = process.platform
): DetectedBrowser {
  const macChrome = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary',
  ];
  const macEdge = ['/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'];

  const localAppData = process.env.LOCALAPPDATA ?? '';
  const winChrome = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    localAppData ? path.join(localAppData, 'Google', 'Chrome', 'Application', 'chrome.exe') : '',
  ];
  const winEdge = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];

  const linuxChrome = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable'];
  const linuxEdge = ['/usr/bin/microsoft-edge', '/usr/bin/microsoft-edge-stable'];

  const chromePaths =
    platform === 'darwin' ? macChrome : platform === 'win32' ? winChrome : linuxChrome;
  const edgePaths =
    platform === 'darwin' ? macEdge : platform === 'win32' ? winEdge : linuxEdge;

  if (preferred === 'chrome' || preferred === 'auto') {
    const foundChrome = findExistingPath(chromePaths);
    if (foundChrome) {
      return {
        available: true,
        channel: 'chrome',
        executablePath: foundChrome,
        label: `Google Chrome (${foundChrome})`,
      };
    }
  }

  if (preferred === 'msedge' || preferred === 'auto') {
    const foundEdge = findExistingPath(edgePaths);
    if (foundEdge) {
      return {
        available: true,
        channel: 'msedge',
        executablePath: foundEdge,
        label: `Microsoft Edge (${foundEdge})`,
      };
    }
  }

  try {
    const bundled = chromium.executablePath();
    if (bundled && fs.existsSync(bundled)) {
      return {
        available: true,
        executablePath: bundled,
        label: `Playwright Chromium (${bundled})`,
      };
    }
  } catch {
    // Playwright bundled chromium not installed
  }

  return {
    available: false,
    label: 'Not installed',
  };
}

export interface BrowserLaunchOverride {
  browser?: BrowserChannel;
  cdpUrl?: string;
}

export class BrowserSessionManager {
  private context: BrowserContext | null = null;
  private cdpBrowser: Browser | null = null;
  private isCdpSession = false;
  private isExtensionSession = false;
  private extensionClient: ExtensionBridgeClient | null = null;
  private extensionPagesByTabId = new Map<number, PageState>();
  private isAutoSharedSession = false;
  private isDetachedLaunch = false;
  private keepOpenOnExit = true;
  private ownedRuntimeFile: { profileDir: string; port: number } | null = null;
  private ownedPages = new Set<Page>();
  private activeBrowserLabel = '';
  private activeSessionKey = '';
  private launchPromise: Promise<BrowserContext> | null = null;
  private pages = new Map<string, PageState>();
  private pageCounter = 0;
  private activePageId: string | null = null;

  private resetState(): void {
    if (this.ownedRuntimeFile) {
      clearSharedRuntime(this.ownedRuntimeFile.profileDir, this.ownedRuntimeFile.port);
      this.ownedRuntimeFile = null;
    }
    this.context = null;
    this.cdpBrowser = null;
    this.isCdpSession = false;
    this.isExtensionSession = false;
    this.extensionPagesByTabId.clear();
    this.isAutoSharedSession = false;
    this.isDetachedLaunch = false;
    this.ownedPages.clear();
    this.activeBrowserLabel = '';
    this.activeSessionKey = '';
    this.pages.clear();
    this.activePageId = null;
  }

  async warmUpExtensionBridge(config: ResolvedConfig): Promise<void> {
    const port = config.browser.extensionBridgePort;
    if (!Number.isInteger(port) || port <= 0) return;
    const daemon = await ensureBackgroundBridgeDaemon({
      homeDir: config.homeDir,
      port,
      waitForReadyMs: 1500,
    }).catch(() => ({ started: false, alreadyRunning: false }));
    if (daemon.started || daemon.alreadyRunning) {
      return;
    }
    if (this.extensionClient && this.extensionClient.getPort() !== port) {
      await this.extensionClient.close().catch(() => {});
      this.extensionClient = null;
    }
    if (!this.extensionClient) {
      this.extensionClient = new ExtensionBridgeClient({
        port,
        homeDir: config.homeDir,
        metricsPath: config.metricsPath,
      });
    }
    await this.extensionClient.ensureReady(0).catch(() => {});
  }

  private async ensureExtensionBridge(
    config: ResolvedConfig,
    requireAllowControl = true
  ): Promise<{ client: ExtensionBridgeClient; status: ExtensionBridgeStatus }> {
    const port = config.browser.extensionBridgePort;
    if (this.extensionClient && this.extensionClient.getPort() !== port) {
      await this.extensionClient.close().catch(() => {});
      this.extensionClient = null;
    }
    if (!this.extensionClient) {
      this.extensionClient = new ExtensionBridgeClient({
        port,
        homeDir: config.homeDir,
        metricsPath: config.metricsPath,
      });
    }
    const status = await this.extensionClient.ensureReady(3500);
    if (!status.connected) {
      throw new Error(
        `AirBrowse Companion extension is not connected on 127.0.0.1:${port}. Open Chrome/Edge with the AirBrowse Companion extension enabled, or switch Browser Mode back to "Managed Browser" in AirBrowse Console.`
      );
    }
    if (requireAllowControl && !status.allowAiControl) {
      throw new Error(
        'AI browser control is paused in the AirBrowse Companion extension. Open the extension popup and turn on "Allow AI to use this browser".'
      );
    }
    return { client: this.extensionClient, status };
  }

  private async tryAttachSharedRuntime(
    profileDir: string,
    detected: DetectedBrowser,
    headless: boolean,
    targetKey: string
  ): Promise<BrowserContext | null> {
    const runtime = readSharedRuntime(profileDir);
    if (!runtime || runtime.headless !== headless) {
      return null;
    }
    const alive = await isLocalCdpAlive(runtime.port);
    if (!alive) {
      clearSharedRuntime(profileDir, runtime.port);
      return null;
    }
    try {
      const browser = await chromium.connectOverCDP(`http://localhost:${runtime.port}`);
      const existingContext = browser.contexts()[0] ?? (await browser.newContext());
      this.cdpBrowser = browser;
      this.context = existingContext;
      this.isCdpSession = true;
      this.isAutoSharedSession = true;
      this.activeBrowserLabel = `${detected.label} (shared)`;
      this.activeSessionKey = targetKey;
      browser.on('disconnected', () => {
        if (this.cdpBrowser === browser) {
          this.resetState();
        }
      });
      existingContext.on('close', () => {
        if (this.context === existingContext) {
          this.resetState();
        }
      });
      return existingContext;
    } catch {
      return null;
    }
  }

  private async launchDetachedContext(
    executablePath: string,
    profileDir: string,
    debugPort: number,
    detected: DetectedBrowser,
    headless: boolean,
    targetKey: string,
    homeDir: string
  ): Promise<BrowserContext | null> {
    const args = [
      `--user-data-dir=${profileDir}`,
      `--remote-debugging-port=${debugPort}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--window-size=1280,800',
      ...(headless ? ['--headless=new'] : []),
      ...(process.platform === 'linux' ? ['--no-sandbox'] : []),
    ];

    let exitedEarly = false;
    let spawnFailed = false;
    const child = spawn(executablePath, args, {
      detached: true,
      stdio: 'ignore',
      windowsHide: headless,
    });
    child.on('exit', () => {
      exitedEarly = true;
    });
    child.on('error', () => {
      spawnFailed = true;
    });
    child.unref();

    const deadline = Date.now() + 10000;
    let ready = false;
    while (Date.now() < deadline) {
      if (spawnFailed || exitedEarly) {
        break;
      }
      if (await isLocalCdpAlive(debugPort, 300)) {
        ready = true;
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 150));
    }

    if (!ready) {
      return null;
    }

    writeSharedRuntime(profileDir, {
      port: debugPort,
      pid: child.pid ?? process.pid,
      headless,
      channel: detected.channel ?? 'chromium',
      startedAt: new Date().toISOString(),
    });

    try {
      const browser = await chromium.connectOverCDP(`http://localhost:${debugPort}`);
      const existingContext = browser.contexts()[0] ?? (await browser.newContext());
      this.cdpBrowser = browser;
      this.context = existingContext;
      this.isCdpSession = true;
      this.isAutoSharedSession = true;
      this.isDetachedLaunch = true;
      this.activeBrowserLabel = detected.label;
      this.activeSessionKey = targetKey;
      browser.on('disconnected', () => {
        if (this.cdpBrowser === browser) {
          this.resetState();
        }
      });
      existingContext.on('close', () => {
        if (this.context === existingContext) {
          this.resetState();
        }
      });
      for (const page of existingContext.pages()) {
        if (!page.isClosed()) {
          this.registerPage(page, homeDir);
        }
      }
      return existingContext;
    } catch {
      return null;
    }
  }

  private isClosedError(error: unknown): boolean {
    const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
    return (
      msg.includes('has been closed') ||
      msg.includes('target closed') ||
      msg.includes('browser closed') ||
      msg.includes('context closed') ||
      msg.includes('connection closed')
    );
  }

  private pruneClosedPages(): void {
    for (const [id, state] of this.pages.entries()) {
      if (state.page.isClosed()) {
        this.pages.delete(id);
      }
    }
    if (this.activePageId && !this.pages.has(this.activePageId)) {
      this.activePageId = this.pages.keys().next().value ?? null;
    }
  }

  async ensureSession(
    config: ResolvedConfig,
    override?: BrowserLaunchOverride
  ): Promise<BrowserContext> {
    if (this.launchPromise) {
      await this.launchPromise.catch(() => {});
    }
    const promise = this.ensureSessionInternal(config, override);
    this.launchPromise = promise;
    try {
      return await promise;
    } finally {
      if (this.launchPromise === promise) {
        this.launchPromise = null;
      }
    }
  }

  private async ensureSessionInternal(
    config: ResolvedConfig,
    override?: BrowserLaunchOverride
  ): Promise<BrowserContext> {
    const effectiveCdpUrl = override?.cdpUrl
      ? override.cdpUrl
      : override?.browser
        ? undefined
        : config.browser.cdpUrl;
    this.keepOpenOnExit = config.browser.keepOpenOnExit;
    const effectiveChannel: BrowserChannel = override?.browser ?? config.browser.channel;
    const targetKey = effectiveCdpUrl
      ? `cdp:${effectiveCdpUrl}`
      : `channel:${effectiveChannel}:${config.browser.headless ? 'headless' : 'headed'}:${config.browser.keepOpenOnExit ? 'keep' : 'managed'}`;

    if (this.context && this.activeSessionKey && this.activeSessionKey !== targetKey) {
      await this.closeSession();
    }

    if (this.context) {
      if (this.cdpBrowser && !this.cdpBrowser.isConnected()) {
        this.resetState();
      } else {
        const browserRef = this.context.browser();
        if (browserRef && !browserRef.isConnected()) {
          this.resetState();
        } else {
          this.pruneClosedPages();
          return this.context;
        }
      }
    }

    if (effectiveCdpUrl) {
      let browser: Browser;
      try {
        browser = await chromium.connectOverCDP(effectiveCdpUrl);
      } catch (err) {
        const detail = err instanceof Error ? err.message : String(err);
        throw new Error(
          `Failed to connect via CDP (${effectiveCdpUrl}): ${detail}. Make sure Chrome/Edge was started with --remote-debugging-port, or clear browser.cdpUrl in AirBrowse settings to use persistent profile mode.`
        );
      }
      this.cdpBrowser = browser;
      this.isCdpSession = true;
      const existingContext = browser.contexts()[0] ?? (await browser.newContext());
      this.context = existingContext;
      this.activeBrowserLabel = `CDP (${effectiveCdpUrl})`;
      this.activeSessionKey = targetKey;
      browser.on('disconnected', () => {
        if (this.cdpBrowser === browser) {
          this.resetState();
        }
      });
      existingContext.on('close', () => {
        if (this.context === existingContext) {
          this.resetState();
        }
      });
      for (const page of existingContext.pages()) {
        if (!page.isClosed()) {
          this.registerPage(page, config.homeDir);
        }
      }
      return existingContext;
    }

    const detected = detectLocalBrowser(effectiveChannel);
    if (!detected.available) {
      throw new Error(
        `Requested browser (${effectiveChannel}) is not installed. Install Chrome/Edge or run: pnpm exec playwright-core install chromium`
      );
    }

    const profileSuffix =
      detected.channel === 'msedge'
        ? '-msedge'
        : detected.channel === 'chrome'
          ? ''
          : '-chromium';
    const profileDir = `${config.browser.profileDir}${profileSuffix}`;
    fs.mkdirSync(profileDir, { recursive: true });

    const attachedShared = await this.tryAttachSharedRuntime(
      profileDir,
      detected,
      config.browser.headless,
      targetKey
    );
    if (attachedShared) {
      return attachedShared;
    }

    cleanupStaleProfileLocks(profileDir);
    const debugPort = await allocateLocalDebugPort();

    if (config.browser.keepOpenOnExit && detected.executablePath && debugPort) {
      const detachedBackoffsMs = [600, 1200];
      for (let attempt = 0; attempt <= detachedBackoffsMs.length; attempt++) {
        const detachedCtx = await this.launchDetachedContext(
          detected.executablePath,
          profileDir,
          debugPort,
          detected,
          config.browser.headless,
          targetKey,
          config.homeDir
        );
        if (detachedCtx) {
          return detachedCtx;
        }
        const waitMs = detachedBackoffsMs[attempt];
        if (waitMs !== undefined) {
          await new Promise((resolve) => setTimeout(resolve, waitMs));
          const retryShared = await this.tryAttachSharedRuntime(
            profileDir,
            detected,
            config.browser.headless,
            targetKey
          );
          if (retryShared) {
            return retryShared;
          }
          cleanupStaleProfileLocks(profileDir);
        }
      }
      throw new Error(
        `Browser profile directory "${profileDir}" is currently locked by another running ${detected.label} window (for example, another AI client such as Codex, Claude Code, or Cursor). Close that browser window (or call browser_session(close) in the other client) and retry, or configure a shared CDP URL in AirBrowse Settings. Do not silently switch to a different browser unless the user asks.`
      );
    }

    const launchOptions: Parameters<typeof chromium.launchPersistentContext>[1] = {
      headless: config.browser.headless,
      chromiumSandbox: process.platform !== 'linux',
      viewport: { width: 1280, height: 800 },
      ignoreDefaultArgs: ['--enable-automation'],
      args: [
        '--no-first-run',
        '--no-default-browser-check',
        ...(debugPort ? [`--remote-debugging-port=${debugPort}`] : []),
      ],
    };

    if (detected.executablePath) {
      launchOptions.executablePath = detected.executablePath;
    } else if (detected.channel) {
      launchOptions.channel = detected.channel;
    }

    let context: BrowserContext | null = null;
    const launchBackoffsMs = [600, 1200];
    for (let attempt = 0; attempt <= launchBackoffsMs.length; attempt++) {
      try {
        context = await chromium.launchPersistentContext(profileDir, launchOptions);
        break;
      } catch (error) {
        if (!this.isClosedError(error)) {
          throw error;
        }
        const waitMs = launchBackoffsMs[attempt];
        if (waitMs !== undefined) {
          await new Promise((resolve) => setTimeout(resolve, waitMs));
          const retryShared = await this.tryAttachSharedRuntime(
            profileDir,
            detected,
            config.browser.headless,
            targetKey
          );
          if (retryShared) {
            return retryShared;
          }
          cleanupStaleProfileLocks(profileDir);
          continue;
        }
        throw new Error(
          `Browser profile directory "${profileDir}" is currently locked by another running ${detected.label} window (for example, another AI client such as Codex, Claude Code, or Cursor). Close that browser window (or call browser_session(close) in the other client) and retry, or configure a shared CDP URL in AirBrowse Settings. Do not silently switch to a different browser unless the user asks.`
        );
      }
    }
    if (!context) {
      throw new Error(`Failed to launch ${detected.label}.`);
    }
    this.context = context;
    this.isCdpSession = false;
    this.isAutoSharedSession = false;
    this.activeBrowserLabel = detected.label;
    this.activeSessionKey = targetKey;
    if (debugPort) {
      writeSharedRuntime(profileDir, {
        port: debugPort,
        pid: process.pid,
        headless: config.browser.headless,
        channel: detected.channel ?? 'chromium',
        startedAt: new Date().toISOString(),
      });
      this.ownedRuntimeFile = { profileDir, port: debugPort };
    }

    context.on('close', () => {
      if (this.context === context) {
        this.resetState();
      }
    });
    const browserRef = context.browser();
    if (browserRef) {
      browserRef.on('disconnected', () => {
        if (this.context === context) {
          this.resetState();
        }
      });
    }

    for (const page of context.pages()) {
      if (!page.isClosed()) {
        this.registerPage(page, config.homeDir);
      }
    }
    return context;
  }

  private registerPage(page: Page, homeDir: string, options?: { isExtensionPage?: boolean; lang?: 'zh-CN' | 'en' | 'auto' }): PageState {
    for (const state of this.pages.values()) {
      if (state.page === page) {
        return state;
      }
    }
    this.pageCounter += 1;
    const pageId = `page_${this.pageCounter}`;
    const isExtensionPage = Boolean(options?.isExtensionPage);
    const state: PageState = {
      pageId,
      page,
      observationVersion: 1,
      savedTokens: 0,
      isExtensionPage,
      lock: Promise.resolve(),
      nextDiagSeq: 0,
      consoleErrors: [],
      failedRequests: [],
      downloads: [],
      pendingDownloads: new Set(),
      dialogs: [],
    };
    this.pages.set(pageId, state);
    if (!this.activePageId) {
      this.activePageId = pageId;
    }

    const pushConsoleError = (rawText: string) => {
      const cleaned = rawText.replace(/\s+/g, ' ').trim().slice(0, 200);
      if (!cleaned) return;
      state.nextDiagSeq += 1;
      state.consoleErrors.push({ seq: state.nextDiagSeq, text: cleaned });
      if (state.consoleErrors.length > MAX_DIAG_BUFFER) {
        state.consoleErrors.shift();
      }
    };

    const pushFailedRequest = (entry: Omit<FailedRequestEntry, 'seq'>) => {
      state.nextDiagSeq += 1;
      state.failedRequests.push({ seq: state.nextDiagSeq, ...entry });
      if (state.failedRequests.length > MAX_DIAG_BUFFER) {
        state.failedRequests.shift();
      }
    };

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        pushConsoleError(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pushConsoleError(`Uncaught: ${err instanceof Error ? err.message : String(err)}`);
    });
    page.on('response', (res) => {
      const status = res.status();
      if (status >= 400) {
        const req = res.request();
        pushFailedRequest({
          method: req.method(),
          url: sanitizeDiagnosticUrl(res.url()),
          status,
        });
      }
    });
    page.on('requestfailed', (req) => {
      const errorText = req.failure()?.errorText ?? 'request_failed';
      if (/ERR_ABORTED/i.test(errorText)) return;
      pushFailedRequest({
        method: req.method(),
        url: sanitizeDiagnosticUrl(req.url()),
        errorText: errorText.slice(0, 80),
      });
    });
    page.on('download', (download) => {
      state.nextDiagSeq += 1;
      const receipt: DownloadReceipt = {
        seq: state.nextDiagSeq,
        filename: download.suggestedFilename() || 'download.bin',
        status: 'pending',
      };
      state.downloads.push(receipt);
      if (state.downloads.length > MAX_DOWNLOAD_BUFFER) {
        state.downloads.shift();
      }
      const task = (async () => {
        let dest: string | undefined;
        try {
          dest = reserveDownloadSavePath(homeDir, receipt.filename);
          await download.saveAs(dest);
          receipt.savedPath = dest;
          receipt.status = 'completed';
          try {
            receipt.bytes = fs.statSync(dest).size;
          } catch {
            // Ignore stat error
          }
        } catch (err) {
          if (dest) {
            await fs.promises.unlink(dest).catch(() => {});
          }
          receipt.status = 'failed';
          receipt.error = err instanceof Error ? err.message.slice(0, 140) : String(err).slice(0, 140);
        }
      })();
      state.pendingDownloads.add(task);
      void task.finally(() => state.pendingDownloads.delete(task));
    });
    page.on('dialog', (dialog) => {
      const policy = state.nextDialogPolicy;
      state.nextDialogPolicy = undefined;
      const shouldAccept = policy ? policy.action === 'accept' : true;
      const dialogType = dialog.type();
      const message = dialog.message().replace(/\s+/g, ' ').trim().slice(0, 240);
      const promptText = dialogType === 'prompt' ? (policy?.promptText ?? dialog.defaultValue()) : undefined;
      state.nextDiagSeq += 1;
      state.dialogs.push({
        seq: state.nextDiagSeq,
        type: dialogType,
        message,
        action: shouldAccept ? 'accepted' : 'dismissed',
        ...(promptText !== undefined ? { promptText } : {}),
      });
      if (state.dialogs.length > MAX_DIAG_BUFFER) {
        state.dialogs.shift();
      }
      if (shouldAccept) {
        void dialog.accept(promptText).catch(() => {});
      } else {
        void dialog.dismiss().catch(() => {});
      }
    });
    if (!isExtensionPage) {
      page.on('popup', (popup) => {
        this.ownedPages.add(popup);
        popup.on('close', () => this.ownedPages.delete(popup));
        const childState = this.registerPage(popup, homeDir, {
          isExtensionPage: false,
          lang: options?.lang,
        });
        state.lastChildPageId = childState.pageId;
      });
    }

    page.on('framenavigated', (frame) => {
      if (frame === page.mainFrame()) {
        state.observationVersion += 1;
      }
    });
    if (!isExtensionPage) {
      page.on('load', () => {
        void mountTakeoverCapsule(page, {
          savedTokens: state.savedTokens,
          lang: options?.lang ?? 'zh-CN',
          showDetach: false,
        });
      });
    }
    page.on('close', () => {
      this.pages.delete(pageId);
      if (this.activePageId === pageId) {
        this.activePageId = this.pages.keys().next().value ?? null;
      }
    });

    return state;
  }

  collectDiagnostics(
    state: PageState,
    options?: { sinceSeq?: number; maxItems?: number }
  ): PageDiagnosticsSummary | undefined {
    const sinceSeq = options?.sinceSeq ?? 0;
    const maxItems = options?.maxItems ?? 5;
    const consoleErrors = state.consoleErrors
      .filter((e) => e.seq > sinceSeq)
      .slice(-maxItems)
      .map((e) => e.text);
    const failedRequests = state.failedRequests
      .filter((r) => r.seq > sinceSeq)
      .slice(-maxItems)
      .map((r) =>
        r.status
          ? `${r.method} ${r.url} -> ${r.status}`
          : `${r.method} ${r.url} (${r.errorText ?? 'failed'})`
      );
    if (consoleErrors.length === 0 && failedRequests.length === 0) {
      return undefined;
    }
    return {
      ...(consoleErrors.length > 0 ? { consoleErrors } : {}),
      ...(failedRequests.length > 0 ? { failedRequests } : {}),
    };
  }

  async collectDownloads(
    state: PageState,
    options?: { sinceSeq?: number; waitMs?: number; maxItems?: number }
  ): Promise<Array<Omit<DownloadReceipt, 'seq'>> | undefined> {
    const sinceSeq = options?.sinceSeq ?? 0;
    const maxItems = options?.maxItems ?? 5;
    if (state.pendingDownloads.size > 0) {
      const waitMs = options?.waitMs ?? 3000;
      await Promise.race([
        Promise.allSettled(Array.from(state.pendingDownloads)),
        new Promise((resolve) => setTimeout(resolve, waitMs)),
      ]);
    }
    const matched = state.downloads
      .filter((d) => d.seq > sinceSeq)
      .slice(-maxItems)
      .map(({ seq: _seq, ...rest }) => rest);
    return matched.length > 0 ? matched : undefined;
  }

  async setDialogPolicy(state: PageState, policy?: DialogPolicy): Promise<void> {
    state.nextDialogPolicy = policy;
    if (state.isExtensionPage && this.extensionClient) {
      const maybeExt = state.page as unknown as ExtensionPage;
      if (typeof maybeExt.tabId === 'number') {
        await this.extensionClient
          .sendCommand('setDialogPolicy', { tabId: maybeExt.tabId, policy: policy ?? null }, 1500)
          .catch(() => {});
      }
    }
  }

  async collectDialogs(
    state: PageState,
    options?: { sinceSeq?: number; maxItems?: number }
  ): Promise<Array<Omit<DialogReceipt, 'seq'>> | undefined> {
    const maxItems = options?.maxItems ?? 5;
    if (state.isExtensionPage && this.extensionClient) {
      const maybeExt = state.page as unknown as ExtensionPage;
      if (typeof maybeExt.tabId === 'number') {
        const res = await this.extensionClient
          .sendCommand<{ dialogs?: Array<Omit<DialogReceipt, 'seq'>> }>('consumeDialogs', { tabId: maybeExt.tabId }, 1500)
          .catch(() => null);
        const list = res?.dialogs ?? [];
        return list.length > 0 ? list.slice(-maxItems) : undefined;
      }
      return undefined;
    }
    const sinceSeq = options?.sinceSeq ?? 0;
    const matched = state.dialogs
      .filter((d) => d.seq > sinceSeq)
      .slice(-maxItems)
      .map(({ seq: _seq, ...rest }) => rest);
    return matched.length > 0 ? matched : undefined;
  }

  async consumeOpenedTab(
    state: PageState,
    config: ResolvedConfig,
    waitMs = 250
  ): Promise<PageState | null> {
    if (state.isExtensionPage && this.extensionClient) {
      const maybeExt = state.page as unknown as ExtensionPage;
      if (typeof maybeExt.tabId !== 'number') return null;
      if (waitMs > 0) {
        await new Promise((r) => setTimeout(r, Math.min(waitMs, 300)));
      }
      const res = await this.extensionClient
        .sendCommand<{ tabId?: number; url?: string; title?: string } | null>(
          'consumeChildTab',
          { openerTabId: maybeExt.tabId },
          1500
        )
        .catch(() => null);
      if (!res || typeof res.tabId !== 'number') return null;
      const resolvedId = await this.resolvePageId(config, `tab:${res.tabId}`).catch(() => undefined);
      if (!resolvedId) return null;
      const child = this.pages.get(resolvedId);
      if (!child || child.page.isClosed()) return null;
      this.activePageId = child.pageId;
      return child;
    }
    if (!state.lastChildPageId && waitMs > 0) {
      const deadline = Date.now() + Math.min(waitMs, 400);
      while (!state.lastChildPageId && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 40));
      }
    }
    const childId = state.lastChildPageId;
    state.lastChildPageId = undefined;
    if (!childId) return null;
    const child = this.pages.get(childId);
    if (!child || child.page.isClosed()) return null;
    this.activePageId = child.pageId;
    return child;
  }

  async resolvePageId(config: ResolvedConfig, pageId?: string): Promise<string | undefined> {
    const tabId = parseExtensionTabPageId(pageId);
    if (tabId === null) {
      return pageId;
    }
    if (this.context && !this.isExtensionSession) {
      await this.closeSession();
    }
    const { client } = await this.ensureExtensionBridge(config, true);
    this.isExtensionSession = true;
    this.activeBrowserLabel = 'AirBrowse Companion (Extension)';
    this.activeSessionKey = `extension:${config.browser.extensionBridgePort}`;
    this.pruneClosedPages();

    const existing = this.extensionPagesByTabId.get(tabId);
    if (existing && !existing.page.isClosed() && this.pages.has(existing.pageId)) {
      this.activePageId = existing.pageId;
      return existing.pageId;
    }
    if (existing) {
      this.extensionPagesByTabId.delete(tabId);
    }

    const attached = await client.sendCommand<{ tabId: number; url?: string; title?: string }>(
      'attachTab',
      { tabId },
      5000
    );
    const extPage = new ExtensionPage(client, {
      tabId,
      url: attached?.url || '',
      title: attached?.title || '',
      ownedByAi: false,
    });
    const state = this.registerPage(extPage.asPlaywrightPage(), config.homeDir, {
      isExtensionPage: true,
      lang: config.ui.lang,
    });
    this.extensionPagesByTabId.set(tabId, state);
    extPage.on('close', () => {
      this.extensionPagesByTabId.delete(tabId);
    });
    this.activePageId = state.pageId;
    return state.pageId;
  }

  async recordTabSavedTokens(state: PageState, deltaTokens: number, config: ResolvedConfig): Promise<void> {
    const safeDelta = Math.max(0, Math.round(deltaTokens));
    if (safeDelta <= 0) return;
    state.savedTokens += safeDelta;
    if (state.isExtensionPage && this.extensionClient) {
      const maybeExt = state.page as unknown as ExtensionPage;
      if (typeof maybeExt.tabId === 'number') {
        await this.extensionClient
          .sendCommand(
            'updateTabCapsule',
            {
              tabId: maybeExt.tabId,
              savedTokens: state.savedTokens,
              delta: safeDelta,
              lang: config.ui.lang,
            },
            1500
          )
          .catch(() => {});
      }
      return;
    }
    await updateTakeoverCapsule(state.page, state.savedTokens, safeDelta, config.ui.lang);
  }

  async publishTaskPulse(
    state: PageState | undefined,
    pulse: {
      active: boolean;
      status?: string;
      stepSummary?: string;
      stepIndex?: number;
      totalSteps?: number;
      title?: string;
      url?: string;
    }
  ): Promise<void> {
    if (!this.extensionClient) return;
    const maybeExt = state?.isExtensionPage ? (state.page as unknown as ExtensionPage) : undefined;
    const tabId = maybeExt && typeof maybeExt.tabId === 'number' ? maybeExt.tabId : undefined;
    await this.extensionClient
      .sendCommand(
        'updateTaskPulse',
        {
          tabId,
          active: pulse.active,
          status: pulse.status ?? (pulse.active ? 'running' : 'idle'),
          stepSummary: pulse.stepSummary ?? '',
          stepIndex: pulse.stepIndex,
          totalSteps: pulse.totalSteps,
          title: pulse.title ?? '',
          url: pulse.url ?? '',
        },
        1200
      )
      .catch(() => {});
  }

  async consumeUserInterrupt(): Promise<boolean> {
    if (!this.extensionClient) return false;
    const res = await this.extensionClient
      .sendCommand('__consumeInterrupt', {}, 1000)
      .catch(() => null);
    return Boolean(res && typeof res === 'object' && (res as { interrupted?: boolean }).interrupted);
  }

  async withCapsuleHiddenForScreenshot<T>(page: Page, state: PageState, fn: () => Promise<T>): Promise<T> {
    if (state.isExtensionPage) {
      return fn();
    }
    await setTakeoverCapsuleVisible(page, false);
    try {
      return await fn();
    } finally {
      await setTakeoverCapsuleVisible(page, true);
    }
  }

  async openPage(
    config: ResolvedConfig,
    options: {
      url: string;
      pageId?: string;
      newTab?: boolean;
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle';
      browser?: BrowserChannel;
      cdpUrl?: string;
    }
  ): Promise<{ pageId: string; title: string; url: string; browser: string; isLoginSuspected: boolean }> {
    const parsedTabId = parseExtensionTabPageId(options.pageId);
    const useExtension =
      (config.browser.mode === 'extension' || parsedTabId !== null) && !options.browser && !options.cdpUrl;

    if (useExtension) {
      if (this.context && !this.isExtensionSession) {
        await this.closeSession();
      }
      const { client } = await this.ensureExtensionBridge(config, true);
      this.isExtensionSession = true;
      this.activeBrowserLabel = 'AirBrowse Companion (Extension)';
      this.activeSessionKey = `extension:${config.browser.extensionBridgePort}`;
      this.pruneClosedPages();

      const resolvedPageId = parsedTabId !== null ? await this.resolvePageId(config, options.pageId) : options.pageId;
      let state: PageState | undefined;
      if (resolvedPageId) {
        state = this.pages.get(resolvedPageId);
      } else if (!options.newTab && this.activePageId) {
        state = this.pages.get(this.activePageId);
      }
      if (state && state.page.isClosed()) {
        this.pages.delete(state.pageId);
        state = undefined;
      }

      const timeoutMs = Math.max(config.tuning.actionTimeoutMs, 15000);
      if (state) {
        this.activePageId = state.pageId;
        await state.page.goto(options.url, {
          waitUntil: options.waitUntil ?? 'domcontentloaded',
          timeout: timeoutMs,
        });
      } else {
        const opened = await client.sendCommand<{ tabId: number; url: string; title?: string }>(
          'openTab',
          { url: options.url, timeoutMs },
          timeoutMs + 3000
        );
        if (!opened || !Number.isInteger(opened.tabId)) {
          throw new Error('Companion extension failed to open a new tab');
        }
        const extPage = new ExtensionPage(client, {
          tabId: opened.tabId,
          url: opened.url || options.url,
          title: opened.title || '',
          ownedByAi: true,
        });
        state = this.registerPage(extPage.asPlaywrightPage(), config.homeDir, {
          isExtensionPage: true,
          lang: config.ui.lang,
        });
        this.extensionPagesByTabId.set(opened.tabId, state);
        extPage.on('close', () => {
          this.extensionPagesByTabId.delete(opened.tabId);
        });
        this.activePageId = state.pageId;
      }

      state.observationVersion += 1;
      const title = await state.page.title().catch(() => '');
      const url = state.page.url();
      const isLoginSuspected = await this.detectLoginPage(state.page, url, title);
      if (isLoginSuspected) {
        const maybeExt = state.page as unknown as ExtensionPage;
        if (typeof maybeExt.tabId === 'number') {
          void client.sendCommand('activateTab', { tabId: maybeExt.tabId, focusWindow: false }).catch(() => {});
        }
      }
      return {
        pageId: state.pageId,
        title,
        url,
        browser: this.activeBrowserLabel,
        isLoginSuspected,
      };
    }

    if (this.isExtensionSession) {
      await this.closeSession();
    }

    const launchOverride: BrowserLaunchOverride | undefined =
      options.browser || options.cdpUrl
        ? { browser: options.browser, cdpUrl: options.cdpUrl }
        : undefined;

    const acquireState = async (): Promise<PageState> => {
      const context = await this.ensureSession(config, launchOverride);
      this.pruneClosedPages();
      let state: PageState | undefined;

      if (options.pageId) {
        state = this.pages.get(options.pageId);
      } else if (!options.newTab && this.activePageId) {
        state = this.pages.get(this.activePageId);
      }

      if (state && state.page.isClosed()) {
        this.pages.delete(state.pageId);
        state = undefined;
      }

      if (!state) {
        const page = await context.newPage();
        if (this.isAutoSharedSession) {
          this.ownedPages.add(page);
          page.on('close', () => this.ownedPages.delete(page));
        }
        state = this.registerPage(page, config.homeDir, { isExtensionPage: false, lang: config.ui.lang });
      }
      return state;
    };

    let state: PageState | undefined;
    try {
      state = await acquireState();
      this.activePageId = state.pageId;
      await state.page.goto(options.url, {
        waitUntil: options.waitUntil ?? 'domcontentloaded',
        timeout: Math.max(config.tuning.actionTimeoutMs, 15000),
      });
    } catch (error) {
      if (!this.isClosedError(error)) {
        throw error;
      }
      const browserStillConnected =
        Boolean(state) &&
        state!.page.isClosed() &&
        ((this.cdpBrowser && this.cdpBrowser.isConnected()) ||
          Boolean(this.context?.browser()?.isConnected()));
      if (browserStillConnected) {
        this.pruneClosedPages();
      } else {
        // Force a clean session reset when context/browser closed or newPage() failed
        await this.closeSession();
      }
      state = await acquireState();
      this.activePageId = state.pageId;
      await state.page.goto(options.url, {
        waitUntil: options.waitUntil ?? 'domcontentloaded',
        timeout: Math.max(config.tuning.actionTimeoutMs, 15000),
      });
    }

    state.observationVersion += 1;
    void mountTakeoverCapsule(state.page, {
      savedTokens: state.savedTokens,
      lang: config.ui.lang,
      showDetach: false,
    });

    const title = await state.page.title().catch(() => '');
    const url = state.page.url();
    const isLoginSuspected = await this.detectLoginPage(state.page, url, title);

    return {
      pageId: state.pageId,
      title,
      url,
      browser: this.activeBrowserLabel,
      isLoginSuspected,
    };
  }

  private async detectLoginPage(page: Page, url: string, title: string): Promise<boolean> {
    const lowerUrl = url.toLowerCase();
    const lowerTitle = title.toLowerCase();
    if (
      lowerUrl.includes('login') ||
      lowerUrl.includes('signin') ||
      lowerUrl.includes('auth') ||
      lowerTitle.includes('登录') ||
      lowerTitle.includes('sign in') ||
      lowerTitle.includes('log in')
    ) {
      return true;
    }
    try {
      const hasPasswordInput = await page.locator('input[type="password"]').first().isVisible({ timeout: 300 });
      return hasPasswordInput;
    } catch {
      return false;
    }
  }

  getPageState(pageId?: string): PageState {
    this.pruneClosedPages();
    const resolvedId = pageId ?? this.activePageId;
    if (!resolvedId) {
      throw new Error('No active browser page. Call browser_open first.');
    }
    const state = this.pages.get(resolvedId);
    if (!state) {
      throw new Error(`Unknown pageId: ${resolvedId}. Call browser_session(list) to inspect open pages.`);
    }
    return state;
  }

  getObservationVersion(pageId?: string): number {
    return this.getPageState(pageId).observationVersion;
  }

  bumpObservationVersion(pageId?: string): number {
    const state = this.getPageState(pageId);
    state.observationVersion += 1;
    return state.observationVersion;
  }

  async runExclusive<T>(pageId: string | undefined, task: (page: Page, state: PageState) => Promise<T>): Promise<T> {
    const state = this.getPageState(pageId);
    const previous = state.lock;
    let release!: () => void;
    state.lock = new Promise<void>((resolve) => {
      release = resolve;
    });
    await previous;
    try {
      return await task(state.page, state);
    } finally {
      release();
    }
  }

  async listPages(config?: ResolvedConfig): Promise<{
    mode: 'cdp' | 'persistent' | 'extension' | 'idle';
    browser: string;
    activePageId: string | null;
    pages: ManagedPageInfo[];
  }> {
    if (this.isExtensionSession || (!this.context && config?.browser.mode === 'extension')) {
      if (config) {
        try {
          const { client, status } = await this.ensureExtensionBridge(config, false);
          this.isExtensionSession = true;
          this.activeBrowserLabel = 'AirBrowse Companion (Extension)';
          const listed = await client
            .sendCommand<{
              managedTabs?: Array<{ tabId: number; title: string; url: string }>;
              availableTabs?: Array<{
                tabId: number;
                title: string;
                url: string;
                active?: boolean;
                attached?: boolean;
              }>;
            }>('listTabs', {}, 2500)
            .catch(() => null);
          const tabsFromExtension = Array.isArray(listed?.availableTabs)
            ? listed.availableTabs
            : Array.isArray(listed?.managedTabs)
              ? listed.managedTabs
              : status.managedTabs;
          const liveTabIds = new Set(tabsFromExtension.map((t) => t.tabId));
          for (const [tabId, st] of Array.from(this.extensionPagesByTabId.entries())) {
            if (!liveTabIds.has(tabId)) {
              this.extensionPagesByTabId.delete(tabId);
              this.pages.delete(st.pageId);
              if (this.activePageId === st.pageId) this.activePageId = null;
            }
          }
          for (const tab of tabsFromExtension) {
            const existingState = this.extensionPagesByTabId.get(tab.tabId);
            if (existingState) {
              const maybeExt = existingState.page as unknown as ExtensionPage;
              if (typeof maybeExt.updateMetadata === 'function') {
                maybeExt.updateMetadata(tab.url, tab.title);
              }
            } else {
              const extPage = new ExtensionPage(client, {
                tabId: tab.tabId,
                url: tab.url,
                title: tab.title,
                ownedByAi: false,
              });
              const st = this.registerPage(extPage.asPlaywrightPage(), config.homeDir, {
                isExtensionPage: true,
                lang: config.ui.lang,
              });
              this.extensionPagesByTabId.set(tab.tabId, st);
              extPage.on('close', () => {
                this.extensionPagesByTabId.delete(tab.tabId);
              });
            }
          }
        } catch {
          // Bridge may not be connected yet; return currently tracked pages
        }
      }
    }
    this.pruneClosedPages();
    const pages: ManagedPageInfo[] = [];
    for (const state of this.pages.values()) {
      const maybeExt = state.page as unknown as ExtensionPage;
      const title =
        this.isExtensionSession && typeof maybeExt.getCachedTitle === 'function'
          ? maybeExt.getCachedTitle()
          : await state.page.title().catch(() => '');
      pages.push({
        pageId: state.pageId,
        title,
        url: state.page.url(),
        active: state.pageId === this.activePageId,
      });
    }
    return {
      mode: this.isExtensionSession
        ? 'extension'
        : !this.context
          ? 'idle'
          : this.isCdpSession
            ? 'cdp'
            : 'persistent',
      browser: this.activeBrowserLabel || 'idle',
      activePageId: this.activePageId,
      pages,
    };
  }

  selectPage(pageId: string): ManagedPageInfo {
    const state = this.getPageState(pageId);
    this.activePageId = state.pageId;
    return {
      pageId: state.pageId,
      title: '',
      url: state.page.url(),
      active: true,
    };
  }

  async closePage(pageId: string): Promise<void> {
    const state = this.getPageState(pageId);
    await state.page.close().catch(() => {});
    this.pages.delete(pageId);
    if (this.activePageId === pageId) {
      this.activePageId = this.pages.keys().next().value ?? null;
    }
  }

  async closeSession(options?: { isProcessExit?: boolean }): Promise<void> {
    const preserveOnExit = Boolean(options?.isProcessExit && this.keepOpenOnExit);
    if (this.isExtensionSession) {
      if (!options?.isProcessExit) {
        for (const state of Array.from(this.pages.values())) {
          if (!state.page.isClosed()) {
            await state.page.close().catch(() => {});
          }
        }
      }
      if (this.extensionClient) {
        await this.extensionClient.close().catch(() => {});
        this.extensionClient = null;
      }
      this.resetState();
      return;
    }
    if (this.isCdpSession) {
      if (this.isAutoSharedSession && !preserveOnExit) {
        for (const page of Array.from(this.ownedPages)) {
          if (!page.isClosed()) {
            await page.close().catch(() => {});
          }
        }
        this.ownedPages.clear();
      }
      if (this.cdpBrowser) {
        await this.cdpBrowser.close().catch(() => {});
      }
    } else if (this.context) {
      await this.context.close().catch(() => {});
    }
    if (this.extensionClient) {
      await this.extensionClient.close().catch(() => {});
      this.extensionClient = null;
    }
    this.resetState();
  }
}
