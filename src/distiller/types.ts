export type ActionKind =
  | 'click'
  | 'fill'
  | 'select'
  | 'check'
  | 'press'
  | 'scroll'
  | 'upload'
  | 'wait';

export interface CandidateFingerprint {
  tagName: string;
  role: string;
  name: string;
  disabled: boolean;
}

export interface DistilledCandidate {
  id: string;
  frameIndex: number;
  frameUrl: string;
  tagName: string;
  role: string;
  name: string;
  contextAnchor: string;
  inputType?: string;
  disabled: boolean;
  checked?: boolean;
  expanded?: boolean;
  inViewport: boolean;
  inModal: boolean;
  inShadow?: boolean;
  inIframe?: boolean;
  score: number;
  compactLine: string;
  fingerprint: CandidateFingerprint;
}

export interface DistillationResult {
  observationVersion: number;
  url: string;
  title: string;
  scope: 'modal' | 'page';
  modalCandidateCount: number;
  pageBodyCandidateCount: number;
  candidates: DistilledCandidate[];
  totalCollected: number;
  truncated: boolean;
  skippedCrossOriginFrames: number;
  estimatedTokens: number;
  rawSnapshotBytes: number;
  stateText: string;
}

export interface DistillOptions {
  intent?: string;
  action?: ActionKind;
  scopeText?: string;
  maxCandidates: number;
  maxDistillTokens: number;
  observationVersion: number;
}
