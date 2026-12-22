import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureBackgroundBridgeDaemon } from '../browser/bridge-daemon.js';
import {
  ExtensionBridgeServer,
  getOrCreateBridgeToken,
  probeExtensionBridge,
} from '../browser/extension-bridge.js';
import { detectLocalBrowser } from '../browser/manager.js';
import {
  loadConfig,
  patchConfigFile,
  sanitizeConfigForDisplay,
  type ConfigPatch,
  type ResolvedLang,
} from '../config/index.js';
import { createDecisionProvider, NONE_OPTION_ID } from '../decision/index.js';
import {
  aggregateStats,
  buildDailySeries,
  buildRecentDistillSeries,
  buildRecentTraces,
} from '../telemetry/stats.js';
import {
  exportTelemetryJsonl,
  importTelemetryEvents,
  readTelemetryEvents,
  resetTelemetryEvents,
} from '../telemetry/store.js';
import type { MetricWindow, TelemetryImportMode } from '../telemetry/types.js';
import { checkForUpdates, runGlobalUpgrade } from '../update/checker.js';
import { loadBundledReleaseNotes } from '../update/release-notes.js';
import {
  inspectLocalAgents,
  installAgentIntegration,
  repairStalePnpmAgentConfigs,
  SUPPORTED_AGENT_IDS,
  type SupportedAgentId,
} from './agent-setup.js';
import { buildDemoSandboxHtml, runLocalSandboxDemo } from './demo-sandbox.js';
import { installDesktopShortcut, openInAppWindow, openInDefaultBrowser } from './desktop.js';
import { runSystemDoctor } from './doctor.js';
import { buildDashboardHtml } from './html.js';
import { fetchMoreProducts } from './products-feed.js';

const LOOPBACK_HOST = 'localhost';
const FEEDBACK_PUBLIC_KEY = 'pk_nLKTJXGEgAKBnLmmGcmw2uCx6VR2dlLDzrTyIh1Ddw4';
const FEEDBACK_API_BASE = 'https://feedback.aquelity.com/api/v1/public/endpoints';

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function readJsonBody(req: http.IncomingMessage, maxBytes = 128 * 1024): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error('Request payload too large');
    }
    chunks.push(buf);
  }
  const text = Buffer.concat(chunks).toString('utf-8').trim();
  if (!text) return {};
  return JSON.parse(text) as Record<string, unknown>;
}

export type ConnectionErrorCode =
  | 'missing_key'
  | 'invalid_key'
  | 'quota_exceeded'
  | 'network_or_proxy'
  | 'model_or_endpoint'
  | 'unknown';

export function classifyConnectionError(err: unknown): {
  errorCode: ConnectionErrorCode;
  message: string;
} {
  const errObj = err && typeof err === 'object' ? (err as Record<string, unknown>) : undefined;
  const causeObj =
    errObj?.cause && typeof errObj.cause === 'object'
      ? (errObj.cause as Record<string, unknown>)
      : undefined;
  const message = err instanceof Error ? err.message : String(err ?? 'Unknown error');
  const combined = [
    message,
    typeof errObj?.code === 'string' ? errObj.code : '',
    typeof causeObj?.code === 'string' ? causeObj.code : '',
    typeof causeObj?.message === 'string' ? causeObj.message : '',
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (
    combined.includes('provider_not_configured') ||
    combined.includes('missing api key') ||
    combined.includes('api key is required') ||
    combined.includes('explicit apikey is required') ||
    combined.includes('not configured')
  ) {
    return { errorCode: 'missing_key', message };
  }

  if (
    combined.includes('user location is not supported') ||
    combined.includes('not available in your country') ||
    combined.includes('unsupported region') ||
    combined.includes('fetch failed') ||
    combined.includes('econnrefused') ||
    combined.includes('etimedout') ||
    combined.includes('enotfound') ||
    combined.includes('econnreset') ||
    combined.includes('ehostunreach') ||
    combined.includes('enetunreach') ||
    combined.includes('socket hang up') ||
    combined.includes('aborterror') ||
    combined.includes('timed out') ||
    combined.includes('timeout') ||
    combined.includes('proxy') ||
    combined.includes('unable to connect')
  ) {
    return { errorCode: 'network_or_proxy', message };
  }

  if (
    /\b429\b/.test(combined) ||
    combined.includes('resource_exhausted') ||
    combined.includes('rate limit') ||
    combined.includes('too many requests') ||
    combined.includes('quota')
  ) {
    return { errorCode: 'quota_exceeded', message };
  }

  if (
    /\b401\b/.test(combined) ||
    /\b403\b/.test(combined) ||
    combined.includes('api_key_invalid') ||
    combined.includes('api key not valid') ||
    combined.includes('invalid api key') ||
    combined.includes('permission_denied') ||
    combined.includes('unauthorized') ||
    combined.includes('forbidden')
  ) {
    return { errorCode: 'invalid_key', message };
  }

  if (
    /\b404\b/.test(combined) ||
    combined.includes('not found') ||
    combined.includes('unknown model') ||
    combined.includes('model_not_found') ||
    combined.includes('invalid url')
  ) {
    return { errorCode: 'model_or_endpoint', message };
  }

  return { errorCode: 'unknown', message };
}

function sendJson(res: http.ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(body));
}

