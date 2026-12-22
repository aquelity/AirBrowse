import type { ProviderName } from '../config/index.js';

export type ToolMetricName = 'browser_act' | 'browser_run_steps' | 'browser_read';
export type MetricWindow = 'today' | '7d' | '15d' | '30d' | 'all';
export type TelemetryImportMode = 'append' | 'replace';

export interface TelemetryEvent {
  id?: string;
  ts: string;
  tool: ToolMetricName;
  domain?: string;
  status: string;
  stepsExecuted: number;
  savedMainModelTurns: number;
  deterministicSteps: number;
  rawSnapshotBytes: number;
  returnedBytes: number;
  provider: ProviderName | 'none';
  model: string;
  decisionCalls: number;
  decisionInputTokens: number;
  distilledTokens?: number;
  estimatedCostUsd: number;
  latencyMs: number;
}

export interface TelemetryImportResult {
  mode: TelemetryImportMode;
  importedCount: number;
  skippedDuplicateCount: number;
  invalidLineCount: number;
  totalCount: number;
  backupPath?: string;
}

export interface BreakdownRow {
  name: string;
  calls: number;
  savedBytes: number;
  reductionPct: number;
  avgLatencyMs: number;
}

export interface DailyTrendPoint {
  date: string;
  label: string;
  calls: number;
  decisionCalls: number;
  decisionInputTokens: number;
  steps: number;
  savedBytes: number;
  rawBytes: number;
  reductionPct: number | null;
  avgDistillTokens: number;
}

export interface RecentDistillPoint {
  index: number;
  ts: string;
  tool: ToolMetricName;
  tokensPerCall: number;
  provider: string;
  model: string;
}

export interface RecentTraceItem {
  ts: string;
  tool: ToolMetricName;
  domain: string;
  status: string;
  stepsExecuted: number;
  deterministicSteps: number;
  decisionCalls: number;
  provider: string;
  model: string;
  rawSnapshotBytes: number;
  returnedBytes: number;
  savedBytes: number;
  reductionPct: number;
  savedMainModelTurns: number;
  estimatedRawTokens: number;
  estimatedActualTokens: number;
  estimatedSavedTokens: number;
  latencyMs: number;
}

export interface StatusBuckets {
  completed: number;
  earlyStop: number;
  verificationFailed: number;
  otherError: number;
}

export interface StatsSummary {
  window: MetricWindow;
  totalCalls: number;
  multiStepCalls: number;
  multiStepAiCalls: number;
  multiStepDeterministicCalls: number;
  multiStepDeterministicRatePct: number;
  multiStepDecisionInputTokens: number;
  multiStepAgentHandoffCalls: number;
  totalSteps: number;
  savedMainModelTurns: number;
  baselineTurns: number;
  turnsReductionPct: number;
  deterministicSteps: number;
  deterministicRatePct: number;
  totalRawSnapshotBytes: number;
  totalReturnedBytes: number;
  totalSavedBytes: number;
  payloadReductionPct: number;
  estimatedSavedMainTokens: number;
  avgReturnedTokens: number;
  totalDecisionCalls: number;
  totalDecisionInputTokens: number;
  totalDistilledTokens: number;
  avgDistillTokens: number;
  distillHealthy: boolean;
  googleTodayRequests: number;
  totalEstimatedCostUsd: number;
  avgLatencyMs: number;
  successRatePct: number;
  statusBuckets: StatusBuckets;
  stopReasonCounts: Record<string, number>;
  byTool: BreakdownRow[];
  byProvider: BreakdownRow[];
  byDomain: BreakdownRow[];
}
