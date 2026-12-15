import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Page } from 'playwright-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BrowserSessionManager } from '../browser/manager.js';
import { loadConfig } from '../config/index.js';
import { readTelemetryEvents } from '../telemetry/store.js';
import { SmartBrowseRunner } from './index.js';

const tempDirs: string[] = [];

function createTempHome(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'airbrowse-shot-'));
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

describe('AB-02 browser_read(mode="screenshot") on-demand cropped screenshots', () => {
  it('captures viewport and fullPage JPEG screenshots with quality clamping', async () => {
    const home = createTempHome();
    const config = loadConfig({
      env: { AIRBROWSE_HOME: home, AIRBROWSE_DECISION_ENABLED: 'false' },
    });

    const fakeJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x01, 0x02, 0x03, 0xff, 0xd9]);
    const pageScreenshot = vi.fn(async () => fakeJpeg);

    const fakePage = {
      url: () => 'https://dashboard.example.test/metrics',
      title: async () => 'Metrics',
      evaluate: vi.fn(async () => 48_000),
      screenshot: pageScreenshot,
      locator: vi.fn(),
    } as unknown as Page;

    const fakeSessions = {
      runExclusive: async <T>(
        _pageId: string | undefined,
        fn: (page: Page, state: { pageId: string; observationVersion: number; nextDiagSeq: number }) => Promise<T>
      ) => fn(fakePage, { pageId: 'p1', observationVersion: 1, nextDiagSeq: 0 }),
    } as unknown as BrowserSessionManager;

    const runner = new SmartBrowseRunner(fakeSessions);

    // Clamp quality > 95 down to 95 and honor fullPage
    const fullRes = await runner.readPage(config, {
      pageId: 'p1',
      mode: 'screenshot',
      fullPage: true,
      quality: 120,
    });

    expect(pageScreenshot).toHaveBeenCalledWith({
      type: 'jpeg',
      quality: 95,
      fullPage: true,
      timeout: 10000,
    });
    expect(fullRes.imageMimeType).toBe('image/jpeg');
    expect(fullRes.imageBase64).toBe(fakeJpeg.toString('base64'));
    expect(fullRes.imageBytes).toBe(fakeJpeg.byteLength);
    expect(fullRes.content).toContain('quality=95');
    expect(fullRes.content).toContain('fullPage');
    expect(fullRes.scopeMatched).toBeUndefined();

    // Clamp quality < 30 up to 30
    await runner.readPage(config, {
      pageId: 'p1',
      mode: 'screenshot',
      quality: 10,
    });
    expect(pageScreenshot).toHaveBeenLastCalledWith({
      type: 'jpeg',
      quality: 30,
      fullPage: false,
      timeout: 10000,
    });

    const events = readTelemetryEvents(config.metricsPath);
    expect(events).toHaveLength(2);
    expect(events[0].tool).toBe('browser_read');
    expect(events[0].decisionCalls).toBe(0);
  });

  it('captures cropped element screenshot when CSS scope matches', async () => {
    const home = createTempHome();
    const config = loadConfig({
      env: { AIRBROWSE_HOME: home, AIRBROWSE_DECISION_ENABLED: 'false' },
    });

    const croppedJpeg = Buffer.from([0xff, 0xd8, 0xaa, 0xbb, 0xff, 0xd9]);
    const locScreenshot = vi.fn(async () => croppedJpeg);
    const pageScreenshot = vi.fn();

    const fakePage = {
      url: () => 'https://dashboard.example.test/chart',
      title: async () => 'Chart View',
      evaluate: vi.fn(async () => 60_000),
      screenshot: pageScreenshot,
      locator: vi.fn((sel: string) => ({
        first: () => ({
          isVisible: async () => sel === '.revenue-chart',
          screenshot: locScreenshot,
        }),
      })),
    } as unknown as Page;

    const fakeSessions = {
      runExclusive: async <T>(
        _pageId: string | undefined,
        fn: (page: Page, state: { pageId: string; observationVersion: number; nextDiagSeq: number }) => Promise<T>
      ) => fn(fakePage, { pageId: 'p2', observationVersion: 1, nextDiagSeq: 0 }),
    } as unknown as BrowserSessionManager;

    const runner = new SmartBrowseRunner(fakeSessions);
    const res = await runner.readPage(config, {
      pageId: 'p2',
      mode: 'screenshot',
      scope: '.revenue-chart',
    });

    expect(locScreenshot).toHaveBeenCalledWith({
      type: 'jpeg',
      quality: 75,
      timeout: 10000,
    });
    expect(pageScreenshot).not.toHaveBeenCalled();
    expect(res.scopeMatched).toBe(true);
    expect(res.scopeFallback).toBeUndefined();
    expect(res.imageBase64).toBe(croppedJpeg.toString('base64'));
  });

  it('falls back to viewport screenshot with scopeFallback="viewport" when scope does not match', async () => {
    const home = createTempHome();
    const config = loadConfig({
      env: { AIRBROWSE_HOME: home, AIRBROWSE_DECISION_ENABLED: 'false' },
    });

    const viewportJpeg = Buffer.from([0xff, 0xd8, 0x11, 0x22, 0xff, 0xd9]);
    const pageScreenshot = vi.fn(async () => viewportJpeg);

    const fakePage = {
      url: () => 'https://dashboard.example.test/empty',
      title: async () => 'Empty View',
      evaluate: vi
        .fn()
        .mockResolvedValueOnce(20_000) // domBytes
        .mockResolvedValueOnce(false), // text/container match not found
      screenshot: pageScreenshot,
      locator: vi.fn(() => ({
        first: () => ({
          isVisible: async () => false,
          screenshot: vi.fn(),
        }),
      })),
    } as unknown as Page;

    const fakeSessions = {
      runExclusive: async <T>(
        _pageId: string | undefined,
        fn: (page: Page, state: { pageId: string; observationVersion: number; nextDiagSeq: number }) => Promise<T>
      ) => fn(fakePage, { pageId: 'p3', observationVersion: 1, nextDiagSeq: 0 }),
    } as unknown as BrowserSessionManager;

    const runner = new SmartBrowseRunner(fakeSessions);
    const res = await runner.readPage(config, {
      pageId: 'p3',
      mode: 'screenshot',
      scope: 'NonExistentWidget',
    });

    expect(pageScreenshot).toHaveBeenCalledTimes(1);
    expect(res.scopeMatched).toBe(false);
    expect(res.scopeFallback).toBe('viewport');
    expect(res.imageBase64).toBe(viewportJpeg.toString('base64'));
  });
});
