import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BrowserContext, Page } from 'playwright-core';
import { loadConfig } from '../config/index.js';
import { BrowserSessionManager } from '../browser/manager.js';
import { readTelemetryEvents } from '../telemetry/store.js';

vi.mock('../distiller/index.js', () => ({
  distillPage: vi.fn(async () => ({
    url: 'https://example.test/checkout',
    title: 'Checkout',
    scope: 'page',
    rawSnapshotBytes: 18000,
    estimatedTokens: 620,
    stateText: 'PAGE: Checkout\n[e1] button "Continue to Shipping"\n[e2] button "Continue to Billing"',
    truncated: false,
    totalCollected: 2,
    modalCandidateCount: 0,
    pageBodyCandidateCount: 2,
    candidates: [
      {
        id: 'e1',
        frameIndex: 0,
        role: 'button',
        tagName: 'button',
        name: 'Continue to Shipping',
        contextAnchor: 'Checkout',
        disabled: false,
        inViewport: true,
        fingerprint: { tagName: 'button', role: 'button', name: 'Continue to Shipping' },
      },
      {
        id: 'e2',
        frameIndex: 0,
        role: 'button',
        tagName: 'button',
        name: 'Continue to Billing',
        contextAnchor: 'Checkout',
        disabled: false,
        inViewport: true,
        fingerprint: { tagName: 'button', role: 'button', name: 'Continue to Billing' },
      },
    ],
  })),
}));

import { SmartBrowseRunner } from './index.js';

const tempDirs: string[] = [];

