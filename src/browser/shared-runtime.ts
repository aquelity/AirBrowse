import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';

const SHARED_RUNTIME_FILE = '.airbrowse-runtime.json';

export interface SharedBrowserRuntime {
  port: number;
  pid: number;
  headless: boolean;
  channel: string;
  startedAt: string;
}

export async function allocateLocalDebugPort(): Promise<number | null> {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', () => resolve(null));
    srv.listen(0, 'localhost', () => {
      const addr = srv.address();
      const port = addr && typeof addr === 'object' ? addr.port : null;
      srv.close(() => resolve(port));
    });
  });
}

export function readSharedRuntime(profileDir: string): SharedBrowserRuntime | null {
  try {
    const raw = fs.readFileSync(path.join(profileDir, SHARED_RUNTIME_FILE), 'utf-8');
    const parsed = JSON.parse(raw) as Partial<SharedBrowserRuntime>;
    if (typeof parsed.port === 'number' && parsed.port > 0 && parsed.port < 65536) {
      return {
        port: parsed.port,
        pid: typeof parsed.pid === 'number' ? parsed.pid : 0,
        headless: Boolean(parsed.headless),
        channel: typeof parsed.channel === 'string' ? parsed.channel : 'chromium',
        startedAt: typeof parsed.startedAt === 'string' ? parsed.startedAt : '',
      };
    }
  } catch {
    // Missing or unreadable runtime descriptor
  }
  return null;
}

export function writeSharedRuntime(profileDir: string, runtime: SharedBrowserRuntime): void {
  try {
    const filePath = path.join(profileDir, SHARED_RUNTIME_FILE);
    const tmpPath = `${filePath}.${process.pid}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(runtime, null, 2) + '\n', { encoding: 'utf-8', mode: 0o600 });
    fs.renameSync(tmpPath, filePath);
  } catch {
    // Non-fatal: browser still runs in single-client mode
  }
}

export function clearSharedRuntime(profileDir: string, expectedPort?: number): void {
  try {
    const filePath = path.join(profileDir, SHARED_RUNTIME_FILE);
    if (expectedPort !== undefined) {
      const current = readSharedRuntime(profileDir);
      if (current && current.port !== expectedPort) {
        return;
      }
    }
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // Ignore cleanup errors
  }
}

export async function isLocalCdpAlive(port: number, timeoutMs = 1000): Promise<boolean> {
  if (!Number.isInteger(port) || port <= 0 || port >= 65536) {
    return false;
  }
  return new Promise((resolve) => {
    const req = http.get(
      { hostname: 'localhost', port, path: '/json/version', timeout: timeoutMs },
      (res) => {
        res.resume();
        resolve(res.statusCode === 200);
      }
    );
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}