export interface UiPersistedState {
  lastSeenVersion?: string;
  dismissedMilestones?: string[];
}

export function getUiStatePath(homeDir: string): string {
  return path.join(homeDir, 'ui-state.json');
}

export function readUiState(homeDir: string): UiPersistedState {
  const filePath = getUiStatePath(homeDir);
  try {
    if (!fs.existsSync(filePath)) return {};
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as Record<string, unknown>;
    const dismissedMilestones = Array.isArray(raw.dismissedMilestones)
      ? Array.from(
          new Set(
            raw.dismissedMilestones
              .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
              .map((v) => v.trim())
          )
        )
      : undefined;
    return {
      lastSeenVersion:
        typeof raw.lastSeenVersion === 'string' && raw.lastSeenVersion.trim()
          ? raw.lastSeenVersion.trim()
          : undefined,
      ...(dismissedMilestones && dismissedMilestones.length > 0 ? { dismissedMilestones } : {}),
    };
  } catch {
    return {};
  }
}

export function writeUiState(homeDir: string, patch: UiPersistedState): UiPersistedState {
  const current = readUiState(homeDir);
  const next: UiPersistedState = { ...current, ...patch };
  fs.mkdirSync(homeDir, { recursive: true, mode: 0o700 });
  const filePath = getUiStatePath(homeDir);
  const tmpPath = `${filePath}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 });
  fs.renameSync(tmpPath, filePath);
  return next;
}

export function resolveAutoShowWhatsNew(params: {
  homeDir: string;
  metricsPath: string;
  currentVersion: string;
  hasReleaseNotes: boolean;
}): boolean {
  const state = readUiState(params.homeDir);
  const lastSeen = state.lastSeenVersion ?? '';
  if (!lastSeen) {
    const hasExistingUserData =
      fs.existsSync(path.join(params.homeDir, 'config.json')) ||
      fs.existsSync(params.metricsPath);
    if (!hasExistingUserData || !params.hasReleaseNotes) {
      try {
        writeUiState(params.homeDir, { lastSeenVersion: params.currentVersion });
      } catch {
        // Non-fatal: fail open without blocking UI startup
      }
      return false;
    }
    return true;
  }
  if (lastSeen !== params.currentVersion) {
    if (!params.hasReleaseNotes) {
      try {
        writeUiState(params.homeDir, { lastSeenVersion: params.currentVersion });
      } catch {
        // Non-fatal
      }
      return false;
    }
    return true;
  }
  return false;
}

export async function startUiServer(options: {
  lang: ResolvedLang;
  openBrowser?: boolean;
  appWindow?: boolean;
}): Promise<{ url: string; close: () => Promise<void> }> {
  const token = crypto.randomBytes(24).toString('hex');
  const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  let githubRepo = '';
  let githubOrg = '';
  let version = '0.1.0';
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'package.json'), 'utf-8')) as {
      version?: string;
      homepage?: string;
    };
    if (pkg.version) version = pkg.version;
    if (pkg.homepage) {
      githubRepo = pkg.homepage.replace(/#.*$/, '');
      const u = new URL(githubRepo);
      const firstSeg = u.pathname.split('/').filter(Boolean)[0];
      if (firstSeg) githubOrg = `${u.origin}/${firstSeg}`;
    }
  } catch {
    // Fallback to empty links
  }
  const enSite = `https://${new URL(FEEDBACK_API_BASE).hostname.replace(/^feedback\./, '')}`;
  let zhSite = '';
  let xUrl = '';
  try {
    const readmeText = fs.readFileSync(path.join(pkgRoot, 'README.zh-CN.md'), 'utf-8');
    const zhMatch = readmeText.match(/https:\/\/[a-z0-9-]+\.com(?=["')\]\s])/i);
    if (zhMatch) zhSite = zhMatch[0];
    const xMatch = readmeText.match(/https:\/\/x\.com\/[A-Za-z0-9_]+/);
    if (xMatch) xUrl = xMatch[0];
  } catch {
    // Ignore README parse fallback
  }

  try {
    repairStalePnpmAgentConfigs();
  } catch {
    // Non-fatal: never block local console startup
  }
  const releaseNotes = loadBundledReleaseNotes(pkgRoot, version);
  const startupConfig = loadConfig();
  const hasReleaseNotes = Boolean(
    releaseNotes &&
      ((Array.isArray(releaseNotes.zh) && releaseNotes.zh.length > 0) ||
        (Array.isArray(releaseNotes.en) && releaseNotes.en.length > 0))
  );
  let autoShowWhatsNew = resolveAutoShowWhatsNew({
    homeDir: startupConfig.homeDir,
    metricsPath: startupConfig.metricsPath,
    currentVersion: version,
    hasReleaseNotes,
  });
  const buildHtml = () =>
    buildDashboardHtml({
      token,
      initialLang: options.lang,
      version,
      nodeVersion: process.version,
      links: { zhSite, enSite, githubOrg, githubRepo, xUrl },
      releaseNotes,
      autoShowWhatsNew,
    });
  let html = buildHtml();
  const socialAssets: Record<string, { file: string; mime: string }> = {
    '/assets/social/wechat-service-danbohu.jpg': { file: path.join(pkgRoot, 'assets', 'social', 'wechat-service-danbohu.jpg'), mime: 'image/jpeg' },
    '/assets/social/weibo-danbohu.png': { file: path.join(pkgRoot, 'assets', 'social', 'weibo-danbohu.png'), mime: 'image/png' },
    '/assets/products/prompulse.png': { file: path.join(pkgRoot, 'assets', 'products', 'prompulse.png'), mime: 'image/png' },
    '/assets/products/noppima.png': { file: path.join(pkgRoot, 'assets', 'products', 'noppima.png'), mime: 'image/png' },
    '/assets/products/kaluli.png': { file: path.join(pkgRoot, 'assets', 'products', 'kaluli.png'), mime: 'image/png' },
    '/assets/products/method.png': { file: path.join(pkgRoot, 'assets', 'products', 'method.png'), mime: 'image/png' },
    '/assets/architecture/scenario-read.zh-CN.svg': { file: path.join(pkgRoot, 'assets', 'architecture', 'scenario-read.zh-CN.svg'), mime: 'image/svg+xml' },
    '/assets/architecture/scenario-read.svg': { file: path.join(pkgRoot, 'assets', 'architecture', 'scenario-read.svg'), mime: 'image/svg+xml' },
    '/assets/architecture/scenario-act.zh-CN.svg': { file: path.join(pkgRoot, 'assets', 'architecture', 'scenario-act.zh-CN.svg'), mime: 'image/svg+xml' },
    '/assets/architecture/scenario-act.svg': { file: path.join(pkgRoot, 'assets', 'architecture', 'scenario-act.svg'), mime: 'image/svg+xml' },
    '/assets/architecture/tech-1-dom-distill.zh-CN.gif': { file: path.join(pkgRoot, 'assets', 'architecture', 'tech-1-dom-distill.zh-CN.gif'), mime: 'image/gif' },
    '/assets/architecture/tech-1-dom-distill.gif': { file: path.join(pkgRoot, 'assets', 'architecture', 'tech-1-dom-distill.gif'), mime: 'image/gif' },
    '/assets/architecture/tech-2-round-compress.zh-CN.gif': { file: path.join(pkgRoot, 'assets', 'architecture', 'tech-2-round-compress.zh-CN.gif'), mime: 'image/gif' },
    '/assets/architecture/tech-2-round-compress.gif': { file: path.join(pkgRoot, 'assets', 'architecture', 'tech-2-round-compress.gif'), mime: 'image/gif' },
    '/assets/architecture/tech-3-deterministic-fastpath.zh-CN.gif': { file: path.join(pkgRoot, 'assets', 'architecture', 'tech-3-deterministic-fastpath.zh-CN.gif'), mime: 'image/gif' },
    '/assets/architecture/tech-3-deterministic-fastpath.gif': { file: path.join(pkgRoot, 'assets', 'architecture', 'tech-3-deterministic-fastpath.gif'), mime: 'image/gif' },
  };

  let boundPort = 0;
  let activeStreams = 0;
  let bridge: ExtensionBridgeServer | null = null;
  let shutdownTimer: ReturnType<typeof setTimeout> | undefined;
  const clearShutdownTimer = () => {
    if (shutdownTimer) {
      clearTimeout(shutdownTimer);
      shutdownTimer = undefined;
    }
  };
  const closeBridgeSafe = async (handoffToDaemon = false) => {
    const activeBridge = bridge;
    bridge = null;
    if (activeBridge) {
      await activeBridge.close().catch(() => {});
      if (handoffToDaemon && options.openBrowser !== false) {
        const cfg = loadConfig();
        await ensureBackgroundBridgeDaemon({
          homeDir: cfg.homeDir,
          port: cfg.browser.extensionBridgePort,
          waitForReadyMs: 0,
        }).catch(() => {});
      }
    }
  };
  const scheduleIdleExit = (delayMs: number) => {
    if (options.openBrowser === false) return;
    clearShutdownTimer();
    shutdownTimer = setTimeout(() => {
      if (activeStreams === 0) {
        void closeBridgeSafe(true).finally(() => {
          server.close(() => process.exit(0));
        });
      }
    }, delayMs);
    shutdownTimer.unref();
  };

  const openLocalDirectory = (dirPath: string): boolean => {
    try {
      if (process.platform === 'darwin') {
        execFile('open', [dirPath], () => {});
      } else if (process.platform === 'win32') {
        execFile('explorer.exe', [dirPath], { windowsHide: true }, () => {});
      } else {
        execFile('xdg-open', [dirPath], () => {});
      }
      return true;
    } catch {
      return false;
    }
  };

  const server = http.createServer(async (req, res) => {
    const allowedHost = `${LOOPBACK_HOST}:${boundPort}`;
    const hostHeader = req.headers.host;
    if (hostHeader !== allowedHost) {
      sendJson(res, 403, { error: 'Forbidden host header' });
      return;
    }

    const originHeader = req.headers.origin;
    if (originHeader && originHeader !== `http://${allowedHost}`) {
      sendJson(res, 403, { error: 'Forbidden origin' });
      return;
    }

    const parsedUrl = new URL(req.url ?? '/', `http://${allowedHost}`);
    const pathname = parsedUrl.pathname;

    if (req.method === 'GET' && pathname === '/') {
      const queryToken = parsedUrl.searchParams.get('token') ?? '';
      if (!constantTimeEquals(queryToken, token)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden: invalid or missing session token.');
        return;
      }
      clearShutdownTimer();
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Security-Policy': "frame-ancestors 'none'; connect-src 'self'",
        'X-Frame-Options': 'DENY',
      });
      res.end(html);
      return;
    }

    if (req.method === 'GET' && pathname === '/sandbox/demo-form') {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(buildDemoSandboxHtml());
      return;
    }

    if (req.method === 'GET' && pathname in socialAssets) {
      const entry = socialAssets[pathname];
      if (!fs.existsSync(entry.file)) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': entry.mime,
        'Cache-Control': 'private, max-age=3600',
      });
      res.end(fs.readFileSync(entry.file));
      return;
    }

    if (req.method === 'GET' && pathname === '/api/events') {
      const queryToken = parsedUrl.searchParams.get('token') ?? '';
      if (!constantTimeEquals(queryToken, token)) {
        sendJson(res, 401, { error: 'Unauthorized: missing or invalid session token' });
        return;
      }
      activeStreams += 1;
      clearShutdownTimer();
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-store',
        Connection: 'keep-alive',
      });
      res.write(': connected\n\n');
      const keepalive = setInterval(() => {
        if (!res.writableEnded) res.write(': ping\n\n');
      }, 25_000);
      keepalive.unref();
      req.on('close', () => {
        clearInterval(keepalive);
        activeStreams = Math.max(0, activeStreams - 1);
        if (activeStreams === 0) {
          scheduleIdleExit(15_000);
        }
      });
      return;
    }

    if (pathname.startsWith('/api/')) {
      const headerToken = String(req.headers['x-airbrowse-token'] ?? req.headers['x-smartbrowse-token'] ?? '');
      if (!constantTimeEquals(headerToken, token)) {
        sendJson(res, 401, { error: 'Unauthorized: missing or invalid session token' });
        return;
      }

      try {
        if (req.method === 'POST' && pathname === '/api/ping') {
          sendJson(res, 200, { ok: true });
          return;
        }

        if (req.method === 'GET' && pathname === '/api/stats') {
          const config = loadConfig();
          const winParam = parsedUrl.searchParams.get('window') ?? 'all';
          const validWindows: MetricWindow[] = ['today', '7d', '15d', '30d', 'all'];
          const window: MetricWindow = validWindows.includes(winParam as MetricWindow)
            ? (winParam as MetricWindow)
            : 'all';
          const trendDays = parsedUrl.searchParams.get('trendDays') === '30' ? 30 : 15;
          const events = readTelemetryEvents(config.metricsPath);
          const summary = aggregateStats(events, window);
          const allTimeSummary = window === 'all' ? summary : aggregateStats(events, 'all');
          const uiState = readUiState(config.homeDir);
          const dailySeries = buildDailySeries(events, trendDays);
          const recentDistill = buildRecentDistillSeries(events, window, 20);
          const recentTraces = buildRecentTraces(events, window, 30);
          const detected = detectLocalBrowser(config.browser.channel);
          const envSummary = {
            ...sanitizeConfigForDisplay(config),
            browserLabel: detected.available
              ? `${detected.channel === 'msedge' ? 'Microsoft Edge' : 'Google Chrome'} (${config.browser.headless ? 'Headless' : 'Headed'})`
              : 'Not detected',
          };
          sendJson(res, 200, {
            summary,
            dailySeries,
            recentDistill,
            recentTraces,
            env: envSummary,
            allTimeMilestones: {
              savedTokens: allTimeSummary.estimatedSavedMainTokens,
              deterministicSteps: allTimeSummary.deterministicSteps,
            },
            dismissedMilestones: uiState.dismissedMilestones ?? [],
          });
          return;
        }

        if (req.method === 'GET' && pathname === '/api/stats/export') {
          const config = loadConfig();
          const content = exportTelemetryJsonl(config.metricsPath);
          const dateStr = new Date().toISOString().slice(0, 10);
          res.writeHead(200, {
            'Content-Type': 'application/x-ndjson; charset=utf-8',
            'Content-Disposition': `attachment; filename="airbrowse-events-${dateStr}.jsonl"`,
            'Cache-Control': 'no-store',
          });
          res.end(content);
          return;
        }

        if (req.method === 'POST' && pathname === '/api/stats/import') {
          const body = await readJsonBody(req, 20 * 1024 * 1024);
          const mode: TelemetryImportMode = body.mode === 'replace' ? 'replace' : 'append';
          const content = typeof body.content === 'string' ? body.content : '';
          if (!content.trim()) {
            sendJson(res, 400, { error: 'Imported file content is empty' });
            return;
          }
          const config = loadConfig();
          try {
            const result = importTelemetryEvents(config.metricsPath, content, mode);
            sendJson(res, 200, result);
          } catch (err) {
            sendJson(res, 400, { error: err instanceof Error ? err.message : String(err) });
          }
          return;
        }

        if (req.method === 'POST' && pathname === '/api/stats/reset') {
          const config = loadConfig();
          resetTelemetryEvents(config.metricsPath);
          sendJson(res, 200, { status: 'reset' });
          return;
        }

        if (req.method === 'GET' && pathname === '/api/config') {
          const config = loadConfig();
          sendJson(res, 200, sanitizeConfigForDisplay(config));
          return;
        }

        if (req.method === 'POST' && pathname === '/api/config') {
          const body = await readJsonBody(req);
          const expectedRevision =
            typeof body.expectedRevision === 'number' ? body.expectedRevision : undefined;
          const patch = (body.patch ?? {}) as ConfigPatch;
          try {
            patchConfigFile(patch, { expectedRevision });
          } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            const status = msg.toLowerCase().includes('revision conflict') ? 409 : 400;
            sendJson(res, status, { error: msg });
            return;
          }
          const updated = loadConfig();
          sendJson(res, 200, sanitizeConfigForDisplay(updated));
          return;
        }

        if (req.method === 'POST' && pathname === '/api/test-connection') {
          const body = await readJsonBody(req);
          const providerName = body.provider === 'system-one' ? 'system-one' : 'google';
          const rawKey = typeof body.apiKey === 'string' && body.apiKey.trim() ? body.apiKey.trim() : undefined;
          const reqBaseUrl = typeof body.baseUrl === 'string' && body.baseUrl.trim() ? body.baseUrl.trim() : undefined;
          if (reqBaseUrl && !rawKey) {
            const saved = loadConfig();
            const normReq = reqBaseUrl.replace(/\/+$/, '');
            const normSaved = (saved.baseUrl ?? '').replace(/\/+$/, '');
            if (normReq !== normSaved) {
              sendJson(res, 400, {
                ok: false,
                errorCode: 'missing_key',
                error: 'Explicit apiKey is required when testing a custom baseUrl',
              });
              return;
            }
          }
          const overrides: ConfigPatch = {
            provider: providerName,
            model: typeof body.model === 'string' && body.model.trim() ? body.model.trim() : undefined,
            baseUrl: reqBaseUrl,
            keys: rawKey
              ? providerName === 'google'
                ? { geminiApiKey: rawKey }
                : { jevApiKey: rawKey }
              : undefined,
          };
          try {
            const config = loadConfig({ overrides });
            const provider = createDecisionProvider(config);
            const result = await provider.choose({
              stateText: '[e1] button "Save"\n[e2] button "Cancel"',
              question: 'Select the Save button.',
              options: [
                { id: 'e1', description: 'button "Save"' },
                { id: 'e2', description: 'button "Cancel"' },
                { id: NONE_OPTION_ID, description: 'None' },
              ],
              timeoutMs: config.tuning.decisionTimeoutMs,
            });
            sendJson(res, 200, {
              ok: true,
              latencyMs: result.latencyMs,
              inputTokens: result.inputTokens,
            });
          } catch (err) {
            const classified = classifyConnectionError(err);
            sendJson(res, 502, {
              ok: false,
              errorCode: classified.errorCode,
              error: classified.message,
            });
          }
          return;
        }

        if (req.method === 'GET' && pathname === '/api/agents/status') {
          sendJson(res, 200, { agents: inspectLocalAgents() });
          return;
        }

        if (req.method === 'POST' && pathname === '/api/agents/install') {
          const body = await readJsonBody(req);
          const rawAgent = String(body.agent ?? '');
          if (!SUPPORTED_AGENT_IDS.includes(rawAgent as SupportedAgentId)) {
            sendJson(res, 400, { error: 'Unsupported agent target' });
            return;
          }
          const includeRules = body.includeRules !== false;
          const reqLang: ResolvedLang = body.lang === 'zh-CN' ? 'zh-CN' : 'en';
          const result = installAgentIntegration({
            agent: rawAgent as SupportedAgentId,
            includeRules,
            lang: reqLang,
          });
          sendJson(res, 200, { result, agents: inspectLocalAgents() });
          return;
        }

        if (req.method === 'GET' && pathname === '/api/feedback/config') {
          const rawLocale = parsedUrl.searchParams.get('locale');
          const locale = rawLocale === 'zh-CN' ? 'zh-CN' : 'en-US';
          const upstreamUrl = `${FEEDBACK_API_BASE}/${FEEDBACK_PUBLIC_KEY}/config?locale=${locale}`;
          try {
            const upstream = await fetch(upstreamUrl, {
              method: 'GET',
              headers: {
                Accept: 'application/json',
                'User-Agent': `AirBrowse/${version}`,
              },
              signal: AbortSignal.timeout(8000),
            });
            const data = await upstream.json().catch(() => ({}));
            sendJson(res, upstream.status, data);
          } catch (err) {
            sendJson(res, 502, {
              error: {
                code: 'UPSTREAM_UNREACHABLE',
                message: err instanceof Error ? err.message : String(err),
              },
            });
          }
          return;
        }

        if (req.method === 'POST' && pathname === '/api/feedback/submit') {
          const body = await readJsonBody(req, 64 * 1024);
          const locale = body.locale === 'zh-CN' ? 'zh-CN' : 'en-US';
          const payload = {
            schema_version: body.schema_version,
            security_revision: body.security_revision,
            client_request_id: typeof body.client_request_id === 'string' && body.client_request_id.trim()
              ? body.client_request_id.trim()
              : crypto.randomUUID(),
            fields: body.fields && typeof body.fields === 'object' ? body.fields : {},
            context: {
              locale,
              entry_point: 'console-system-feedback',
              app_version: version,
              region: locale === 'zh-CN' ? 'cn' : 'global',
            },
            metadata: {
              platform: process.platform,
              node_version: process.version,
            },
          };
          const upstreamUrl = `${FEEDBACK_API_BASE}/${FEEDBACK_PUBLIC_KEY}/submissions`;
          try {
            const upstream = await fetch(upstreamUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'User-Agent': `AirBrowse/${version}`,
              },
              body: JSON.stringify(payload),
              signal: AbortSignal.timeout(8000),
            });
            const data = await upstream.json().catch(() => ({}));
            const retryAfter = upstream.headers.get('retry-after');
            if (retryAfter && typeof data === 'object' && data !== null) {
              (data as Record<string, unknown>).retryAfter = retryAfter;
            }
            sendJson(res, upstream.status, data);
          } catch (err) {
            sendJson(res, 502, {
              error: {
                code: 'UPSTREAM_UNREACHABLE',
                message: err instanceof Error ? err.message : String(err),
              },
            });
          }
          return;
        }

        if (req.method === 'GET' && pathname === '/api/more-products') {
          const reqLang = parsedUrl.searchParams.get('lang') ?? options.lang;
          const result = await fetchMoreProducts({ lang: reqLang });
          sendJson(res, 200, result);
          return;
        }

        if (req.method === 'GET' && pathname === '/api/release-notes') {
          sendJson(res, 200, { version, notes: releaseNotes });
          return;
        }

        if (req.method === 'POST' && pathname === '/api/ui/whats-new-seen') {
          const body = await readJsonBody(req);
          const seenVersion =
            typeof body.version === 'string' && body.version.trim()
              ? body.version.trim()
              : version;
          const config = loadConfig();
          writeUiState(config.homeDir, { lastSeenVersion: seenVersion });
          if (seenVersion === version && autoShowWhatsNew) {
            autoShowWhatsNew = false;
            html = buildHtml();
          }
          sendJson(res, 200, { ok: true, lastSeenVersion: seenVersion });
          return;
        }

        if (req.method === 'POST' && pathname === '/api/ui/milestone-dismissed') {
          const body = await readJsonBody(req);
          const milestoneId = typeof body.milestoneId === 'string' ? body.milestoneId.trim() : '';
          if (!milestoneId) {
            sendJson(res, 400, { ok: false, error: 'Missing milestoneId' });
            return;
          }
          const config = loadConfig();
          const current = readUiState(config.homeDir);
          const nextDismissed = Array.from(new Set([...(current.dismissedMilestones ?? []), milestoneId]));
          writeUiState(config.homeDir, { dismissedMilestones: nextDismissed });
          sendJson(res, 200, { ok: true, dismissedMilestones: nextDismissed });
          return;
        }

        if ((req.method === 'GET' && pathname === '/api/doctor') || (req.method === 'POST' && pathname === '/api/doctor/run')) {
          const config = loadConfig();
          const addr = server.address();
          const consolePort = typeof addr === 'object' && addr ? addr.port : undefined;
          const report = await runSystemDoctor({ config, consolePort });
          sendJson(res, 200, report);
          return;
        }

        if (req.method === 'POST' && pathname === '/api/doctor/fix') {
          const body = await readJsonBody(req);
          const action = typeof body.action === 'string' ? body.action.trim() : '';
          const config = loadConfig();
          if (action === 'sync_mcp' || action === 'update_rules') {
            const requestedIds = Array.isArray(body.targetAgentIds)
              ? body.targetAgentIds.filter((id): id is SupportedAgentId => typeof id === 'string' && (SUPPORTED_AGENT_IDS as readonly string[]).includes(id))
              : [];
            const agents = inspectLocalAgents();
            const fallbackIds = agents
              .filter((a) =>
                action === 'sync_mcp'
                  ? a.detected && !a.mcpInstalled
                  : a.detected && a.mcpInstalled && (a.rulesStatus === 'outdated' || a.rulesStatus === 'missing')
              )
              .map((a) => a.id);
            const targetIds = requestedIds.length > 0 ? requestedIds : fallbackIds;
            const resolvedLang: ResolvedLang = config.ui.lang === 'zh-CN' ? 'zh-CN' : 'en';
            const results = targetIds.map((agentId) =>
              installAgentIntegration({
                agent: agentId,
                includeRules: true,
                lang: resolvedLang,
              })
            );
            sendJson(res, 200, {
              ok: results.every((r) => r.mcpInstalled),
              fixedCount: results.filter((r) => r.mcpInstalled).length,
              results,
            });
            return;
          }
          sendJson(res, 400, { ok: false, error: 'Unsupported fix action' });
          return;
        }

        if (req.method === 'POST' && pathname === '/api/demo/run') {
          const config = loadConfig();
          const demoUrl = `http://${allowedHost}/sandbox/demo-form`;
          const result = await runLocalSandboxDemo({ demoUrl, config });
          sendJson(res, result.ok ? 200 : 502, result);
          return;
        }

        if (req.method === 'GET' && pathname === '/api/update/check') {
          const force = parsedUrl.searchParams.get('force') === '1' || parsedUrl.searchParams.get('force') === 'true';
          const result = await checkForUpdates({ currentVersion: version, force });
          sendJson(res, 200, result);
          return;
        }

        if (req.method === 'POST' && pathname === '/api/update/upgrade') {
          const result = await runGlobalUpgrade();
          if (result.ok) {
            try {
              repairStalePnpmAgentConfigs();
            } catch {
              // Non-fatal
            }
          }
          sendJson(res, result.ok ? 200 : 500, result);
          return;
        }

        if (req.method === 'GET' && pathname === '/api/extension/status') {
          const config = loadConfig();
          const port = config.browser.extensionBridgePort;
          const extensionDir = path.join(pkgRoot, 'extension');
          const extensionAvailable = fs.existsSync(path.join(extensionDir, 'manifest.json'));
          const bridgeToken = bridge ? bridge.getToken() : getOrCreateBridgeToken(config.homeDir);
          const bridgeTokenMask =
            bridgeToken.length >= 10
              ? `${bridgeToken.slice(0, 4)}••••${bridgeToken.slice(-4)}`
              : '••••';
          let status = bridge ? bridge.getStatus() : null;
          if (!status) {
            status = (await probeExtensionBridge(port, bridgeToken)) ?? {
              running: false,
              port,
              connected: false,
              allowAiControl: true,
              managedTabs: [],
            };
          }
          sendJson(res, 200, {
            ...status,
            mode: config.browser.mode,
            extensionDir,
            extensionAvailable,
            bridgeTokenMask,
          });
          return;
        }

        if (req.method === 'POST' && pathname === '/api/extension/open-folder') {
          const extensionDir = path.join(pkgRoot, 'extension');
          if (!fs.existsSync(extensionDir)) {
            sendJson(res, 404, { ok: false, error: 'Extension directory not found' });
            return;
          }
          const opened = openLocalDirectory(extensionDir);
          sendJson(res, 200, { ok: opened, path: extensionDir });
          return;
        }

        if (req.method === 'POST' && pathname === '/api/desktop/install') {
          const created = installDesktopShortcut();
          sendJson(res, 200, created);
          return;
        }

        if (req.method === 'POST' && pathname === '/api/shutdown') {
          sendJson(res, 200, { status: 'closing' });
          setTimeout(() => {
            void closeBridgeSafe(true).finally(() => {
              server.close(() => process.exit(0));
            });
          }, 120);
          return;
        }

        sendJson(res, 404, { error: 'Not found' });
      } catch (error) {
        sendJson(res, 500, { error: error instanceof Error ? error.message : String(error) });
      }
      return;
    }

    sendJson(res, 404, { error: 'Not found' });
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, LOOPBACK_HOST, () => resolve());
  });

  const addr = server.address();
  if (!addr || typeof addr !== 'object') {
    throw new Error('Failed to bind local UI server port');
  }
  boundPort = addr.port;
  const url = `http://${LOOPBACK_HOST}:${boundPort}/?token=${token}`;

  try {
    const initConfig = loadConfig();
    const candidateBridge = new ExtensionBridgeServer({
      port: initConfig.browser.extensionBridgePort,
      version,
      homeDir: initConfig.homeDir,
      metricsPath: initConfig.metricsPath,
      consoleUrl: url,
      onShutdown: () => {
        if (bridge === candidateBridge) {
          bridge = null;
        }
      },
    });
    await candidateBridge.start();
    bridge = candidateBridge;
  } catch {
    // Another AirBrowse process may already own the local bridge port; /api/extension/status falls back to probing it.
    bridge = null;
  }

  if (options.openBrowser !== false) {
    if (options.appWindow) {
      openInAppWindow(url);
    } else {
      openInDefaultBrowser(url);
    }
    scheduleIdleExit(120_000);
  }

  return {
    url,
    close: async () => {
      clearShutdownTimer();
      await closeBridgeSafe();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    },
  };
}
