import type { ActionKind } from '../distiller/types.js';

export type StepStatus =
  | 'completed'
  | 'no_match'
  | 'ambiguous'
  | 'stale_target'
  | 'action_failed'
  | 'verification_failed'
  | 'auth_required'
  | 'captcha_required'
  | 'user_interrupted'
  | 'provider_not_configured'
  | 'provider_unavailable'
  | 'budget_exceeded';

export type WaitConditionKind =
  | 'enabled'
  | 'text_visible'
  | 'text_hidden'
  | 'url_contains'
  | 'modal_closed'
  | 'ms';

export interface StepExpectation {
  kind: 'text_visible' | 'url_contains' | 'element_visible';
  value: string;
}

export interface BrowserStepInput {
  action: ActionKind;
  intent?: string;
  selector?: string;
  value?: string;
  key?: string;
  scope?: string;
  files?: string[];
  waitFor?: WaitConditionKind;
  timeoutMs?: number;
  dryRun?: boolean;
  expect?: StepExpectation;
  onDialog?: 'accept' | 'dismiss';
  dialogText?: string;
  followNewTab?: boolean;
}

export interface StepTargetSummary {
  id?: string;
  role: string;
  name: string;
  contextAnchor?: string;
  selector?: string;
}

export interface StepAlternative {
  id: string;
  role: string;
  name: string;
  contextAnchor?: string;
  probability: number;
}

export interface VerificationOutcome {
  status: 'passed' | 'failed' | 'skipped';
  evidence: string;
}

export interface ExecutionMetrics {
  stepsExecuted: number;
  savedMainModelTurns: number;
  deterministicSteps: number;
  decisionCalls: number;
  decisionInputTokens: number;
  rawSnapshotBytes: number;
  returnedBytes: number;
  payloadReductionPct: number;
  estimatedDecisionCostUsd: number;
  latencyMs: number;
}

export interface PageDiagnosticsReceipt {
  consoleErrors?: string[];
  failedRequests?: string[];
}

export interface DownloadReceiptSummary {
  filename: string;
  savedPath?: string;
  status: 'pending' | 'completed' | 'failed';
  bytes?: number;
  error?: string;
}

export interface DialogReceiptSummary {
  type: string;
  message: string;
  action: 'accepted' | 'dismissed';
  promptText?: string;
}

export interface OpenedTabReceipt {
  pageId: string;
  url: string;
  title?: string;
}

export interface SingleStepResult {
  status: StepStatus;
  action: ActionKind;
  dryRun?: boolean;
  deterministic: boolean;
  target?: StepTargetSummary;
  verification: VerificationOutcome;
  reason?: string;
  resumeHint?: string;
  alternatives?: StepAlternative[];
  pageFeedback?: string[];
  diagnostics?: PageDiagnosticsReceipt;
  downloads?: DownloadReceiptSummary[];
  dialogs?: DialogReceiptSummary[];
  openedTab?: OpenedTabReceipt;
  decisionCalls: number;
  decisionInputTokens: number;
  distilledTokens?: number;
  rawSnapshotBytes: number;
  latencyMs: number;
}

export interface RunStepsResult {
  status: StepStatus;
  completedSteps: Array<{
    stepIndex: number;
    action: ActionKind;
    target?: StepTargetSummary;
    deterministic: boolean;
    verification: VerificationOutcome;
  }>;
  stoppedAtStep?: number;
  stopReason?: string;
  resumeHint?: string;
  alternatives?: StepAlternative[];
  pageFeedback?: string[];
  diagnostics?: PageDiagnosticsReceipt;
  downloads?: DownloadReceiptSummary[];
  dialogs?: DialogReceiptSummary[];
  openedTab?: OpenedTabReceipt;
  metrics: ExecutionMetrics;
}
