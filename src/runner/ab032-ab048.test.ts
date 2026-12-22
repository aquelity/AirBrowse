import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ResolvedConfig } from '../config/index.js';
import {
  formatCompactTableMarkdown,
  TABLE_EXTRACT_SCRIPT,
  TABLE_NEXT_PAGE_SCRIPT,
} from '../distiller/table-reader.js';
import { runSystemDoctor } from '../ui/doctor.js';
import { SmartBrowseRunner } from './index.js';

describe('AB-032 browser_read structured table extraction & incremental pagination', () => {
  it('uses pure ES5 syntax in TABLE_EXTRACT_SCRIPT and TABLE_NEXT_PAGE_SCRIPT', () => {
    expect(() => new Function(TABLE_EXTRACT_SCRIPT)).not.toThrow();
    expect(() => new Function(TABLE_NEXT_PAGE_SCRIPT)).not.toThrow();
    expect(TABLE_EXTRACT_SCRIPT).not.toContain('__name');
    expect(TABLE_EXTRACT_SCRIPT).not.toMatch(/\b(const|let)\b|=>/);
    expect(TABLE_NEXT_PAGE_SCRIPT).not.toContain('__name');
    expect(TABLE_NEXT_PAGE_SCRIPT).not.toMatch(/\b(const|let)\b|=>/);
  });

  it('formats compact Markdown table with pagination & incremental cursor hints', () => {
    const md = formatCompactTableMarkdown({
      tableIndex: 0,
      tableCount: 2,
      caption: 'Orders',
      headers: ['Order ID', 'Amount', 'Note'],
      rows: [
        ['ORD-101', '$49.00', 'VIP | Priority'],
        ['ORD-102', '$19.00', 'Standard'],
      ],
      totalRows: 120,
      rowOffset: 0,
      rowLimit: 2,
      hasMoreRows: true,
      nextRowOffset: 2,
      pagination: { hasNextPage: true, nextLabel: '下一页' },
      rawBytes: 42000,
    });
    expect(md).toContain('Table 1/2');
    expect(md).toContain('"Orders"');
    expect(md).toContain('rows 1-2 of 120');
    expect(md).toContain('nextRowOffset=2');
    expect(md).toContain('nextPageAvailable="下一页"');
    expect(md).toContain('| ORD-101 | $49.00 | VIP \\| Priority |');

    const empty = formatCompactTableMarkdown({
      tableIndex: 0,
      tableCount: 0,
      headers: [],
      rows: [],
      totalRows: 0,
      rowOffset: 0,
      rowLimit: 50,
      hasMoreRows: false,
      pagination: { hasNextPage: false },
      rawBytes: 1000,
    });
    expect(empty).toContain('No visible table');
  });

  it('routes readPage mode="table" with nextPage=true and returns compact table metadata', async () => {
    let evalCalls = 0;
    const fakePage = {
      url: () => '/admin/orders',
      title: async () => 'Order Console',
      waitForTimeout: async () => {},
      evaluate: async () => {
        evalCalls += 1;
        if (evalCalls === 1) {
          return { clicked: true, label: 'Next' };
        }
        return {
          tableIndex: 0,
          tableCount: 1,
          caption: 'Orders Page 2',
          headers: ['ID', 'Status'],
          rows: [['ORD-201', 'Paid']],
          totalRows: 1,
          rowOffset: 0,
          rowLimit: 20,
          hasMoreRows: false,
          pagination: { hasNextPage: false },
          scopeMatched: true,
          rawBytes: 18000,
        };
      },
    };
    const fakeState = {
      pageId: 'page_1',
      page: fakePage,
      observationVersion: 1,
      nextDiagSeq: 1,
      savedTokens: 0,
    };
    const fakeSessions = {
      resolvePageId: async () => 'page_1',
      runExclusive: async (_id: string | undefined, fn: (page: unknown, state: unknown) => Promise<unknown>) =>
        fn(fakePage, fakeState),
    };
    const fakeConfig = {
      provider: 'none',
      model: 'none',
      ui: { statsEnabled: false, recordDomain: false, lang: 'zh-CN' },
      metricsPath: '/tmp/unused.jsonl',
      tuning: { maxCandidates: 24, maxDistillTokens: 2500 },
    } as unknown as ResolvedConfig;

    const runner = new SmartBrowseRunner(fakeSessions as never);
    const res = await runner.readPage(fakeConfig, {
      pageId: 'page_1',
      mode: 'table',
      scope: '#orders-table',
      rowLimit: 20,
      nextPage: true,
    });
    expect(evalCalls).toBe(2);
    expect(res.table?.pagedToNext).toBe(true);
    expect(res.table?.headers).toEqual(['ID', 'Status']);
    expect(res.table?.rows).toEqual([['ORD-201', 'Paid']]);
    expect(res.content).toContain('| ORD-201 | Paid |');
    expect(res.metrics.decisionCalls).toBe(0);
  });
});

describe('AB-048 System Health Doctor (5-point parallel check)', () => {
  it('returns all 5 structured checks and handles zero-key vs missing-key Decision AI', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'airbrowse-doctor-'));
    try {
      const baseConfig = {
        homeDir: tmpDir,
        provider: 'google',
        model: 'gemini-2.5-flash',
        decisionEnabled: false,
        keys: {},
        browser: { channel: 'chrome', headless: false, extensionBridgePort: 19399 },
        ui: { lang: 'zh-CN', statsEnabled: false, recordDomain: false },
      } as unknown as ResolvedConfig;

      const reportZeroKey = await runSystemDoctor({
        config: baseConfig,
        consolePort: 19385,
        skipDecisionNetworkPing: true,
      });
      expect(reportZeroKey.checks.map((c) => c.id)).toEqual([
        'engine_service',
        'extension_bridge',
        'mcp_clients',
        'agent_rules',
        'decision_ai',
      ]);
      expect(reportZeroKey.checks.find((c) => c.id === 'decision_ai')?.status).toBe('pass');

      const reportMissingKey = await runSystemDoctor({
        config: { ...baseConfig, decisionEnabled: true },
        consolePort: 19385,
        skipDecisionNetworkPing: true,
      });
      const decCheck = reportMissingKey.checks.find((c) => c.id === 'decision_ai');
      expect(decCheck?.status).toBe('fail');
      expect(decCheck?.fixAction).toBe('open_settings');
      expect(reportMissingKey.overall).toBe('error');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