function createTempHome(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'airbrowse-runner-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('runner 2-layer Zero-Key graceful degradation', () => {
  it('skips Decision AI provider on ambiguous elements and returns distilled alternatives', async () => {
    const home = createTempHome();
    const config = loadConfig({
      env: { AIRBROWSE_HOME: home, AIRBROWSE_DECISION_ENABLED: 'false' },
    });

    const providerFactory = vi.fn();

    const fakePage = {
      url: () => 'https://example.test/checkout',
      title: async () => 'Checkout',
    } as unknown as Page;

    const fakeSessions = {
      runExclusive: async <T>(
        _pageId: string | undefined,
        fn: (page: Page, state: { pageId: string; observationVersion: number; nextDiagSeq: number }) => Promise<T>
      ) => fn(fakePage, { pageId: 'p1', observationVersion: 1, nextDiagSeq: 0 }),
      collectDiagnostics: () => undefined,
      collectDownloads: async () => undefined,
    } as unknown as BrowserSessionManager;

    const runner = new SmartBrowseRunner(fakeSessions, providerFactory);
    const { result } = await runner.executeSingleStep(config, 'p1', {
      action: 'click',
      intent: 'Continue',
    });

    expect(providerFactory).not.toHaveBeenCalled();
    expect(result.status).toBe('ambiguous');
    expect(result.decisionCalls).toBe(0);
    expect(result.distilledTokens).toBe(620);
    expect(result.alternatives).toHaveLength(2);
    expect(result.reason).toContain('Layer-3 Decision AI is disabled');

    const events = readTelemetryEvents(config.metricsPath);
    expect(events).toHaveLength(1);
    expect(events[0].decisionCalls).toBe(0);
    expect(events[0].distilledTokens).toBe(620);
  });

  it('captures sanitized failed requests, console errors, and download receipts (AB-01 & AB-03)', async () => {
    const home = createTempHome();
    const config = loadConfig({
      env: { AIRBROWSE_HOME: home, AIRBROWSE_DECISION_ENABLED: 'false' },
    });

    class MockPage extends EventEmitter {
      isClosed() { return false; }
      url() { return 'https://example.test/orders?tab=all'; }
      async title() { return 'Orders Admin'; }
      mainFrame() { return {}; }
      async goto() { return; }
      async waitForLoadState() { return; }
      async evaluate() { return []; }
      locator() {
        return {
          first: () => ({
            count: async () => 1,
            isVisible: async () => true,
            isDisabled: async () => false,
            click: async () => {
              this.emit('console', { type: () => 'log', text: () => 'ignored info' });
              this.emit('console', { type: () => 'error', text: () => 'TypeError: null ref' });
              this.emit('response', {
                status: () => 200,
                url: () => 'https://example.test/api/ok',
                request: () => ({ method: () => 'GET' }),
              });
              this.emit('response', {
                status: () => 500,
                url: () => 'https://example.test/api/export?page=2&sort=desc#frag',
                request: () => ({ method: () => 'POST' }),
              });
              this.emit('requestfailed', {
                method: () => 'GET',
                url: () => 'https://example.test/api/aborted',
                failure: () => ({ errorText: 'net::ERR_ABORTED' }),
              });
              this.emit('requestfailed', {
                method: () => 'GET',
                url: () => 'https://example.test/api/offline?ref=123',
                failure: () => ({ errorText: 'net::ERR_CONNECTION_REFUSED' }),
              });
              for (const content of ['first', 'second']) {
                this.emit('download', {
                  suggestedFilename: () => 'orders-export.csv',
                  saveAs: (destination: string) => fs.promises.writeFile(destination, content),
                });
              }
            },
          }),
        };
      }
    }

    const manager = new BrowserSessionManager();
    const mockPage = new MockPage();
    vi.spyOn(manager, 'ensureSession').mockResolvedValue({
      newPage: async () => mockPage as unknown as Page,
    } as BrowserContext);
    const { pageId } = await manager.openPage(config, { url: mockPage.url(), newTab: true });
    mockPage.emit('pageerror', new Error('Boot warning before click'));

    const runner = new SmartBrowseRunner(manager);
    const { result } = await runner.executeSingleStep(config, pageId, {
      action: 'click',
      selector: '#export-btn',
    });

    expect(result.status).toBe('completed');
    expect(result.diagnostics?.consoleErrors).toEqual(['TypeError: null ref']);
    expect(result.diagnostics?.failedRequests).toEqual([
      'POST https://example.test/api/export -> 500',
      'GET https://example.test/api/offline (net::ERR_CONNECTION_REFUSED)',
    ]);
    expect(JSON.stringify(result.diagnostics)).not.toContain('sort=desc');
    expect(JSON.stringify(result.diagnostics)).not.toContain('ERR_ABORTED');
    const firstPath = path.join(home, 'downloads', 'orders-export.csv');
    const secondPath = path.join(home, 'downloads', 'orders-export-2.csv');
    expect(result.downloads).toEqual([
      { status: 'completed', filename: 'orders-export.csv', savedPath: firstPath, bytes: 5 },
      { status: 'completed', filename: 'orders-export.csv', savedPath: secondPath, bytes: 6 },
    ]);
    expect(fs.readFileSync(firstPath, 'utf8')).toBe('first');
    expect(fs.readFileSync(secondPath, 'utf8')).toBe('second');

    let finishDownload!: () => void;
    const downloadReady = new Promise<void>((resolve) => { finishDownload = resolve; });
    const state = manager.getPageState(pageId);
    const sinceSeq = state.nextDiagSeq;
    mockPage.emit('download', {
      suggestedFilename: () => 'large.csv',
      saveAs: async (destination: string) => {
        await downloadReady;
        await fs.promises.writeFile(destination, 'done');
      },
    });
    expect(await manager.collectDownloads(state, { sinceSeq, waitMs: 0 })).toEqual([
      { status: 'pending', filename: 'large.csv' },
    ]);
    finishDownload();
    expect(await manager.collectDownloads(state, { sinceSeq })).toEqual([
      { status: 'completed', filename: 'large.csv', savedPath: path.join(home, 'downloads', 'large.csv'), bytes: 4 },
    ]);

    const diagRead = await runner.readPage(config, {
      pageId,
      mode: 'diagnostic',
    });
    expect(diagRead.content).toContain('=== FAILED NETWORK REQUESTS ===');
    expect(diagRead.content).toContain('POST https://example.test/api/export -> 500');
    expect(diagRead.content).toContain('=== CONSOLE ERRORS ===');
    expect(diagRead.content).toContain('Uncaught: Boot warning before click');
    expect(diagRead.content).toContain('=== RECENT DOWNLOADS ===');
    expect(diagRead.content).toContain('orders-export.csv');
  });
});
