import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../config/index.js';
import { normalizeStableCliEntry } from '../ui/desktop.js';
import {
  ExtensionBridgeServer,
  getOrCreateBridgeToken,
  probeExtensionBridge,
  requestBridgeShutdown,
  type ExtensionBridgeStatus,
} from './extension-bridge.js';

export interface BridgeDaemonState {
  pid: number;
  port: number;
  startedAt: string;
}

export function getBridgeDaemonStatePath(homeDir: string): string {
  return path.join(homeDir, 'bridge-daemon.json');
}

export function resolveBridgeDaemonCliEntry(rawEntryPath?: string): string | null {
  let candidate = rawEntryPath;
  if (!candidate) {
    try {
      const thisFile = fileURLToPath(import.meta.url);
      // dist/browser/bridge-daemon.js -> dist/index.js
      candidate = path.resolve(path.dirname(thisFile), '..', 'index.js');
    } catch {
      return null;
    }
  }
  const normalized = normalizeStableCliEntry(candidate);
  const chosen = normalized !== candidate && fs.existsSync(normalized) ? normalized : candidate;
  if (!/\.(?:m|c)?js$/i.test(chosen)) {
    return null;
  }
  return fs.existsSync(chosen) ? chosen : null;
}

function writeDaemonState(homeDir: string, state: BridgeDaemonState): void {
  try {
    fs.mkdirSync(homeDir, { recursive: true });
    const filePath = getBridgeDaemonStatePath(homeDir);
    const tmpPath = `${filePath}.${process.pid}.tmp`;
    fs.writeFileSync(tmpPath, `${JSON.stringify(state, null, 2)}\n`, { encoding: 'utf-8', mode: 0o600 });
    fs.renameSync(tmpPath, filePath);
  } catch {
    // Non-fatal state write failure
  }
}

function clearDaemonStateIfOwned(homeDir: string, pid: number): void {
  try {
    const filePath = getBridgeDaemonStatePath(homeDir);
    if (!fs.existsSync(filePath)) return;
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as Partial<BridgeDaemonState>;
    if (raw.pid === pid) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // Ignore cleanup errors
  }
}

export type SpawnDetachedLike = (
  command: string,
  args: readonly string[],
  options: {
    detached: boolean;
    stdio: 'ignore';
    windowsHide: boolean;
  }
) => { unref: () => void; pid?: number };

export interface EnsureBridgeDaemonOptions {
  homeDir: string;
  port: number;
  forceRestart?: boolean;
  waitForReadyMs?: number;
  nodePath?: string;
  cliEntryPath?: string;
  spawnImpl?: SpawnDetachedLike;
  probeImpl?: (port: number, token: string, timeoutMs?: number) => Promise<ExtensionBridgeStatus | null>;
  shutdownImpl?: (port: number, token: string, timeoutMs?: number) => Promise<boolean>;
}

export interface EnsureBridgeDaemonResult {
  started: boolean;
  alreadyRunning: boolean;
  restarted?: boolean;
  reason?: string;
}

export async function ensureBackgroundBridgeDaemon(
  options: EnsureBridgeDaemonOptions
): Promise<EnsureBridgeDaemonResult> {
  const { homeDir, port } = options;
  if (!Number.isInteger(port) || port <= 0) {
    return { started: false, alreadyRunning: false, reason: 'disabled' };
  }

  // Never leak detached background daemons during automated vitest runs unless spawnImpl is explicitly injected
  if (process.env.VITEST && !options.spawnImpl) {
    return { started: false, alreadyRunning: false, reason: 'test_env' };
  }

  const probe = options.probeImpl ?? probeExtensionBridge;
  const shutdown = options.shutdownImpl ?? requestBridgeShutdown;
  const token = getOrCreateBridgeToken(homeDir);

  const existing = await probe(port, token, 800);
  if (existing && !options.forceRestart) {
    return { started: false, alreadyRunning: true };
  }

  let restarted = false;
  if (existing && options.forceRestart) {
    const requested = await shutdown(port, token, 1500);
    if (requested) {
      restarted = true;
      const freeDeadline = Date.now() + 2000;
      while (Date.now() < freeDeadline) {
        const stillUp = await probe(port, token, 250);
        if (!stillUp) break;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }
  }

  const cliEntry = options.cliEntryPath ?? resolveBridgeDaemonCliEntry();
  if (!cliEntry) {
    return { started: false, alreadyRunning: false, reason: 'no_compiled_entry' };
  }

  const nodePath = options.nodePath ?? process.execPath;
  const spawnFn: SpawnDetachedLike = options.spawnImpl ?? (spawn as unknown as SpawnDetachedLike);

  try {
    const child = spawnFn(nodePath, [cliEntry, 'bridge-daemon'], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    });
    child.unref();
  } catch {
    return { started: false, alreadyRunning: false, reason: 'spawn_failed' };
  }

  const waitMs = options.waitForReadyMs ?? 0;
  if (waitMs > 0) {
    const readyDeadline = Date.now() + waitMs;
    while (Date.now() < readyDeadline) {
      const status = await probe(port, token, 350);
      if (status) break;
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
  }

  return {
    started: true,
    alreadyRunning: false,
    ...(restarted ? { restarted: true } : {}),
  };
}

export async function runBridgeDaemonProcess(options?: {
  restart?: boolean;
  ensureOnly?: boolean;
}): Promise<void> {
  const config = loadConfig();
  const port = config.browser.extensionBridgePort;
  if (!Number.isInteger(port) || port <= 0) {
    return;
  }

  if (options?.restart || options?.ensureOnly) {
    await ensureBackgroundBridgeDaemon({
      homeDir: config.homeDir,
      port,
      forceRestart: Boolean(options?.restart),
      waitForReadyMs: 2500,
    });
    return;
  }

  const token = getOrCreateBridgeToken(config.homeDir);
  const existing = await probeExtensionBridge(port, token, 600);
  if (existing) {
    return;
  }

  let shuttingDown = false;
  let bridgeServer: ExtensionBridgeServer | null = null;
  const cleanupAndExit = async (code = 0) => {
    if (shuttingDown) return;
    shuttingDown = true;
    const forceTimer = setTimeout(() => process.exit(code), 2000);
    forceTimer.unref();
    clearDaemonStateIfOwned(config.homeDir, process.pid);
    if (bridgeServer) {
      await bridgeServer.close().catch(() => {});
    }
    process.exit(code);
  };

  bridgeServer = new ExtensionBridgeServer({
    port,
    homeDir: config.homeDir,
    metricsPath: config.metricsPath,
    token,
    onShutdown: () => {
      void cleanupAndExit(0);
    },
  });

  try {
    await bridgeServer.start();
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'EADDRINUSE') {
      const retry = await probeExtensionBridge(port, token, 600);
      if (retry) return;
    }
    throw err;
  }

  writeDaemonState(config.homeDir, {
    pid: process.pid,
    port: bridgeServer.getPort(),
    startedAt: new Date().toISOString(),
  });

  process.on('SIGINT', () => {
    void cleanupAndExit(0);
  });
  process.on('SIGTERM', () => {
    void cleanupAndExit(0);
  });
  process.on('SIGHUP', () => {
    void cleanupAndExit(0);
  });
}
