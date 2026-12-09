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
import {
  allocateLocalDebugPort,
  clearSharedRuntime,
  isLocalCdpAlive,
  readSharedRuntime,
  writeSharedRuntime,
} from './shared-runtime.js';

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

interface PageState {
  pageId: string;
  page: Page;
  observationVersion: number;
  lock: Promise<void>;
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
    this.isAutoSharedSession = false;
    this.isDetachedLaunch = false;
    this.ownedPages.clear();
    this.activeBrowserLabel = '';
    this.activeSessionKey = '';
    this.pages.clear();
    this.activePageId = null;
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
    targetKey: string
  ): Promise<BrowserContext | null> {
    const args = [
      `--user-data-dir=${profileDir}`,
      `--remote-debugging-port=${debugPort}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-blink-features=AutomationControlled',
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
          this.registerPage(page);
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
          this.registerPage(page);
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
          targetKey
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
        '--disable-blink-features=AutomationControlled',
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
        this.registerPage(page);
      }
    }
    return context;
  }

  private registerPage(page: Page): PageState {
    for (const state of this.pages.values()) {
      if (state.page === page) {
        return state;
      }
    }
    this.pageCounter += 1;
    const pageId = `page_${this.pageCounter}`;
    const state: PageState = {
      pageId,
      page,
      observationVersion: 1,
      lock: Promise.resolve(),
    };
    this.pages.set(pageId, state);
    if (!this.activePageId) {
      this.activePageId = pageId;
    }

    page.on('framenavigated', (frame) => {
      if (frame === page.mainFrame()) {
        state.observationVersion += 1;
      }
    });
    page.on('close', () => {
      this.pages.delete(pageId);
      if (this.activePageId === pageId) {
        this.activePageId = this.pages.keys().next().value ?? null;
      }
    });

    return state;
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
        state = this.registerPage(page);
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

  async listPages(): Promise<{
    mode: 'cdp' | 'persistent' | 'idle';
    browser: string;
    activePageId: string | null;
    pages: ManagedPageInfo[];
  }> {
    this.pruneClosedPages();
    const pages: ManagedPageInfo[] = [];
    for (const state of this.pages.values()) {
      const title = await state.page.title().catch(() => '');
      pages.push({
        pageId: state.pageId,
        title,
        url: state.page.url(),
        active: state.pageId === this.activePageId,
      });
    }
    return {
      mode: !this.context ? 'idle' : this.isCdpSession ? 'cdp' : 'persistent',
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
    this.resetState();
  }
}
