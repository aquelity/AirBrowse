import crypto from 'node:crypto';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { loadConfig } from '../config/index.js';
import { SmartBrowseRunner } from '../runner/index.js';
import { appendTelemetryEvent } from '../telemetry/store.js';
import {
  ExtensionBridgeClient,
  ExtensionBridgeServer,
  getOrCreateBridgeToken,
  isAllowedExtensionOrigin,
  parseWsFrames,
  probeExtensionBridge,
} from './extension-bridge.js';
import { BrowserSessionManager } from './manager.js';

const tempDirs: string[] = [];
const activeBridges: ExtensionBridgeServer[] = [];

function createTempHome(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'airbrowse-bridge-'));
  tempDirs.push(dir);
  return dir;
}

function encodeMaskedClientFrame(opcode: number, payload: Buffer): Buffer {
  const maskKey = crypto.randomBytes(4);
  const len = payload.length;
  let header: Buffer;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 0x80 | len;
  } else {
    header = Buffer.alloc(4);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 0x80 | 126;
    header.writeUInt16BE(len, 2);
  }
  const masked = Buffer.alloc(len);
  for (let i = 0; i < len; i += 1) {
    masked[i] = payload[i] ^ maskKey[i % 4];
  }
  return Buffer.concat([header, maskKey, masked]);
}

