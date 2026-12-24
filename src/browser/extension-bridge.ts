import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import type net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../config/index.js';
import { aggregateStats } from '../telemetry/stats.js';
import { readTelemetryEvents } from '../telemetry/store.js';

export const DEFAULT_EXTENSION_BRIDGE_HOST = '127.0.0.1';
export const DEFAULT_EXTENSION_BRIDGE_PORT = 19384;

const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const ALLOWED_EXTENSION_ORIGIN_PREFIXES = [
  'chrome-extension://',
  'moz-extension://',
  'extension://',
  'safari-web-extension://',
];

export interface ManagedExtensionTab {
  tabId: number;
  title: string;
  url: string;
  attachedAt?: string;
}

export interface ExtensionBridgeStatus {
  running: boolean;
  port: number;
  connected: boolean;
  extensionVersion?: string;
  allowAiControl: boolean;
  managedTabs: ManagedExtensionTab[];
  protectedDomainCount?: number;
  lastHeartbeatAt?: string;
  consoleUrl?: string;
}

export interface SavingsMetrics {
  savedTokens: number;
  savedCny: number;
  savedUsd: number;
  payloadReductionPct: number;
  savedTurns: number;
  totalCalls: number;
}

export interface TodaySavingsSnapshot extends SavingsMetrics {
  all: SavingsMetrics;
  consoleUrl?: string;
}

export interface ExtensionBridgeOptions {
  port?: number;
  host?: string;
  homeDir?: string;
  metricsPath?: string;
  version?: string;
  consoleUrl?: string;
  token?: string;
}

interface PendingCommand {
  resolve: (value: unknown) => void;
  reject: (reason: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function readPackageVersion(): string {
  try {
    const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
    const pkg = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'package.json'), 'utf-8')) as {
      version?: string;
    };
    if (pkg.version) return pkg.version;
  } catch {
    // Fallback
  }
  return '0.5.0';
}

export function isAllowedExtensionOrigin(origin: string | undefined): boolean {
  if (!origin) return false;
  const trimmed = origin.trim();
  for (const prefix of ALLOWED_EXTENSION_ORIGIN_PREFIXES) {
    if (trimmed.startsWith(prefix) && trimmed.length > prefix.length) {
      const rest = trimmed.slice(prefix.length);
      if (/^[a-zA-Z0-9._-]+$/.test(rest)) {
        return true;
      }
    }
  }
  return false;
}

