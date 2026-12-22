import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { getMessages, resolveLang } from '../i18n/index.js';
import {
  aggregateStats,
  buildDailySeries,
  buildRecentDistillSeries,
  buildRecentTraces,
  renderStatsTerminal,
} from './stats.js';
import {
  appendTelemetryEvent,
  estimateDecisionCostUsd,
  extractSafeDomain,
  readTelemetryEvents,
  resetTelemetryEvents,
} from './store.js';

const tempDirs: string[] = [];

function createTempHome(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'smartbrowse-tel-'));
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

describe('telemetry and i18n modules', () => {
  it('persists JSONL, aggregates metrics, and renders bilingual terminal output', () => {
    const home = createTempHome();
    const metricsPath = path.join(home, 'metrics', 'events.jsonl');
    const now = new Date('2026-12-08T12:00:00Z');

    expect(extractSafeDomain('http://localhost:3000/orders?x=1', true)).toBe('localhost');
    expect(extractSafeDomain('http://localhost:3000/orders', false)).toBeUndefined();

    appendTelemetryEvent(metricsPath, {
      ts: now.toISOString(),
      tool: 'browser_run_steps',
      domain: 'localhost',
      status: 'completed',
      stepsExecuted: 5,
      savedMainModelTurns: 4,
      deterministicSteps: 2,
      rawSnapshotBytes: 30000,
      returnedBytes: 600,
      provider: 'google',
      model: 'gemini-decision-1',
      decisionCalls: 3,
      decisionInputTokens: 6300,
      estimatedCostUsd: estimateDecisionCostUsd('google', 6300),
      latencyMs: 1200,
    });

    const events = readTelemetryEvents(metricsPath);
    expect(events).toHaveLength(1);

    const summary = aggregateStats(events, 'today', now);
    expect(summary.savedMainModelTurns).toBe(4);
    expect(summary.payloadReductionPct).toBe(98);
    expect(summary.avgDistillTokens).toBe(2100);
    expect(summary.distillHealthy).toBe(true);
    expect(summary.googleTodayRequests).toBe(3);
    expect(summary.statusBuckets).toEqual({
      completed: 1,
      earlyStop: 0,
      verificationFailed: 0,
      otherError: 0,
    });

    expect(resolveLang('auto', { LANG: 'zh_CN.UTF-8' })).toBe('zh-CN');
    expect(resolveLang('auto', { LANG: 'en_US.UTF-8' })).toBe('en');
    expect(getMessages('zh-CN').doctor.title).toContain('体检');
    expect(renderStatsTerminal(summary, 'zh-CN')).toContain('AirBrowse 收益统计面板');
    expect(renderStatsTerminal(summary, 'en')).toContain('AirBrowse Savings Report');

    resetTelemetryEvents(metricsPath);
    expect(readTelemetryEvents(metricsPath)).toHaveLength(0);
  });

  it('builds 15d/30d daily series, recent distill distribution, and status buckets', () => {
    const home = createTempHome();
    const metricsPath = path.join(home, 'metrics', 'events.jsonl');
    const now = new Date('2026-12-08T12:00:00Z');
    const tenDaysAgo = new Date('2026-11-28T12:00:00Z');
    const twentyDaysAgo = new Date('2026-11-18T12:00:00Z');

    appendTelemetryEvent(metricsPath, {
      ts: twentyDaysAgo.toISOString(),
      tool: 'browser_run_steps',
      domain: 'old.example.com',
      status: 'verification_failed',
      stepsExecuted: 2,
      savedMainModelTurns: 1,
      deterministicSteps: 1,
      rawSnapshotBytes: 10000,
      returnedBytes: 1000,
      provider: 'google',
      model: 'gemini-decision-1',
      decisionCalls: 1,
      decisionInputTokens: 1500,
      estimatedCostUsd: 0.0001,
      latencyMs: 500,
    });

    appendTelemetryEvent(metricsPath, {
      ts: tenDaysAgo.toISOString(),
      tool: 'browser_act',
      domain: 'mid.example.com',
      status: 'no_match',
      stepsExecuted: 1,
      savedMainModelTurns: 0,
      deterministicSteps: 0,
      rawSnapshotBytes: 20000,
      returnedBytes: 1000,
      provider: 'google',
      model: 'gemini-decision-1',
      decisionCalls: 2,
      decisionInputTokens: 4000,
      estimatedCostUsd: 0.0002,
      latencyMs: 800,
    });

    appendTelemetryEvent(metricsPath, {
      ts: now.toISOString(),
      tool: 'browser_run_steps',
      domain: 'app.example.com',
      status: 'completed',
      stepsExecuted: 4,
      savedMainModelTurns: 3,
      deterministicSteps: 3,
      rawSnapshotBytes: 40000,
      returnedBytes: 2000,
      provider: 'system-one',
      model: 'jev-1',
      decisionCalls: 1,
      decisionInputTokens: 1800,
      estimatedCostUsd: 0.0001,
      latencyMs: 600,
    });

    const events = readTelemetryEvents(metricsPath);

    const summary15d = aggregateStats(events, '15d', now);
    expect(summary15d.totalCalls).toBe(2);
    expect(summary15d.multiStepCalls).toBe(1);
    expect(summary15d.multiStepAiCalls).toBe(1);
    expect(summary15d.multiStepDeterministicCalls).toBe(0);
    expect(summary15d.multiStepDecisionInputTokens).toBe(1800);
    expect(summary15d.baselineTurns).toBe(4);
    expect(summary15d.turnsReductionPct).toBe(75);
    expect(summary15d.statusBuckets).toEqual({
      completed: 1,
      earlyStop: 1,
      verificationFailed: 0,
      otherError: 0,
    });

    const summary30d = aggregateStats(events, '30d', now);
    expect(summary30d.totalCalls).toBe(3);
    expect(summary30d.multiStepCalls).toBe(2);
    expect(summary30d.multiStepAiCalls).toBe(2);
    expect(summary30d.multiStepDeterministicCalls).toBe(0);
    expect(summary30d.multiStepDecisionInputTokens).toBe(3300);
    expect(summary30d.baselineTurns).toBe(6);
    expect(summary30d.turnsReductionPct).toBe(66.7);
    expect(summary30d.statusBuckets).toEqual({
      completed: 1,
      earlyStop: 1,
      verificationFailed: 1,
      otherError: 0,
    });

    const series15 = buildDailySeries(events, 15, now);
    expect(series15).toHaveLength(15);
    expect(series15[14].calls).toBe(1);
    expect(series15[14].reductionPct).toBe(95);

    const series30 = buildDailySeries(events, 30, now);
    expect(series30).toHaveLength(30);

    const recent = buildRecentDistillSeries(events, '30d', 20, now);
    expect(recent).toHaveLength(3);
    expect(recent[0].tokensPerCall).toBe(1500);
    expect(recent[1].tokensPerCall).toBe(2000);
    expect(recent[2].tokensPerCall).toBe(1800);
  });

  it('auto-generates event IDs and supports append deduplication and replace merge with backup', async () => {
    const { exportTelemetryJsonl, importTelemetryEvents } = await import('./store.js');
    const home = createTempHome();
    const metricsPath = path.join(home, 'metrics', 'events.jsonl');

    appendTelemetryEvent(metricsPath, {
      ts: '2026-12-08T10:00:00.000Z',
      tool: 'browser_act',
      domain: 'producthunt.com',
      status: 'completed',
      stepsExecuted: 1,
      savedMainModelTurns: 0,
      deterministicSteps: 1,
      rawSnapshotBytes: 20000,
      returnedBytes: 500,
      provider: 'google',
      model: 'gemini-decision-1',
      decisionCalls: 0,
      decisionInputTokens: 0,
      estimatedCostUsd: 0,
      latencyMs: 300,
    });

    const initial = readTelemetryEvents(metricsPath);
    expect(initial).toHaveLength(1);
    expect(typeof initial[0].id).toBe('string');
    expect(initial[0].id!.length).toBeGreaterThan(8);

    const exported = exportTelemetryJsonl(metricsPath);
    const secondDeviceEvent = JSON.stringify({
      ts: '2026-12-08T09:00:00.000Z',
      tool: 'browser_read',
      domain: 'github.com',
      status: 'completed',
      stepsExecuted: 1,
      savedMainModelTurns: 0,
      deterministicSteps: 1,
      rawSnapshotBytes: 15000,
      returnedBytes: 400,
      provider: 'none',
      model: 'none',
      decisionCalls: 0,
      decisionInputTokens: 0,
      estimatedCostUsd: 0,
      latencyMs: 120,
    });

    const appendRes = importTelemetryEvents(
      metricsPath,
      `${exported}${secondDeviceEvent}\nnot-valid-json\n`,
      'append'
    );
    expect(appendRes.mode).toBe('append');
    expect(appendRes.importedCount).toBe(1);
    expect(appendRes.skippedDuplicateCount).toBe(1);
    expect(appendRes.invalidLineCount).toBe(1);
    expect(appendRes.totalCount).toBe(2);

    const merged = readTelemetryEvents(metricsPath);
    expect(merged[0].domain).toBe('github.com');
    expect(merged[1].domain).toBe('producthunt.com');

    const replaceRes = importTelemetryEvents(metricsPath, `${secondDeviceEvent}\n`, 'replace');
    expect(replaceRes.mode).toBe('replace');
    expect(replaceRes.importedCount).toBe(1);
    expect(replaceRes.backupPath).toBe(`${metricsPath}.bak`);
    expect(fs.existsSync(`${metricsPath}.bak`)).toBe(true);
    expect(readTelemetryEvents(metricsPath)).toHaveLength(1);

    expect(() => importTelemetryEvents(metricsPath, 'invalid-only\n', 'replace')).toThrow();
    expect(readTelemetryEvents(metricsPath)).toHaveLength(1);
  });

  it('aggregates 2-layer Zero-Key metrics: totalDistilledTokens, avgReturnedTokens, multiStepAgentHandoffCalls', () => {
    const now = new Date('2026-12-11T08:00:00Z');
    const summary = aggregateStats(
      [
        {
          ts: now.toISOString(),
          tool: 'browser_run_steps',
          domain: 'app.local',
          status: 'completed',
          stepsExecuted: 4,
          savedMainModelTurns: 3,
          deterministicSteps: 4,
          rawSnapshotBytes: 40000,
          returnedBytes: 800,
          distilledTokens: 1200,
          provider: 'none',
          model: 'none',
          decisionCalls: 0,
          decisionInputTokens: 0,
          estimatedCostUsd: 0,
          latencyMs: 420,
        },
        {
          ts: now.toISOString(),
          tool: 'browser_run_steps',
          domain: 'app.local',
          status: 'ambiguous',
          stepsExecuted: 2,
          savedMainModelTurns: 1,
          deterministicSteps: 1,
          rawSnapshotBytes: 24000,
          returnedBytes: 1200,
          distilledTokens: 900,
          provider: 'none',
          model: 'none',
          decisionCalls: 0,
          decisionInputTokens: 0,
          estimatedCostUsd: 0,
          latencyMs: 310,
        },
      ],
      'all',
      now
    );

    expect(summary.totalDistilledTokens).toBe(2100);
    expect(summary.avgReturnedTokens).toBe(250);
    expect(summary.multiStepAgentHandoffCalls).toBe(1);
    expect(summary.totalDecisionCalls).toBe(0);
  });

  it('keeps totalDistilledTokens monotonically bounded between returned and raw tokens even for legacy 0-AI events', () => {
    const now = new Date('2026-12-13T08:00:00Z');
    const summary = aggregateStats(
      [
        {
          ts: now.toISOString(),
          tool: 'browser_read',
          status: 'completed',
          stepsExecuted: 1,
          savedMainModelTurns: 0,
          deterministicSteps: 1,
          rawSnapshotBytes: 120000,
          returnedBytes: 4000,
          provider: 'none',
          model: 'none',
          decisionCalls: 0,
          decisionInputTokens: 0,
          estimatedCostUsd: 0,
          latencyMs: 90,
        },
        {
          ts: now.toISOString(),
          tool: 'browser_act',
          status: 'completed',
          stepsExecuted: 1,
          savedMainModelTurns: 0,
          deterministicSteps: 0,
          rawSnapshotBytes: 80000,
          returnedBytes: 800,
          provider: 'google',
          model: 'gemini-decision-1',
          decisionCalls: 1,
          decisionInputTokens: 600,
          estimatedCostUsd: 0.0001,
          latencyMs: 320,
        },
      ],
      'all',
      now
    );

    const returnedTokens = Math.round(summary.totalReturnedBytes / 4);
    const rawTokens = Math.round(summary.totalRawSnapshotBytes / 4);
    expect(summary.totalDistilledTokens).toBeGreaterThanOrEqual(returnedTokens);
    expect(summary.totalDistilledTokens).toBeLessThanOrEqual(rawTokens);
    expect(summary.totalDistilledTokens).toBe(1600);
  });

  it('builds sanitized recent traces newest-first and formats deterministic provider labels', () => {
    const now = new Date('2026-12-12T10:00:00Z');
    const events = [
      {
        ts: '2026-12-12T08:00:00Z',
        tool: 'browser_read' as const,
        status: 'completed',
        stepsExecuted: 1,
        savedMainModelTurns: 0,
        deterministicSteps: 1,
        rawSnapshotBytes: 20000,
        returnedBytes: 1000,
        provider: 'none' as const,
        model: 'deterministic',
        decisionCalls: 0,
        decisionInputTokens: 0,
        estimatedCostUsd: 0,
        latencyMs: 120,
      },
      {
        ts: '2026-12-12T09:30:00Z',
        tool: 'browser_act' as const,
        domain: 'admin.example.com',
        status: 'ambiguous',
        stepsExecuted: 1,
        savedMainModelTurns: 0,
        deterministicSteps: 0,
        rawSnapshotBytes: 10000,
        returnedBytes: 500,
        provider: 'google' as const,
        model: 'gemini-decision-1',
        decisionCalls: 1,
        decisionInputTokens: 1800,
        estimatedCostUsd: 0.0001,
        latencyMs: 450,
      },
    ];

    const traces = buildRecentTraces(events, 'today', 10, now);
    expect(traces).toHaveLength(2);
    expect(traces[0].domain).toBe('admin.example.com');
    expect(traces[0].status).toBe('ambiguous');
    expect(traces[0].savedBytes).toBe(9500);
    expect(traces[0].reductionPct).toBe(95);
    expect(traces[0].rawSnapshotBytes).toBe(10000);
    expect(traces[0].returnedBytes).toBe(500);
    expect(traces[0].estimatedRawTokens).toBe(2500);
    expect(traces[0].estimatedActualTokens).toBe(125);
    expect(traces[0].estimatedSavedTokens).toBe(2375);
    expect(traces[0].savedMainModelTurns).toBe(0);
    expect(traces[1].domain).toBe('(local/hidden)');
    expect(traces[1].model).toBe('deterministic');

    const summary = aggregateStats(events, 'today', now);
    expect(summary.byProvider.some((row) => row.name === 'deterministic')).toBe(true);
    expect(renderStatsTerminal(summary, 'zh-CN')).toContain('确定性直通（零 AI）');
    expect(renderStatsTerminal(summary, 'en')).toContain('Deterministic (0-AI)');
  });
});