afterEach(async () => {
  while (activeBridges.length > 0) {
    const b = activeBridges.pop();
    if (b) await b.close();
  }
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('AB-04 ExtensionBridgeServer & Companion Extension security', () => {
  it('validates allowed extension origins strictly', () => {
    expect(isAllowedExtensionOrigin('chrome-extension://abcdefghijklmnop')).toBe(true);
    expect(isAllowedExtensionOrigin('moz-extension://1234-5678-abcd')).toBe(true);
    expect(isAllowedExtensionOrigin('safari-web-extension://com.airbrowse.ext')).toBe(true);
    expect(isAllowedExtensionOrigin('https://evil.example')).toBe(false);
    expect(isAllowedExtensionOrigin('http://localhost:3000')).toBe(false);
    expect(isAllowedExtensionOrigin('chrome-extension://bad/path')).toBe(false);
    expect(isAllowedExtensionOrigin(undefined)).toBe(false);
  });

  it('persists and reuses local bridge pairing token', () => {
    const home = createTempHome();
    const first = getOrCreateBridgeToken(home);
    const second = getOrCreateBridgeToken(home);
    expect(first.length).toBeGreaterThanOrEqual(32);
    expect(second).toBe(first);
    expect(fs.existsSync(path.join(home, 'bridge-token'))).toBe(true);
  });

  it('enforces Origin/Token authorization and serves health, status, and today savings', async () => {
    const home = createTempHome();
    const metricsPath = path.join(home, 'metrics', 'events.jsonl');
    appendTelemetryEvent(metricsPath, {
      ts: new Date().toISOString(),
      tool: 'browser_run_steps',
      domain: 'example.com',
      status: 'completed',
      stepsExecuted: 4,
      savedMainModelTurns: 3,
      deterministicSteps: 4,
      rawSnapshotBytes: 400_000,
      returnedBytes: 4_000,
      provider: 'none',
      model: 'deterministic',
      decisionCalls: 0,
      decisionInputTokens: 0,
      distilledTokens: 1_000,
      estimatedCostUsd: 0,
      latencyMs: 220,
    });

    const bridge = new ExtensionBridgeServer({
      port: 0,
      homeDir: home,
      metricsPath,
      version: '0.5.0',
      consoleUrl: 'http://localhost:51234/?token=demo',
    });
    activeBridges.push(bridge);
    const { port, token } = await bridge.start();
    const baseUrl = `http://127.0.0.1:${port}`;

    // 1. Missing both Origin and Token -> 401
    const unauthRes = await fetch(`${baseUrl}/health`);
    expect(unauthRes.status).toBe(401);

    // 2. Untrusted web Origin -> 403
    const evilRes = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'https://evil.example' },
    });
    expect(evilRes.status).toBe(403);

    // 3. Trusted extension Origin with wrong token -> 403
    const badTokRes = await fetch(`${baseUrl}/health`, {
      headers: {
        Origin: 'chrome-extension://abcdefghijklmnop',
        'X-AirBrowse-Bridge-Token': 'wrong-token',
      },
    });
    expect(badTokRes.status).toBe(403);

    // 4. Trusted extension Origin -> 200 with CORS
    const okExtRes = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'chrome-extension://abcdefghijklmnop' },
    });
    expect(okExtRes.status).toBe(200);
    expect(okExtRes.headers.get('access-control-allow-origin')).toBe(
      'chrome-extension://abcdefghijklmnop'
    );
    const healthJson = (await okExtRes.json()) as Record<string, unknown>;
    expect(healthJson.ok).toBe(true);
    expect(healthJson.service).toBe('airbrowse-bridge');
    expect(healthJson.version).toBe('0.5.0');
    expect(healthJson.consoleUrl).toBe('http://localhost:51234/?token=demo');

    // 5. Today savings with RMB (¥21/M) and USD ($3/M)
    const statsRes = await fetch(`${baseUrl}/stats/today`, {
      headers: { 'X-AirBrowse-Bridge-Token': token },
    });
    expect(statsRes.status).toBe(200);
    const stats = (await statsRes.json()) as {
      savedTokens: number;
      savedCny: number;
      savedUsd: number;
      payloadReductionPct: number;
      savedTurns: number;
      totalCalls: number;
    };
    expect(stats.savedTokens).toBeGreaterThan(90_000);
    expect(stats.savedCny).toBeCloseTo((stats.savedTokens / 1_000_000) * 21, 2);
    expect(stats.savedUsd).toBeCloseTo((stats.savedTokens / 1_000_000) * 3, 2);
    expect(stats.payloadReductionPct).toBeGreaterThan(95);
    expect(stats.savedTurns).toBe(3);
    expect(stats.totalCalls).toBe(1);

    // 6. probeExtensionBridge helper
    const probed = await probeExtensionBridge(port, token);
    expect(probed).not.toBeNull();
    expect(probed?.running).toBe(true);
    expect(probed?.connected).toBe(false);
  });

  it('completes WebSocket handshake, hello/heartbeat state sync, and sendCommand RPC', async () => {
    const home = createTempHome();
    const bridge = new ExtensionBridgeServer({
      port: 0,
      homeDir: home,
      metricsPath: path.join(home, 'metrics', 'events.jsonl'),
      version: '0.5.0',
      consoleUrl: 'http://localhost:51234/?token=abc',
    });
    activeBridges.push(bridge);
    const { port } = await bridge.start();

    const wsKey = crypto.randomBytes(16).toString('base64');
    const socket = net.createConnection({ host: '127.0.0.1', port });

    let handshakeDone = false;
    let rawBuf: Buffer = Buffer.alloc(0);
    const receivedMessages: Array<Record<string, unknown>> = [];
    let onMsgNotify: (() => void) | null = null;

    const waitForMessage = (predicate: (m: Record<string, unknown>) => boolean) =>
      new Promise<Record<string, unknown>>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Timed out waiting for WS message')), 3000);
        const check = () => {
          const found = receivedMessages.find(predicate);
          if (found) {
            clearTimeout(timer);
            resolve(found);
          }
        };
        onMsgNotify = check;
        check();
      });

    await new Promise<void>((resolve, reject) => {
      socket.once('error', reject);
      socket.once('connect', () => {
        socket.write(
          [
            'GET /ws HTTP/1.1',
            `Host: 127.0.0.1:${port}`,
            'Upgrade: websocket',
            'Connection: Upgrade',
            'Origin: chrome-extension://testextensionid',
            `Sec-WebSocket-Key: ${wsKey}`,
            'Sec-WebSocket-Version: 13',
            '\r\n',
          ].join('\r\n')
        );
      });
      socket.on('data', (chunk: Buffer) => {
        rawBuf = Buffer.concat([rawBuf, chunk]);
        if (!handshakeDone) {
          const idx = rawBuf.indexOf('\r\n\r\n');
          if (idx === -1) return;
          const headerText = rawBuf.subarray(0, idx).toString('utf-8');
          expect(headerText).toContain('101 Switching Protocols');
          handshakeDone = true;
          rawBuf = rawBuf.subarray(idx + 4);
          resolve();
        }
        if (rawBuf.length > 0) {
          const { frames, remaining } = parseWsFrames(rawBuf);
          rawBuf = remaining;
          for (const frame of frames) {
            if (frame.opcode === 0x1) {
              receivedMessages.push(JSON.parse(frame.payload.toString('utf-8')) as Record<string, unknown>);
              if (onMsgNotify) onMsgNotify();
            }
          }
        }
      });
    });

    // Send hello frame
    const helloPayload = Buffer.from(
      JSON.stringify({
        type: 'hello',
        extensionVersion: '0.5.0',
        allowAiControl: true,
        managedTabs: [{ tabId: 42, title: 'Docs', url: 'https://example.com/docs' }],
      }),
      'utf-8'
    );
    socket.write(encodeMaskedClientFrame(0x1, helloPayload));

    const welcome = await waitForMessage((m) => m.type === 'welcome');
    expect(welcome.version).toBe('0.5.0');
    expect(welcome.consoleUrl).toBe('http://localhost:51234/?token=abc');

    const status = bridge.getStatus();
    expect(status.connected).toBe(true);
    expect(status.extensionVersion).toBe('0.5.0');
    expect(status.allowAiControl).toBe(true);
    expect(status.managedTabs).toHaveLength(1);
    expect(status.managedTabs[0].tabId).toBe(42);

    // Send heartbeat
    socket.write(encodeMaskedClientFrame(0x1, Buffer.from(JSON.stringify({ type: 'heartbeat' }), 'utf-8')));
    const ack = await waitForMessage((m) => m.type === 'heartbeat_ack');
    expect(typeof ack.ts).toBe('number');

    // RPC sendCommand round-trip
    const cmdPromise = bridge.sendCommand<{ ok: boolean; tabId: number }>('openTab', {
      url: 'https://example.com/new',
    });
    const reqMsg = await waitForMessage((m) => m.type === 'request' && m.method === 'openTab');
    socket.write(
      encodeMaskedClientFrame(
        0x1,
        Buffer.from(
          JSON.stringify({
            type: 'response',
            id: reqMsg.id,
            ok: true,
            result: { ok: true, tabId: 99 },
          }),
          'utf-8'
        )
      )
    );
    const rpcResult = await cmdPromise;
    expect(rpcResult).toEqual({ ok: true, tabId: 99 });

    // Disconnect and verify status resets
    socket.destroy();
    await new Promise((r) => setTimeout(r, 80));
    expect(bridge.getStatus().connected).toBe(false);
    expect(bridge.getStatus().managedTabs).toEqual([]);
  });

  it('enforces Manifest V3 minimal permissions without <all_urls>', () => {
    const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
    const manifestPath = path.join(pkgRoot, 'extension', 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as {
      manifest_version: number;
      permissions: string[];
      host_permissions: string[];
    };
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.permissions).toEqual(['debugger', 'tabs', 'storage']);
    expect(manifest.host_permissions).toEqual(['http://127.0.0.1/*', 'http://localhost/*']);
    expect(JSON.stringify(manifest)).not.toContain('<all_urls>');
  });

  it('routes BrowserSessionManager + SmartBrowseRunner end-to-end over POST /command in extension mode', async () => {
    const home = createTempHome();
    const metricsPath = path.join(home, 'metrics', 'events.jsonl');
    const bridge = new ExtensionBridgeServer({
      port: 0,
      homeDir: home,
      metricsPath,
      version: '0.5.0',
    });
    activeBridges.push(bridge);
    const { port, token } = await bridge.start();
    const baseUrl = `http://127.0.0.1:${port}`;

    // Security: POST /command must reject browser/extension Origin headers even with a valid token
    const originReject = await fetch(`${baseUrl}/command`, {
      method: 'POST',
      headers: {
        Origin: 'chrome-extension://abcdefghijklmnop',
        'X-AirBrowse-Bridge-Token': token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ method: 'listTabs' }),
    });
    expect(originReject.status).toBe(403);

    // Connect a mock companion extension over WebSocket
    const wsKey = crypto.randomBytes(16).toString('base64');
    const socket = net.createConnection({ host: '127.0.0.1', port });
    let handshakeDone = false;
    let rawBuf: Buffer = Buffer.alloc(0);

    await new Promise<void>((resolve, reject) => {
      socket.once('error', reject);
      socket.once('connect', () => {
        socket.write(
          [
            'GET /ws HTTP/1.1',
            `Host: 127.0.0.1:${port}`,
            'Upgrade: websocket',
            'Connection: Upgrade',
            'Origin: chrome-extension://mockcompanionext',
            `Sec-WebSocket-Key: ${wsKey}`,
            'Sec-WebSocket-Version: 13',
            '\r\n',
          ].join('\r\n')
        );
      });
      socket.on('data', (chunk: Buffer) => {
        rawBuf = Buffer.concat([rawBuf, chunk]);
        if (!handshakeDone) {
          const idx = rawBuf.indexOf('\r\n\r\n');
          if (idx === -1) return;
          handshakeDone = true;
          rawBuf = rawBuf.subarray(idx + 4);
          resolve();
        }
        if (rawBuf.length > 0) {
          const { frames, remaining } = parseWsFrames(rawBuf);
          rawBuf = remaining;
          for (const frame of frames) {
            if (frame.opcode !== 0x1) continue;
            const msg = JSON.parse(frame.payload.toString('utf-8')) as Record<string, unknown>;
            if (msg.type === 'request') {
              const id = String(msg.id);
              const method = String(msg.method);
              const params = (msg.params ?? {}) as Record<string, unknown>;
              let result: unknown = {};
              if (method === 'openTab') {
                const openedUrl = String(params.url ?? 'https://example.com');
                result = {
                  tabId: 77,
                  url: openedUrl,
                  title: 'Example Companion Page',
                };
                socket.write(
                  encodeMaskedClientFrame(
                    0x1,
                    Buffer.from(
                      JSON.stringify({
                        type: 'state_update',
                        extensionVersion: '0.5.0',
                        allowAiControl: true,
                        managedTabs: [
                          { tabId: 77, title: 'Example Companion Page', url: openedUrl },
                        ],
                      }),
                      'utf-8'
                    )
                  )
                );
              } else if (method === 'cdpCommand') {
                const cdpMethod = String(params.method ?? '');
                const cdpParams = (params.params ?? {}) as Record<string, unknown>;
                if (cdpMethod === 'Runtime.evaluate') {
                  const expr = String(cdpParams.expression ?? '');
                  if (expr.includes('window.location.href')) {
                    result = { result: { value: { url: 'https://example.com', title: 'Example Companion Page' } } };
                  } else if (expr.includes('password')) {
                    result = { result: { value: false } };
                  } else if (expr.includes('document.body?.innerText')) {
                    result = {
                      result: {
                        value: {
                          text: 'Hello from Companion Extension Tab',
                          rawBytes: 12000,
                          scopeMatched: undefined,
                        },
                      },
                    };
                  } else if (expr.includes('innerHTML.length')) {
                    result = { result: { value: 24000 } };
                  } else {
                    result = { result: { value: null } };
                  }
                } else if (cdpMethod === 'Page.captureScreenshot') {
                  result = { data: Buffer.from('fake-jpeg-bytes').toString('base64') };
                }
              } else if (method === 'closeTab') {
                result = { tabId: params.tabId, closed: true };
              }
              socket.write(
                encodeMaskedClientFrame(
                  0x1,
                  Buffer.from(JSON.stringify({ type: 'response', id, ok: true, result }), 'utf-8')
                )
              );
            }
          }
        }
      });
    });

    socket.write(
      encodeMaskedClientFrame(
        0x1,
        Buffer.from(
          JSON.stringify({
            type: 'hello',
            extensionVersion: '0.5.0',
            allowAiControl: true,
            managedTabs: [],
          }),
          'utf-8'
        )
      )
    );
    await new Promise((r) => setTimeout(r, 80));

    // Verify ExtensionBridgeClient talks to the existing bridge over POST /command
    const client = new ExtensionBridgeClient({ port, homeDir: home, metricsPath, token });
    const ready = await client.ensureReady(500);
    expect(ready.connected).toBe(true);
    await client.close();

    // End-to-end BrowserSessionManager + SmartBrowseRunner in extension mode
    const config = loadConfig({
      env: { AIRBROWSE_HOME: home },
      overrides: {
        browser: {
          mode: 'extension',
          extensionBridgePort: port,
        },
      },
    });
    const sessions = new BrowserSessionManager();
    const runner = new SmartBrowseRunner(sessions);

    const opened = await sessions.openPage(config, { url: 'https://example.com' });
    expect(opened.browser).toBe('AirBrowse Companion (Extension)');
    expect(opened.url).toBe('https://example.com');
    expect(opened.title).toBe('Example Companion Page');
    expect(opened.isLoginSuspected).toBe(false);

    const readText = await runner.readPage(config, { mode: 'text' });
    expect(readText.content).toBe('Hello from Companion Extension Tab');

    const readShot = await runner.readPage(config, { mode: 'screenshot', quality: 70 });
    expect(readShot.imageMimeType).toBe('image/jpeg');
    expect(Buffer.from(readShot.imageBase64 ?? '', 'base64').toString('utf-8')).toBe('fake-jpeg-bytes');

    const listed = await sessions.listPages(config);
    expect(listed.mode).toBe('extension');
    expect(listed.pages).toHaveLength(1);

    await sessions.closeSession();
    socket.destroy();
  });

  it('validates extension domain protection helpers and self-healing diagnostic wiring', () => {
    const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
    const bgSrc = fs.readFileSync(path.join(pkgRoot, 'extension', 'background.js'), 'utf-8');

    // Extract pure domain protection helpers from extension/background.js and verify behavior
    const helperMatch = bgSrc.match(
      /function isAttachableUrl[\s\S]*?function isUrlProtected[\s\S]*?\n\}/
    );
    expect(helperMatch).not.toBeNull();
    const helpers = new Function(
      `${helperMatch![0]}; return { normalizeDomainPattern, normalizeDomainList, extractHostname, isUrlProtected };`
    )() as {
      normalizeDomainPattern: (raw: string) => string;
      normalizeDomainList: (list: string[]) => string[];
      extractHostname: (url: string) => string;
      isUrlProtected: (url: string, blocked: string[]) => string | null;
    };

    expect(helpers.normalizeDomainPattern('https://example.com/docs')).toBe('example.com');
    expect(helpers.normalizeDomainPattern('*.example.com')).toBe('example.com');
    expect(helpers.normalizeDomainPattern('localhost:3000')).toBe('localhost');
    expect(helpers.normalizeDomainPattern('not a domain!!')).toBe('');
    expect(
      helpers.normalizeDomainList(['example.com', 'https://example.com/new', 'invalid'])
    ).toEqual(['example.com']);

    const rules = ['example.com'];
    expect(helpers.isUrlProtected('https://example.com', rules)).toBe('example.com');
    expect(helpers.isUrlProtected('https://example.com/docs', rules)).toBe('example.com');
    expect(helpers.isUrlProtected('https://evil.example', rules)).toBeNull();
    expect(helpers.isUrlProtected('about:blank', rules)).toBeNull();

    // Verify 4-point enforcement and self-healing diagnostic handlers exist
    expect(bgSrc).toContain('diagnoseBridgeHealth');
    expect(bgSrc).toContain("'token_mismatch'");
    expect(bgSrc).toContain("'wrong_port_found_default'");
    expect(bgSrc).toContain("'port_conflict'");
    expect(bgSrc).toContain("action === 'clearTokenAndReconnect'");
    expect(bgSrc).toContain("action === 'switchToDefaultPortAndReconnect'");
    expect(bgSrc).toContain("action === 'addBlockedDomain'");
    expect(bgSrc).toContain("action === 'toggleCurrentDomainProtection'");
    expect(bgSrc).toContain('protectedDomainCount: settings.blockedDomains.length');
  });

  it('keeps Chrome and Edge connected concurrently, merges listTabs, and routes tab commands to the owning browser', async () => {
    const home = createTempHome();
    const bridge = new ExtensionBridgeServer({
      port: 0,
      homeDir: home,
      metricsPath: path.join(home, 'metrics', 'events.jsonl'),
      version: '1.3.1',
    });
    activeBridges.push(bridge);

    const createMockBrowserSocket = (
      name: string,
      tabs: Array<{ tabId: number; title: string; url: string; attached?: boolean }>
    ) => {
      const ee = new EventEmitter();
      let destroyed = false;
      const receivedCommands: Array<{ method: string; params: Record<string, unknown> }> = [];

      const fakeSocket = Object.assign(ee, {
        get destroyed() {
          return destroyed;
        },
        write(chunk: Buffer) {
          if (destroyed) return false;
          const { frames } = parseWsFrames(chunk);
          for (const frame of frames) {
            if (frame.opcode !== 0x1) continue;
            const msg = JSON.parse(frame.payload.toString('utf-8')) as Record<string, unknown>;
            if (msg.type === 'request') {
              const id = String(msg.id);
              const method = String(msg.method);
              const params = (msg.params ?? {}) as Record<string, unknown>;
              receivedCommands.push({ method, params });
              let ok = true;
              let result: unknown = {};
              let error = '';
              if (method === 'listTabs') {
                result = {
                  allowAiControl: true,
                  managedTabs: tabs.filter((t) => t.attached),
                  availableTabs: tabs.map((t) => ({ ...t, active: false, attached: Boolean(t.attached) })),
                  protectedDomainCount: 0,
                };
              } else if (method === 'attachTab') {
                const found = tabs.find((t) => t.tabId === Number(params.tabId));
                if (!found) {
                  ok = false;
                  error = `No tab with id: ${params.tabId}`;
                } else {
                  found.attached = true;
                  result = { tabId: found.tabId, title: found.title, url: found.url, browser: name };
                }
              } else if (method === 'cdpCommand') {
                const found = tabs.find((t) => t.tabId === Number(params.tabId));
                if (!found) {
                  ok = false;
                  error = `No tab with id: ${params.tabId}`;
                } else {
                  result = { browser: name, tabId: found.tabId };
                }
              }
              queueMicrotask(() => {
                if (destroyed) return;
                ee.emit(
                  'data',
                  encodeMaskedClientFrame(
                    0x1,
                    Buffer.from(JSON.stringify({ type: 'response', id, ok, result, error }), 'utf-8')
                  )
                );
              });
            }
          }
          return true;
        },
        end() {
          destroyed = true;
          ee.emit('close');
        },
        destroy() {
          destroyed = true;
          ee.emit('close');
        },
      }) as unknown as net.Socket;

      const sendFromBrowser = (payload: Record<string, unknown>) => {
        ee.emit('data', encodeMaskedClientFrame(0x1, Buffer.from(JSON.stringify(payload), 'utf-8')));
      };

      return { socket: fakeSocket, sendFromBrowser, receivedCommands };
    };

    const edge = createMockBrowserSocket('edge', [
      { tabId: 101, title: 'Edge Tab 1', url: 'https://edge.example/1' },
      { tabId: 102, title: 'Edge Tab 2', url: 'https://edge.example/2' },
    ]);
    const chrome = createMockBrowserSocket('chrome', [
      { tabId: 201, title: 'Chrome Target Tab', url: 'https://chrome.example/target', attached: true },
      { tabId: 305, title: 'Chrome Unlisted Tab', url: 'https://chrome.example/305' },
    ]);

    // Connect both browsers concurrently — neither should kick out the other
    bridge.attachClientSocket(edge.socket, { origin: 'chrome-extension://sharedextensionid' });
    bridge.attachClientSocket(chrome.socket, { origin: 'chrome-extension://sharedextensionid' });

    edge.sendFromBrowser({
      type: 'hello',
      extensionVersion: '1.3.0',
      allowAiControl: true,
      managedTabs: [],
    });
    chrome.sendFromBrowser({
      type: 'hello',
      extensionVersion: '1.3.0',
      allowAiControl: true,
      managedTabs: [{ tabId: 201, title: 'Chrome Target Tab', url: 'https://chrome.example/target' }],
    });

    const status = bridge.getStatus();
    expect(status.connected).toBe(true);
    expect(status.connectedClients).toBe(2);
    expect(status.managedTabs.map((t) => t.tabId)).toEqual([201]);

    // Even BEFORE listTabs runs, attaching an unknown tabId falls back across browsers to find the owner
    const fallbackAttached = await bridge.sendCommand<{ browser: string; tabId: number }>('attachTab', {
      tabId: 102,
    });
    expect(fallbackAttached).toMatchObject({ browser: 'edge', tabId: 102 });

    // listTabs merges tabs from BOTH Edge and Chrome
    const listed = await bridge.sendCommand<{
      availableTabs: Array<{ tabId: number; title: string }>;
      managedTabs: Array<{ tabId: number }>;
    }>('listTabs');
    expect(listed.availableTabs.map((t) => t.tabId).sort((a, b) => a - b)).toEqual([101, 102, 201, 305]);
    expect(listed.managedTabs.map((t) => t.tabId).sort((a, b) => a - b)).toEqual([102, 201]);

    // Tab 201 routes directly to Chrome
    const attachedChrome = await bridge.sendCommand<{ browser: string; tabId: number }>('attachTab', {
      tabId: 201,
    });
    expect(attachedChrome).toMatchObject({ browser: 'chrome', tabId: 201 });

    // Disconnecting Edge leaves Chrome connected and functional
    edge.socket.destroy();
    expect(bridge.getStatus().connected).toBe(true);
    expect(bridge.getStatus().connectedClients).toBe(1);
    const cdpAfterEdgeClosed = await bridge.sendCommand<{ browser: string; tabId: number }>('cdpCommand', {
      tabId: 201,
      method: 'Runtime.evaluate',
    });
    expect(cdpAfterEdgeClosed).toEqual({ browser: 'chrome', tabId: 201 });
  });

  it('omits availableTabs and managedTabs when extension listTabs response does not include arrays', async () => {
    const home = createTempHome();
    const bridge = new ExtensionBridgeServer({
      port: 0,
      homeDir: home,
      metricsPath: path.join(home, 'metrics', 'events.jsonl'),
      version: '1.3.1',
    });
    activeBridges.push(bridge);

    const ee = new EventEmitter();
    let destroyed = false;
    const legacySocket = Object.assign(ee, {
      get destroyed() {
        return destroyed;
      },
      write(chunk: Buffer) {
        if (destroyed) return false;
        const { frames } = parseWsFrames(chunk);
        for (const frame of frames) {
          if (frame.opcode !== 0x1) continue;
          const msg = JSON.parse(frame.payload.toString('utf-8')) as Record<string, unknown>;
          if (msg.type === 'request' && msg.method === 'listTabs') {
            const id = String(msg.id);
            queueMicrotask(() => {
              if (destroyed) return;
              ee.emit(
                'data',
                encodeMaskedClientFrame(
                  0x1,
                  Buffer.from(JSON.stringify({ type: 'response', id, ok: true, result: {} }), 'utf-8')
                )
              );
            });
          }
        }
        return true;
      },
      end() {
        destroyed = true;
        ee.emit('close');
      },
      destroy() {
        destroyed = true;
        ee.emit('close');
      },
    }) as unknown as net.Socket;

    bridge.attachClientSocket(legacySocket, { origin: 'chrome-extension://legacyclient' });
    const listed = await bridge.sendCommand<{
      availableTabs?: unknown[];
      managedTabs?: unknown[];
    }>('listTabs');
    expect(listed.availableTabs).toBeUndefined();
    expect(listed.managedTabs).toBeUndefined();
  });
});