export function getOrCreateBridgeToken(homeDir: string): string {
  const tokenPath = path.join(homeDir, 'bridge-token');
  try {
    if (fs.existsSync(tokenPath)) {
      const existing = fs.readFileSync(tokenPath, 'utf-8').trim();
      if (existing.length >= 16) {
        return existing;
      }
    }
  } catch {
    // Fall through to regenerate
  }

  const generated = crypto.randomBytes(24).toString('hex');
  try {
    fs.mkdirSync(homeDir, { recursive: true });
    const tempPath = `${tokenPath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tempPath, `${generated}\n`, { encoding: 'utf-8', mode: 0o600 });
    fs.renameSync(tempPath, tokenPath);
    if (process.platform !== 'win32') {
      try {
        fs.chmodSync(tokenPath, 0o600);
      } catch {
        // Ignore chmod failure on non-standard filesystems
      }
    }
  } catch {
    // Keep in-memory token if homeDir is not writable
  }
  return generated;
}

export function encodeWsFrame(opcode: number, payload: Buffer): Buffer {
  const len = payload.length;
  let header: Buffer;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

export function parseWsFrames(buffer: Buffer): {
  frames: Array<{ opcode: number; payload: Buffer }>;
  remaining: Buffer;
} {
  const frames: Array<{ opcode: number; payload: Buffer }> = [];
  let offset = 0;

  while (offset + 2 <= buffer.length) {
    const byte0 = buffer[offset];
    const byte1 = buffer[offset + 1];
    const opcode = byte0 & 0x0f;
    const masked = (byte1 & 0x80) !== 0;
    let payloadLen = byte1 & 0x7f;
    let headerLen = 2;

    if (payloadLen === 126) {
      if (offset + 4 > buffer.length) break;
      payloadLen = buffer.readUInt16BE(offset + 2);
      headerLen = 4;
    } else if (payloadLen === 127) {
      if (offset + 10 > buffer.length) break;
      const bigLen = buffer.readBigUInt64BE(offset + 2);
      if (bigLen > BigInt(16 * 1024 * 1024)) {
        // Guard against oversized frames (> 16 MiB)
        return { frames, remaining: Buffer.alloc(0) };
      }
      payloadLen = Number(bigLen);
      headerLen = 10;
    }

    const maskLen = masked ? 4 : 0;
    const frameTotal = headerLen + maskLen + payloadLen;
    if (offset + frameTotal > buffer.length) break;

    let payload = Buffer.from(
      buffer.subarray(offset + headerLen + maskLen, offset + frameTotal)
    );
    if (masked) {
      const maskKey = buffer.subarray(offset + headerLen, offset + headerLen + 4);
      for (let i = 0; i < payload.length; i += 1) {
        payload[i] = payload[i] ^ maskKey[i % 4];
      }
    }

    frames.push({ opcode, payload });
    offset += frameTotal;
  }

  return {
    frames,
    remaining: offset < buffer.length ? buffer.subarray(offset) : Buffer.alloc(0),
  };
}

export class ExtensionBridgeServer {
  private readonly host: string;
  private requestedPort: number;
  private boundPort = 0;
  private readonly version: string;
  private readonly metricsPath: string;
  private readonly token: string;
  private consoleUrl?: string;

  private server: http.Server | null = null;
  private activeSocket: net.Socket | null = null;
  private wsBuffer: Buffer = Buffer.alloc(0);

  private extensionVersion?: string;
  private allowAiControl = true;
  private managedTabs: ManagedExtensionTab[] = [];
  private protectedDomainCount = 0;
  private lastHeartbeatAt?: string;

  private commandCounter = 0;
  private pendingCommands = new Map<string, PendingCommand>();

  constructor(options: ExtensionBridgeOptions = {}) {
    const config = loadConfig();
    this.host = options.host ?? DEFAULT_EXTENSION_BRIDGE_HOST;
    this.requestedPort = options.port ?? config.browser.extensionBridgePort ?? DEFAULT_EXTENSION_BRIDGE_PORT;
    this.version = options.version ?? readPackageVersion();
    const homeDir = options.homeDir ?? config.homeDir;
    this.metricsPath = options.metricsPath ?? config.metricsPath;
    this.consoleUrl = options.consoleUrl;
    this.token = options.token ?? getOrCreateBridgeToken(homeDir);
  }

  getToken(): string {
    return this.token;
  }

  getPort(): number {
    return this.boundPort || this.requestedPort;
  }

  setConsoleUrl(url: string | undefined): void {
    this.consoleUrl = url;
  }

  getStatus(): ExtensionBridgeStatus {
    return {
      running: Boolean(this.server && this.boundPort > 0),
      port: this.getPort(),
      connected: Boolean(this.activeSocket && !this.activeSocket.destroyed),
      extensionVersion: this.extensionVersion,
      allowAiControl: this.allowAiControl,
      managedTabs: this.managedTabs.map((t) => ({ ...t })),
      protectedDomainCount: this.protectedDomainCount,
      lastHeartbeatAt: this.lastHeartbeatAt,
      consoleUrl: this.consoleUrl,
    };
  }

  getTodaySavings(): TodaySavingsSnapshot {
    const events = readTelemetryEvents(this.metricsPath);
    const toMetrics = (summary: ReturnType<typeof aggregateStats>): SavingsMetrics => {
      const savedTokens = summary.estimatedSavedMainTokens;
      return {
        savedTokens,
        savedCny: Number(((savedTokens / 1_000_000) * 21).toFixed(2)),
        savedUsd: Number(((savedTokens / 1_000_000) * 3).toFixed(2)),
        payloadReductionPct: summary.payloadReductionPct,
        savedTurns: summary.savedMainModelTurns,
        totalCalls: summary.totalCalls,
      };
    };
    const today = toMetrics(aggregateStats(events, 'today'));
    const all = toMetrics(aggregateStats(events, 'all'));
    return {
      ...today,
      all,
      consoleUrl: this.consoleUrl,
    };
  }

  private isValidLoopbackHost(hostHeader: string | undefined): boolean {
    if (!hostHeader) return false;
    const port = this.boundPort;
    return hostHeader === `127.0.0.1:${port}` || hostHeader === `localhost:${port}`;
  }

  private extractRequestToken(req: http.IncomingMessage, parsedUrl: URL): string {
    const headerVal = req.headers['x-airbrowse-bridge-token'];
    if (typeof headerVal === 'string' && headerVal.trim()) {
      return headerVal.trim();
    }
    const queryVal = parsedUrl.searchParams.get('token');
    return queryVal ? queryVal.trim() : '';
  }

  private authorizeRequest(
    req: http.IncomingMessage,
    parsedUrl: URL
  ): { ok: boolean; corsOrigin?: string; reason?: string } {
    if (!this.isValidLoopbackHost(req.headers.host)) {
      return { ok: false, reason: 'Forbidden host header' };
    }

    const origin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : undefined;
    const providedToken = this.extractRequestToken(req, parsedUrl);
    const tokenValid = providedToken.length > 0 && constantTimeEquals(providedToken, this.token);

    if (origin) {
      if (isAllowedExtensionOrigin(origin)) {
        // Extension origin is trusted; if it also sends a non-empty token, verify it
        if (providedToken.length > 0 && !tokenValid) {
          return { ok: false, reason: 'Invalid pairing token' };
        }
        return { ok: true, corsOrigin: origin };
      }
      return { ok: false, reason: 'Forbidden origin' };
    }

    if (tokenValid) {
      return { ok: true };
    }

    return { ok: false, reason: 'Unauthorized: extension origin or valid local token required' };
  }

  private sendJson(
    res: http.ServerResponse,
    status: number,
    body: unknown,
    corsOrigin?: string
  ): void {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    };
    if (corsOrigin) {
      headers['Access-Control-Allow-Origin'] = corsOrigin;
      headers['Access-Control-Allow-Headers'] = 'Content-Type, X-AirBrowse-Bridge-Token';
      headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
      headers['Vary'] = 'Origin';
    }
    res.writeHead(status, headers);
    res.end(JSON.stringify(body));
  }

  private sendWsJson(socket: net.Socket, payload: Record<string, unknown>): void {
    if (socket.destroyed) return;
    const buf = Buffer.from(JSON.stringify(payload), 'utf-8');
    socket.write(encodeWsFrame(0x1, buf));
  }

  private clearActiveSocket(socket: net.Socket): void {
    if (this.activeSocket !== socket) return;
    this.activeSocket = null;
    this.wsBuffer = Buffer.alloc(0);
    this.managedTabs = [];
    for (const [id, pending] of this.pendingCommands.entries()) {
      clearTimeout(pending.timer);
      pending.reject(new Error('Companion extension disconnected'));
      this.pendingCommands.delete(id);
    }
  }

  private handleWsMessage(socket: net.Socket, rawText: string): void {
    let msg: Record<string, unknown>;
    try {
      msg = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      return;
    }

    const type = typeof msg.type === 'string' ? msg.type : '';
    const nowIso = new Date().toISOString();

    if (type === 'hello' || type === 'state_update') {
      if (typeof msg.extensionVersion === 'string' && msg.extensionVersion.trim()) {
        this.extensionVersion = msg.extensionVersion.trim();
      }
      if (typeof msg.allowAiControl === 'boolean') {
        this.allowAiControl = msg.allowAiControl;
      }
      if (Array.isArray(msg.managedTabs)) {
        this.managedTabs = msg.managedTabs
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item) => ({
            tabId: Number(item.tabId),
            title: typeof item.title === 'string' ? item.title : '',
            url: typeof item.url === 'string' ? item.url : '',
            attachedAt: typeof item.attachedAt === 'string' ? item.attachedAt : undefined,
          }))
          .filter((item) => Number.isInteger(item.tabId));
      }
      if (typeof msg.protectedDomainCount === 'number' && Number.isFinite(msg.protectedDomainCount)) {
        this.protectedDomainCount = Math.max(0, Math.floor(msg.protectedDomainCount));
      }
      this.lastHeartbeatAt = nowIso;
      if (type === 'hello') {
        this.sendWsJson(socket, {
          type: 'welcome',
          version: this.version,
          port: this.boundPort,
          consoleUrl: this.consoleUrl,
          bridgeToken: this.token,
        });
      }
      return;
    }

    if (type === 'heartbeat') {
      this.lastHeartbeatAt = nowIso;
      this.sendWsJson(socket, {
        type: 'heartbeat_ack',
        ts: Date.now(),
        consoleUrl: this.consoleUrl,
      });
      return;
    }

    if (type === 'response') {
      const id = typeof msg.id === 'string' ? msg.id : '';
      const pending = this.pendingCommands.get(id);
      if (!pending) return;
      this.pendingCommands.delete(id);
      clearTimeout(pending.timer);
      if (msg.ok) {
        pending.resolve(msg.result);
      } else {
        const errMsg = typeof msg.error === 'string' ? msg.error : 'Extension command failed';
        pending.reject(new Error(errMsg));
      }
    }
  }

  private handleUpgrade(req: http.IncomingMessage, socket: net.Socket, head: Buffer): void {
    const parsedUrl = new URL(req.url ?? '/', `http://${this.host}:${this.boundPort}`);
    if (parsedUrl.pathname !== '/ws') {
      socket.write('HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }

    const auth = this.authorizeRequest(req, parsedUrl);
    if (!auth.ok) {
      socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }

    const wsKey = req.headers['sec-websocket-key'];
    const upgradeHeader = String(req.headers.upgrade ?? '').toLowerCase();
    if (upgradeHeader !== 'websocket' || typeof wsKey !== 'string' || !wsKey.trim()) {
      socket.write('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }

    const acceptKey = crypto
      .createHash('sha1')
      .update(`${wsKey.trim()}${WS_GUID}`)
      .digest('base64');

    socket.write(
      [
        'HTTP/1.1 101 Switching Protocols',
        'Upgrade: websocket',
        'Connection: Upgrade',
        `Sec-WebSocket-Accept: ${acceptKey}`,
        '\r\n',
      ].join('\r\n')
    );

    if (this.activeSocket && this.activeSocket !== socket) {
      try {
        this.activeSocket.write(encodeWsFrame(0x8, Buffer.alloc(0)));
        this.activeSocket.destroy();
      } catch {
        // Ignore stale socket close errors
      }
      this.clearActiveSocket(this.activeSocket);
    }

    this.activeSocket = socket;
    this.wsBuffer = head && head.length > 0 ? Buffer.from(head) : Buffer.alloc(0);
    this.lastHeartbeatAt = new Date().toISOString();

    const processBuffer = () => {
      if (this.activeSocket !== socket) return;
      const { frames, remaining } = parseWsFrames(this.wsBuffer);
      this.wsBuffer = remaining;
      for (const frame of frames) {
        if (frame.opcode === 0x1) {
          this.handleWsMessage(socket, frame.payload.toString('utf-8'));
        } else if (frame.opcode === 0x9) {
          // Ping -> Pong
          socket.write(encodeWsFrame(0xa, frame.payload));
        } else if (frame.opcode === 0x8) {
          // Close
          try {
            socket.write(encodeWsFrame(0x8, Buffer.alloc(0)));
          } catch {
            // Ignore write errors on close
          }
          socket.end();
          this.clearActiveSocket(socket);
          return;
        }
      }
    };

    if (this.wsBuffer.length > 0) {
      processBuffer();
    }

    socket.on('data', (chunk: Buffer) => {
      if (this.activeSocket !== socket) return;
      this.wsBuffer = Buffer.concat([this.wsBuffer, chunk]);
      processBuffer();
    });

    socket.on('end', () => {
      socket.destroy();
      this.clearActiveSocket(socket);
    });
    socket.on('close', () => this.clearActiveSocket(socket));
    socket.on('error', () => this.clearActiveSocket(socket));
  }

  async sendCommand<T = unknown>(
    method: string,
    params?: Record<string, unknown>,
    timeoutMs = 10_000
  ): Promise<T> {
    if (!this.activeSocket || this.activeSocket.destroyed) {
      throw new Error('Companion extension is not connected');
    }
    this.commandCounter += 1;
    const id = `cmd_${this.commandCounter}`;
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pendingCommands.delete(id);
        reject(new Error(`Extension command "${method}" timed out after ${timeoutMs}ms`));
      }, timeoutMs);
      this.pendingCommands.set(id, {
        resolve: resolve as (val: unknown) => void,
        reject,
        timer,
      });
      this.sendWsJson(this.activeSocket!, {
        type: 'request',
        id,
        method,
        params: params ?? {},
      });
    });
  }

  async start(): Promise<{ host: string; port: number; token: string }> {
    if (this.server) {
      return { host: this.host, port: this.boundPort, token: this.token };
    }

    const server = http.createServer((req, res) => {
      const parsedUrl = new URL(req.url ?? '/', `http://${this.host}:${this.boundPort}`);
      const pathname = parsedUrl.pathname;

      if (req.method === 'OPTIONS') {
        const origin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : undefined;
        if (isAllowedExtensionOrigin(origin)) {
          res.writeHead(204, {
            'Access-Control-Allow-Origin': origin!,
            'Access-Control-Allow-Headers': 'Content-Type, X-AirBrowse-Bridge-Token',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Max-Age': '600',
            Vary: 'Origin',
          });
          res.end();
          return;
        }
        this.sendJson(res, 403, { error: 'Forbidden origin' });
        return;
      }

      const auth = this.authorizeRequest(req, parsedUrl);
      if (!auth.ok) {
        const status = auth.reason?.startsWith('Unauthorized') ? 401 : 403;
        this.sendJson(res, status, { error: auth.reason ?? 'Forbidden' });
        return;
      }

      if ((req.method === 'GET' || req.method === 'POST') && pathname === '/health') {
        this.sendJson(
          res,
          200,
          {
            ok: true,
            service: 'airbrowse-bridge',
            version: this.version,
            port: this.boundPort,
            connected: Boolean(this.activeSocket && !this.activeSocket.destroyed),
            extensionVersion: this.extensionVersion,
            allowAiControl: this.allowAiControl,
            managedTabCount: this.managedTabs.length,
            protectedDomainCount: this.protectedDomainCount,
            consoleUrl: this.consoleUrl,
          },
          auth.corsOrigin
        );
        return;
      }

      if ((req.method === 'GET' || req.method === 'POST') && pathname === '/status') {
        this.sendJson(res, 200, this.getStatus(), auth.corsOrigin);
        return;
      }

      if ((req.method === 'GET' || req.method === 'POST') && pathname === '/stats/today') {
        this.sendJson(res, 200, this.getTodaySavings(), auth.corsOrigin);
        return;
      }

      if (req.method === 'POST' && pathname === '/open-console') {
        this.sendJson(
          res,
          200,
          { ok: Boolean(this.consoleUrl), consoleUrl: this.consoleUrl },
          auth.corsOrigin
        );
        return;
      }

      if (req.method === 'POST' && pathname === '/command') {
        // Strict local-process-only endpoint: reject any browser/extension Origin and require valid local token
        const origin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
        const providedToken = this.extractRequestToken(req, parsedUrl);
        if (origin || !providedToken || !constantTimeEquals(providedToken, this.token)) {
          this.sendJson(res, 403, { ok: false, error: 'Forbidden: local bridge token required' });
          return;
        }
        const chunks: Buffer[] = [];
        let total = 0;
        const maxBodyBytes = 4 * 1024 * 1024;
        let aborted = false;
        req.on('data', (chunk: Buffer) => {
          if (aborted) return;
          total += chunk.length;
          if (total > maxBodyBytes) {
            aborted = true;
            this.sendJson(res, 413, { ok: false, error: 'Command payload too large' });
            req.destroy();
            return;
          }
          chunks.push(chunk);
        });
        req.on('end', () => {
          if (aborted) return;
          let body: Record<string, unknown>;
          try {
            const raw = Buffer.concat(chunks).toString('utf-8').trim();
            body = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
          } catch {
            this.sendJson(res, 400, { ok: false, error: 'Invalid JSON body' });
            return;
          }
          const method = typeof body.method === 'string' ? body.method.trim() : '';
          if (!method) {
            this.sendJson(res, 400, { ok: false, error: 'Missing command method' });
            return;
          }
          const params =
            body.params && typeof body.params === 'object'
              ? (body.params as Record<string, unknown>)
              : {};
          const rawTimeout = typeof body.timeoutMs === 'number' ? body.timeoutMs : 15_000;
          const timeoutMs = Math.max(1000, Math.min(rawTimeout, 60_000));
          this.sendCommand(method, params, timeoutMs)
            .then((result) => {
              this.sendJson(res, 200, { ok: true, result });
            })
            .catch((err) => {
              const message = err instanceof Error ? err.message : String(err);
              this.sendJson(res, 502, { ok: false, error: message });
            });
        });
        return;
      }

      this.sendJson(res, 404, { error: 'Not found' }, auth.corsOrigin);
    });

    server.on('upgrade', (req, socket, head) => {
      this.handleUpgrade(req, socket as net.Socket, head);
    });

    await new Promise<void>((resolve, reject) => {
      server.once('error', reject);
      server.listen(this.requestedPort, this.host, () => resolve());
    });

    const addr = server.address();
    if (!addr || typeof addr !== 'object') {
      server.close();
      throw new Error('Failed to bind local extension bridge port');
    }
    this.boundPort = addr.port;
    this.server = server;

    return { host: this.host, port: this.boundPort, token: this.token };
  }

  async close(): Promise<void> {
    if (this.activeSocket) {
      const sock = this.activeSocket;
      try {
        sock.write(encodeWsFrame(0x8, Buffer.alloc(0)));
        sock.destroy();
      } catch {
        // Ignore close errors
      }
      this.clearActiveSocket(sock);
    }
    const srv = this.server;
    this.server = null;
    this.boundPort = 0;
    if (srv) {
      await new Promise<void>((resolve) => srv.close(() => resolve()));
    }
  }
}

