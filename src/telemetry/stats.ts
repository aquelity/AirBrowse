import type { ResolvedLang } from '../config/index.js';
import { getMessages } from '../i18n/index.js';
import type {
  BreakdownRow,
  DailyTrendPoint,
  MetricWindow,
  RecentDistillPoint,
  RecentTraceItem,
  StatsSummary,
  StatusBuckets,
  TelemetryEvent,
} from './types.js';

const GOOGLE_FREE_DAILY_RPD = 10_000;
const DISTILL_HEALTHY_TARGET = 3_500;

function formatLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isSameLocalDay(isoTs: string, now: Date): boolean {
  const date = new Date(isoTs);
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

function filterByWindow(events: TelemetryEvent[], window: MetricWindow, now: Date): TelemetryEvent[] {
  if (window === 'all') {
    return events;
  }
  if (window === 'today') {
    return events.filter((event) => isSameLocalDay(event.ts, now));
  }
  const days = window === '7d' ? 7 : window === '15d' ? 15 : 30;
  const cutoff = now.getTime() - days * 24 * 60 * 60 * 1000;
  return events.filter((event) => new Date(event.ts).getTime() >= cutoff);
}

function buildBreakdown(
  events: TelemetryEvent[],
  keyFn: (event: TelemetryEvent) => string
): BreakdownRow[] {
  const groups = new Map<
    string,
    { calls: number; rawBytes: number; returnedBytes: number; totalLatencyMs: number }
  >();

  for (const event of events) {
    const key = keyFn(event);
    const current = groups.get(key) ?? {
      calls: 0,
      rawBytes: 0,
      returnedBytes: 0,
      totalLatencyMs: 0,
    };
    current.calls += 1;
    current.rawBytes += Math.max(0, event.rawSnapshotBytes);
    current.returnedBytes += Math.max(0, event.returnedBytes);
    current.totalLatencyMs += Math.max(0, event.latencyMs);
    groups.set(key, current);
  }

  return Array.from(groups.entries())
    .map(([name, acc]) => {
      const savedBytes = Math.max(0, acc.rawBytes - acc.returnedBytes);
      const reductionPct = acc.rawBytes > 0 ? (savedBytes / acc.rawBytes) * 100 : 0;
      return {
        name,
        calls: acc.calls,
        savedBytes,
        reductionPct: Number(reductionPct.toFixed(1)),
        avgLatencyMs: acc.calls > 0 ? Math.round(acc.totalLatencyMs / acc.calls) : 0,
      };
    })
    .sort((a, b) => b.savedBytes - a.savedBytes || b.calls - a.calls)
    .slice(0, 10);
}

export function buildDailySeries(
  allEvents: TelemetryEvent[],
  days: 15 | 30 = 15,
  now: Date = new Date()
): DailyTrendPoint[] {
  const buckets = new Map<
    string,
    {
      calls: number;
      steps: number;
      rawBytes: number;
      returnedBytes: number;
      decisionCalls: number;
      decisionTokens: number;
    }
  >();

  const keys: { key: string; label: string }[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = formatLocalDateKey(d);
    const label = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
    keys.push({ key, label });
    buckets.set(key, {
      calls: 0,
      steps: 0,
      rawBytes: 0,
      returnedBytes: 0,
      decisionCalls: 0,
      decisionTokens: 0,
    });
  }

  for (const event of allEvents) {
    const key = formatLocalDateKey(new Date(event.ts));
    const bucket = buckets.get(key);
    if (!bucket) continue;
    bucket.calls += 1;
    bucket.steps += Math.max(0, event.stepsExecuted);
    bucket.rawBytes += Math.max(0, event.rawSnapshotBytes);
    bucket.returnedBytes += Math.max(0, event.returnedBytes);
    bucket.decisionCalls += Math.max(0, event.decisionCalls);
    bucket.decisionTokens += Math.max(0, event.decisionInputTokens);
  }

  return keys.map(({ key, label }) => {
    const b = buckets.get(key)!;
    const savedBytes = Math.max(0, b.rawBytes - b.returnedBytes);
    const reductionPct =
      b.rawBytes > 0 ? Number(((savedBytes / b.rawBytes) * 100).toFixed(1)) : null;
    const avgDistillTokens =
      b.decisionCalls > 0 ? Math.round(b.decisionTokens / b.decisionCalls) : 0;
    return {
      date: key,
      label,
      calls: b.calls,
      decisionCalls: b.decisionCalls,
      decisionInputTokens: b.decisionTokens,
      steps: b.steps,
      savedBytes,
      rawBytes: b.rawBytes,
      reductionPct,
      avgDistillTokens,
    };
  });
}

export function buildRecentDistillSeries(
  allEvents: TelemetryEvent[],
  window: MetricWindow = 'all',
  limit = 20,
  now: Date = new Date()
): RecentDistillPoint[] {
  const filtered = filterByWindow(allEvents, window, now).filter(
    (e) => e.decisionCalls > 0 && e.decisionInputTokens > 0
  );
  return filtered.slice(-limit).map((e, idx) => ({
    index: idx + 1,
    ts: e.ts,
    tool: e.tool,
    tokensPerCall: Math.round(e.decisionInputTokens / e.decisionCalls),
    provider: e.provider,
    model: e.model,
  }));
}

export function buildRecentTraces(
  allEvents: TelemetryEvent[],
  window: MetricWindow = 'all',
  limit = 30,
  now: Date = new Date()
): RecentTraceItem[] {
  const filtered = filterByWindow(allEvents, window, now);
  return filtered
    .slice(-limit)
    .reverse()
    .map((e) => {
      const rawBytes = Math.max(0, e.rawSnapshotBytes);
      const returnedBytes = Math.max(0, e.returnedBytes);
      const savedBytes = Math.max(0, rawBytes - returnedBytes);
      const reductionPct = rawBytes > 0 ? Number(((savedBytes / rawBytes) * 100).toFixed(1)) : 0;
      const estimatedRawTokens = Math.round(rawBytes / 4);
      const estimatedActualTokens = Math.round(returnedBytes / 4);
      const estimatedSavedTokens = Math.round(savedBytes / 4);
      return {
        ts: e.ts,
        tool: e.tool,
        domain: e.domain ?? '(local/hidden)',
        status: e.status,
        stepsExecuted: Math.max(0, e.stepsExecuted),
        deterministicSteps: Math.max(0, e.deterministicSteps),
        decisionCalls: Math.max(0, e.decisionCalls),
        provider: e.provider,
        model: e.model,
        rawSnapshotBytes: rawBytes,
        returnedBytes,
        savedBytes,
        reductionPct,
        savedMainModelTurns: Math.max(0, e.savedMainModelTurns),
        estimatedRawTokens,
        estimatedActualTokens,
        estimatedSavedTokens,
        latencyMs: Math.max(0, e.latencyMs),
      };
    });
}

export function aggregateStats(
  allEvents: TelemetryEvent[],
  window: MetricWindow = 'all',
  now: Date = new Date()
): StatsSummary {
  const events = filterByWindow(allEvents, window, now);
  const totalCalls = events.length;

  let totalSteps = 0;
  let savedMainModelTurns = 0;
  let deterministicSteps = 0;
  let totalRawSnapshotBytes = 0;
  let totalReturnedBytes = 0;
  let totalDecisionCalls = 0;
  let totalDecisionInputTokens = 0;
  let totalDistilledTokens = 0;
  let totalEstimatedCostUsd = 0;
  let totalLatencyMs = 0;
  let completedCalls = 0;
  const stopReasonCounts: Record<string, number> = {};
  const statusBuckets: StatusBuckets = {
    completed: 0,
    earlyStop: 0,
    verificationFailed: 0,
    otherError: 0,
  };

  for (const event of events) {
    totalSteps += Math.max(0, event.stepsExecuted);
    savedMainModelTurns += Math.max(0, event.savedMainModelTurns);
    deterministicSteps += Math.max(0, event.deterministicSteps);
    totalRawSnapshotBytes += Math.max(0, event.rawSnapshotBytes);
    totalReturnedBytes += Math.max(0, event.returnedBytes);
    totalDecisionCalls += Math.max(0, event.decisionCalls);
    totalDecisionInputTokens += Math.max(0, event.decisionInputTokens);
    const eventRawTokens = Math.round(Math.max(0, event.rawSnapshotBytes) / 4);
    const eventReturnedTokens = Math.round(Math.max(0, event.returnedBytes) / 4);
    const rawDistilled = Math.max(0, event.distilledTokens ?? event.decisionInputTokens ?? 0);
    const boundedDistilled =
      eventRawTokens > 0
        ? Math.min(Math.max(eventReturnedTokens, rawDistilled), Math.max(eventReturnedTokens, eventRawTokens))
        : Math.max(eventReturnedTokens, rawDistilled);
    totalDistilledTokens += boundedDistilled;
    totalEstimatedCostUsd += Math.max(0, event.estimatedCostUsd);
    totalLatencyMs += Math.max(0, event.latencyMs);
    if (event.status === 'completed') {
      completedCalls += 1;
      statusBuckets.completed += 1;
    } else {
      stopReasonCounts[event.status] = (stopReasonCounts[event.status] ?? 0) + 1;
      if (
        event.status === 'no_match' ||
        event.status === 'ambiguous' ||
        event.status === 'stale_target' ||
        event.status === 'budget_exceeded'
      ) {
        statusBuckets.earlyStop += 1;
      } else if (event.status === 'verification_failed') {
        statusBuckets.verificationFailed += 1;
      } else {
        statusBuckets.otherError += 1;
      }
    }
  }

  const googleTodayRequests = allEvents
    .filter((event) => event.provider === 'google' && isSameLocalDay(event.ts, now))
    .reduce((sum, event) => sum + Math.max(0, event.decisionCalls), 0);

  const multiStepEvents = events.filter(
    (event) => event.tool === 'browser_run_steps' || event.savedMainModelTurns > 0
  );
  const multiStepCalls = multiStepEvents.length;
  const multiStepAiCalls = multiStepEvents.filter((event) => event.decisionCalls > 0).length;
  const multiStepDeterministicCalls = Math.max(0, multiStepCalls - multiStepAiCalls);
  const multiStepDeterministicRatePct =
    multiStepCalls > 0
      ? Number(((multiStepDeterministicCalls / multiStepCalls) * 100).toFixed(1))
      : 0;
  const multiStepDecisionInputTokens = multiStepEvents.reduce(
    (sum, event) => sum + Math.max(0, event.decisionInputTokens),
    0
  );
  const multiStepAgentHandoffCalls = multiStepEvents.filter(
    (event) => event.status !== 'completed'
  ).length;
  const baselineTurns = multiStepCalls + savedMainModelTurns;
  const turnsReductionPct =
    baselineTurns > 0 ? Number(((savedMainModelTurns / baselineTurns) * 100).toFixed(1)) : 0;
  const totalSavedBytes = Math.max(0, totalRawSnapshotBytes - totalReturnedBytes);
  const payloadReductionPct =
    totalRawSnapshotBytes > 0 ? Number(((totalSavedBytes / totalRawSnapshotBytes) * 100).toFixed(1)) : 0;
  const deterministicRatePct =
    totalSteps > 0 ? Number(((deterministicSteps / totalSteps) * 100).toFixed(1)) : 0;
  const avgDistillTokens =
    totalDecisionCalls > 0 ? Math.round(totalDecisionInputTokens / totalDecisionCalls) : 0;
  const avgReturnedTokens =
    totalCalls > 0 ? Math.round(totalReturnedBytes / 4 / totalCalls) : 0;
  const avgLatencyMs = totalCalls > 0 ? Math.round(totalLatencyMs / totalCalls) : 0;
  const successRatePct = totalCalls > 0 ? Number(((completedCalls / totalCalls) * 100).toFixed(1)) : 0;

  return {
    window,
    totalCalls,
    multiStepCalls,
    multiStepAiCalls,
    multiStepDeterministicCalls,
    multiStepDeterministicRatePct,
    multiStepDecisionInputTokens,
    multiStepAgentHandoffCalls,
    totalSteps,
    savedMainModelTurns,
    baselineTurns,
    turnsReductionPct,
    deterministicSteps,
    deterministicRatePct,
    totalRawSnapshotBytes,
    totalReturnedBytes,
    totalSavedBytes,
    payloadReductionPct,
    estimatedSavedMainTokens: Math.round(totalSavedBytes / 4),
    avgReturnedTokens,
    totalDecisionCalls,
    totalDecisionInputTokens,
    totalDistilledTokens,
    avgDistillTokens,
    distillHealthy: avgDistillTokens <= DISTILL_HEALTHY_TARGET,
    googleTodayRequests,
    totalEstimatedCostUsd: Number(totalEstimatedCostUsd.toFixed(6)),
    avgLatencyMs,
    successRatePct,
    statusBuckets,
    stopReasonCounts,
    byTool: buildBreakdown(events, (e) => e.tool),
    byProvider: buildBreakdown(events, (e) =>
      e.provider === 'none' ? 'deterministic' : `${e.provider}/${e.model}`
    ),
    byDomain: buildBreakdown(events, (e) => e.domain ?? '(local/hidden)'),
  };
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${bytes} B`;
}

function formatBar(pct: number, width = 24): string {
  const clamped = Math.max(0, Math.min(100, pct));
  const filled = Math.round((clamped / 100) * width);
  return `[${'#'.repeat(filled)}${'-'.repeat(width - filled)}] ${clamped.toFixed(1)}%`;
}

function displayWidth(text: string): number {
  let width = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    width += code > 0x7f ? 2 : 1;
  }
  return width;
}

function padRightDisplay(text: string, targetWidth: number): string {
  const pad = Math.max(0, targetWidth - displayWidth(text));
  return text + ' '.repeat(pad);
}

function padLeftDisplay(text: string, targetWidth: number): string {
  const pad = Math.max(0, targetWidth - displayWidth(text));
  return ' '.repeat(pad) + text;
}

function formatTable(
  title: string,
  rows: BreakdownRow[],
  headers: { name: string; count: string; saved: string; ratio: string; avgTime: string }
): string[] {
  if (rows.length === 0) return [];
  const lines: string[] = [];
  lines.push('');
  lines.push(title);
  lines.push(
    `${padRightDisplay(headers.name, 28)} ${padLeftDisplay(headers.count, 6)} ${padLeftDisplay(headers.saved, 10)} ${padLeftDisplay(headers.ratio, 8)} ${padLeftDisplay(headers.avgTime, 10)}`
  );
  lines.push('-'.repeat(66));
  for (const row of rows) {
    const label = row.name.length > 26 ? `${row.name.slice(0, 23)}...` : row.name;
    lines.push(
      `${padRightDisplay(label, 28)} ${padLeftDisplay(String(row.calls), 6)} ${padLeftDisplay(formatBytes(row.savedBytes), 10)} ${padLeftDisplay(row.reductionPct.toFixed(1) + '%', 8)} ${padLeftDisplay(row.avgLatencyMs + 'ms', 10)}`
    );
  }
  return lines;
}

export function renderStatsTerminal(summary: StatsSummary, lang: ResolvedLang): string {
  const t = getMessages(lang).stats;
  const windowLabel =
    summary.window === 'today'
      ? t.windowToday
      : summary.window === '7d'
        ? t.window7d
        : summary.window === '15d'
          ? (lang === 'zh-CN' ? '近 15 天' : 'Last 15 Days')
          : summary.window === '30d'
            ? (lang === 'zh-CN' ? '近 30 天' : 'Last 30 Days')
            : t.windowAll;

  if (summary.totalCalls === 0) {
    return `${t.title(windowLabel)}\n${t.empty}`;
  }

  const decisionCostText =
    lang === 'zh-CN'
      ? `¥${(summary.totalEstimatedCostUsd * 7).toFixed(4)}`
      : `$${summary.totalEstimatedCostUsd.toFixed(4)}`;

  const lines: string[] = [
    t.title(windowLabel),
    '='.repeat(64),
    `${t.totalCalls}: ${summary.totalCalls}   |   ${t.totalSteps}: ${summary.totalSteps}   |   ${t.savedTurns}: ${summary.savedMainModelTurns}`,
    `${t.contextSaved}: ${formatBytes(summary.totalRawSnapshotBytes)} -> ${formatBytes(summary.totalReturnedBytes)} (-${formatBytes(summary.totalSavedBytes)}, ~${summary.estimatedSavedMainTokens.toLocaleString()} est. tokens)`,
    `${t.efficiencyMeter}: ${formatBar(summary.payloadReductionPct)}`,
    `${t.deterministicRate}: ${summary.deterministicRatePct}% (${summary.deterministicSteps}/${summary.totalSteps})`,
    `${t.avgDistillTokens}: ${summary.avgDistillTokens.toLocaleString()} tokens (${summary.distillHealthy ? t.distillHealthy : t.distillOverBudget})`,
    `${t.googleFreeQuota}: ${summary.googleTodayRequests.toLocaleString()} / ${GOOGLE_FREE_DAILY_RPD.toLocaleString()} RPD`,
    `${t.decisionCost}: ${decisionCostText}   |   ${t.avgLatency}: ${summary.avgLatencyMs}ms   |   ${t.successRate}: ${summary.successRatePct}%`,
  ];

  const headers = {
    name: t.colName,
    count: t.colCount,
    saved: t.colSaved,
    ratio: t.colRatio,
    avgTime: t.colAvgTime,
  };

  const deterministicLabel = lang === 'zh-CN' ? '确定性直通（零 AI）' : 'Deterministic (0-AI)';
  const providerRows = summary.byProvider.map((row) =>
    row.name === 'deterministic' ? { ...row, name: deterministicLabel } : row
  );

  lines.push(...formatTable(t.byTool, summary.byTool, headers));
  lines.push(...formatTable(t.byProvider, providerRows, headers));
  lines.push(...formatTable(t.byDomain, summary.byDomain, headers));

  return lines.join('\n');
}
