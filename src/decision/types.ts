import type { ProviderName } from '../config/index.js';

export const NONE_OPTION_ID = 'NONE_OF_THE_ABOVE';

export interface DecisionOption {
  id: string;
  description: string;
}

export interface ChooseRequest {
  stateText: string;
  question: string;
  options: DecisionOption[];
  timeoutMs: number;
}

export interface AlternativeScore {
  id: string;
  probability: number;
}

export interface ChooseResult {
  provider: ProviderName;
  model: string;
  selectedId: string;
  probability: number;
  confidence: number;
  margin: number;
  topAlternatives: AlternativeScore[];
  inputTokens: number;
  latencyMs: number;
}

export interface VerifyRequest {
  stateText: string;
  question: string;
  timeoutMs: number;
}

export interface VerifyResult {
  provider: ProviderName;
  model: string;
  verdict: boolean;
  probability: number;
  confidence: number;
  inputTokens: number;
  latencyMs: number;
}

export type DecisionErrorCode =
  | 'PROVIDER_NOT_CONFIGURED'
  | 'PROVIDER_AUTH_FAILED'
  | 'PROVIDER_RATE_LIMITED'
  | 'PROVIDER_TIMEOUT'
  | 'PROVIDER_UNAVAILABLE'
  | 'PROVIDER_BAD_RESPONSE';

export class DecisionError extends Error {
  public readonly code: DecisionErrorCode;
  public readonly statusCode?: number;

  constructor(code: DecisionErrorCode, message: string, statusCode?: number) {
    super(message);
    this.name = 'DecisionError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export interface DecisionProvider {
  readonly name: ProviderName;
  readonly model: string;
  choose(request: ChooseRequest): Promise<ChooseResult>;
  verify(request: VerifyRequest): Promise<VerifyResult>;
}

export type FetchLike = typeof fetch;
