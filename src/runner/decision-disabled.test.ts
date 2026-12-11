import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Page } from 'playwright-core';
import { loadConfig } from '../config/index.js';
import type { BrowserSessionManager } from '../browser/manager.js';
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
        fn: (page: Page, state: { pageId: string; observationVersion: number }) => Promise<T>
      ) => fn(fakePage, { pageId: 'p1', observationVersion: 1 }),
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
});