export async function probeExtensionBridge(
  port: number,
  token: string,
  timeoutMs = 1200
): Promise<ExtensionBridgeStatus | null> {
  try {
    const res = await fetch(`http://${DEFAULT_EXTENSION_BRIDGE_HOST}:${port}/status`, {
      method: 'GET',
      headers: {
        'X-AirBrowse-Bridge-Token': token,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<ExtensionBridgeStatus>;
    return {
      running: true,
      port: typeof data.port === 'number' ? data.port : port,
      connected: Boolean(data.connected),
      extensionVersion: typeof data.extensionVersion === 'string' ? data.extensionVersion : undefined,
      allowAiControl: data.allowAiControl !== false,
      managedTabs: Array.isArray(data.managedTabs) ? data.managedTabs : [],
      protectedDomainCount:
        typeof data.protectedDomainCount === 'number' ? data.protectedDomainCount : undefined,
      lastHeartbeatAt: typeof data.lastHeartbeatAt === 'string' ? data.lastHeartbeatAt : undefined,
      consoleUrl: typeof data.consoleUrl === 'string' ? data.consoleUrl : undefined,
    };
  } catch {
    return null;
  }
}

export interface ExtensionBridgeClientOptions {
  port: number;
  homeDir: string;
  metricsPath: string;
  token?: string;
}

export class ExtensionBridgeClient {
  private readonly port: number;
  private readonly homeDir: string;
  private readonly metricsPath: string;
  private readonly token: string;
  private localServer: ExtensionBridgeServer | null = null;

  constructor(options: ExtensionBridgeClientOptions) {
    this.port = options.port;
    this.homeDir = options.homeDir;
    this.metricsPath = options.metricsPath;
    this.token = options.token ?? getOrCreateBridgeToken(options.homeDir);
  }

  getPort(): number {
    return this.localServer ? this.localServer.getPort() : this.port;
  }

  async getStatus(): Promise<ExtensionBridgeStatus | null> {
    if (this.localServer) {
      return this.localServer.getStatus();
    }
    return probeExtensionBridge(this.port, this.token);
  }

  async ensureReady(waitForExtensionMs = 3500): Promise<ExtensionBridgeStatus> {
    if (this.localServer) {
      const status = this.localServer.getStatus();
      if (status.connected) return status;
      return this.waitForLocalConnection(waitForExtensionMs);
    }

    const remote = await probeExtensionBridge(this.port, this.token);
    if (remote) {
      return remote;
    }

    // No bridge is running (e.g. AirBrowse Console is closed): host an embedded bridge in this MCP process
    const candidate = new ExtensionBridgeServer({
      port: this.port,
      homeDir: this.homeDir,
      metricsPath: this.metricsPath,
      token: this.token,
    });
    try {
      await candidate.start();
      this.localServer = candidate;
      if (waitForExtensionMs <= 0) {
        return this.localServer.getStatus();
      }
      return this.waitForLocalConnection(waitForExtensionMs);
    } catch {
      // Another process bound the port concurrently; re-probe it
      const retry = await probeExtensionBridge(this.port, this.token);
      if (retry) return retry;
      return {
        running: false,
        port: this.port,
        connected: false,
        allowAiControl: true,
        managedTabs: [],
      };
    }
  }

  private async waitForLocalConnection(waitMs: number): Promise<ExtensionBridgeStatus> {
    if (waitMs <= 0 && this.localServer) {
      return this.localServer.getStatus();
    }
    const deadline = Date.now() + Math.max(200, waitMs);
    while (this.localServer) {
      const status = this.localServer.getStatus();
      if (status.connected) return status;
      if (Date.now() >= deadline) return status;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    return {
      running: false,
      port: this.port,
      connected: false,
      allowAiControl: true,
      managedTabs: [],
    };
  }

  async sendCommand<T = unknown>(
    method: string,
    params?: Record<string, unknown>,
    timeoutMs = 15_000
  ): Promise<T> {
    if (this.localServer) {
      return this.localServer.sendCommand<T>(method, params, timeoutMs);
    }

    const doRemoteCall = async (): Promise<T> => {
      const res = await fetch(`http://${DEFAULT_EXTENSION_BRIDGE_HOST}:${this.port}/command`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-AirBrowse-Bridge-Token': this.token,
          Accept: 'application/json',
        },
        body: JSON.stringify({ method, params: params ?? {}, timeoutMs }),
        signal: AbortSignal.timeout(timeoutMs + 2000),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        result?: T;
        error?: string;
      };
      if (!res.ok || !payload.ok) {
        throw new Error(payload.error || `Extension bridge command "${method}" failed (HTTP ${res.status})`);
      }
      return payload.result as T;
    };

    try {
      return await doRemoteCall();
    } catch (err) {
      // If remote bridge disappeared (e.g., console exited), try hosting locally once
      const msg = err instanceof Error ? err.message : String(err);
      const isConnError =
        /fetch failed|ECONNREFUSED|ECONNRESET|socket hang up/i.test(msg) ||
        (err instanceof TypeError && /fetch/i.test(msg));
      if (!isConnError) {
        throw err;
      }
      const status = await this.ensureReady(3500);
      if (!status.connected) {
        throw new Error(
          `AirBrowse Companion extension is not connected on port ${this.port}. Make sure Chrome/Edge is open with the AirBrowse Companion extension enabled.`
        );
      }
      const activeLocal = this.localServer as ExtensionBridgeServer | null;
      if (activeLocal) {
        return activeLocal.sendCommand<T>(method, params, timeoutMs);
      }
      return doRemoteCall();
    }
  }

  async close(): Promise<void> {
    const srv = this.localServer;
    this.localServer = null;
    if (srv) {
      await srv.close().catch(() => {});
    }
  }
}
