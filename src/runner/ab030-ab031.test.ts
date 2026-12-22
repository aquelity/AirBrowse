import { describe, expect, it, vi } from 'vitest';
import { formatCandidateLine } from '../distiller/index.js';
import { SmartBrowseRunner } from './index.js';
import type { ResolvedConfig } from '../config/index.js';

function createMockConfig(): ResolvedConfig {
  return {
    homeDir: '/tmp/airbrowse-test',
    configPath: '/tmp/airbrowse-test/config.json',
    metricsPath: '/tmp/airbrowse-test/metrics.jsonl',
    revision: 1,
    decisionEnabled: false,
    provider: 'google',
    model: 'gemini-decision-1',
    baseUrl: '',
    keys: {},
    browser: {
      mode: 'managed',
      headless: true,
      extensionBridgePort: 19315,
      cdpUrl: '',
    },
    network: { proxyUrl: '' },
    ui: {
      lang: 'zh-CN',
      theme: 'auto',
      statsEnabled: false,
      recordDomain: false,
      hideDesktopFab: false,
      dismissedConsoleNotice: false,
      dismissedSettingsNotice: false,
    },
    tuning: {
      maxCandidates: 40,
      maxDistillTokens: 2000,
      maxStepsPerRun: 10,
      maxDecisionCallsPerRun: 4,
      stepTimeoutMs: 5000,
      overallTimeoutMs: 20000,
    },
  } as unknown as ResolvedConfig;
}

describe('AB-030 & AB-031 (Shadow DOM / iframe flags, dialogs & new-tab follow)', () => {
  it('formats shadow and iframe flags in distilled candidate lines (AB-030)', () => {
    const shadowLine = formatCandidateLine({
      id: 'e1',
      role: 'button',
      name: 'Submit Order',
      contextAnchor: 'Checkout',
      disabled: false,
      frameIndex: 0,
      inShadow: true,
    });
    expect(shadowLine).toContain('shadow');
    expect(shadowLine).toContain('in:Checkout');

    const iframeLine = formatCandidateLine({
      id: 'e2',
      role: 'textbox',
      name: 'Email',
      contextAnchor: '',
      disabled: false,
      frameIndex: 0,
      inIframe: true,
    });
    expect(iframeLine).toContain('iframe');
  });

  it('arms dialog policy, surfaces dialog receipt, and follows newly opened tab in executeSingleStep (AB-031)', async () => {
    const setDialogPolicy = vi.fn(async () => {});
    const collectDialogs = vi.fn(async () => [
      { type: 'confirm', message: 'Confirm delete?', action: 'accepted' as const },
    ]);

    const childPage = {
      url: () => 'http://localhost:3000/opened-detail',
      title: async () => 'Opened Detail',
      isClosed: () => false,
      waitForLoadState: async () => {},
      evaluate: async () => [],
    };
    const childState = {
      pageId: 'page_2',
      page: childPage,
      observationVersion: 1,
      savedTokens: 0,
      isExtensionPage: false,
      nextDiagSeq: 0,
    };

    const openerPage = {
      url: () => 'http://localhost:3000/list',
      title: async () => 'List Page',
      isClosed: () => false,
      waitForTimeout: async () => {},
      waitForLoadState: async () => {},
      locator: () => ({
        first: () => ({
          count: async () => 1,
          isVisible: async () => true,
          isDisabled: async () => false,
          scrollIntoViewIfNeeded: async () => {},
          evaluate: async () => ({ tagName: 'button', text: 'Open Detail' }),
          click: async () => {},
        }),
      }),
      evaluate: async () => [],
    };
    const openerState = {
      pageId: 'page_1',
      page: openerPage,
      observationVersion: 1,
      savedTokens: 0,
      isExtensionPage: false,
      nextDiagSeq: 0,
    };

    const consumeOpenedTab = vi.fn(async () => childState);
    const sessions = {
      resolvePageId: async (_cfg: ResolvedConfig, id?: string) => id,
      runExclusive: async (_id: string | undefined, fn: (p: unknown, s: unknown) => Promise<unknown>) =>
        fn(openerPage, openerState),
      setDialogPolicy,
      collectDialogs,
      consumeOpenedTab,
      collectDiagnostics: () => undefined,
      collectDownloads: async () => undefined,
      recordTabSavedTokens: async () => {},
    };

    const runner = new SmartBrowseRunner(sessions as never);
    const { result } = await runner.executeSingleStep(createMockConfig(), 'page_1', {
      action: 'click',
      selector: '#open-detail',
      onDialog: 'accept',
      followNewTab: true,
    });

    expect(result.status).toBe('completed');
    expect(setDialogPolicy).toHaveBeenNthCalledWith(1, openerState, {
      action: 'accept',
      promptText: undefined,
    });
    expect(setDialogPolicy).toHaveBeenNthCalledWith(2, openerState, undefined);
    expect(result.dialogs).toEqual([
      { type: 'confirm', message: 'Confirm delete?', action: 'accepted' },
    ]);
    expect(result.openedTab).toEqual({
      pageId: 'page_2',
      url: 'http://localhost:3000/opened-detail',
      title: 'Opened Detail',
    });
  });
});
