import {
  DecisionError,
  type AlternativeScore,
  type ChooseRequest,
  type ChooseResult,
  type DecisionProvider,
  type FetchLike,
  type VerifyRequest,
  type VerifyResult,
} from './types.js';

export interface GoogleDecisionsOptions {
  apiKey: string;
  model: string;
  baseUrl: string;
  fetchFn?: FetchLike;
}

interface RawChoiceAnswer {
  choice?: string;
  value?: string;
  probabilities?: Record<string, number>;
  confidence?: number;
}

interface RawNoulAnswer {
  noul?: number;
  probability?: number;
  value?: number | boolean;
  confidence?: number;
}

interface RawDecisionsResponse {
  answers?: Record<string, RawChoiceAnswer | RawNoulAnswer>;
  usage?: {
    total_input_tokens?: number;
    input_tokens?: number;
  };
  total_input_tokens?: number;
  usageMetadata?: {
    promptTokenCount?: number;
    totalTokenCount?: number;
  };
}

function buildEndpoint(baseUrl: string): string {
  const trimmed = baseUrl.replace(/\/+$/, '');
  if (trimmed.endsWith('/v1beta/decisions') || trimmed.endsWith('/decisions')) {
    return trimmed;
  }
  return `${trimmed}/v1beta/decisions`;
}

function extractInputTokens(payload: RawDecisionsResponse): number {
  const candidates = [
    payload.usage?.total_input_tokens,
    payload.usage?.input_tokens,
    payload.total_input_tokens,
    payload.usageMetadata?.promptTokenCount,
    payload.usageMetadata?.totalTokenCount,
  ];
  for (const value of candidates) {
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
      return Math.round(value);
    }
  }
  return 0;
}

function normalizeHttpError(status: number, bodyText: string): DecisionError {
  const snippet = bodyText.slice(0, 240);
  if (status === 401 || status === 403) {
    return new DecisionError(
      'PROVIDER_AUTH_FAILED',
      `Google Decisions authentication failed (HTTP ${status}): ${snippet}`,
      status
    );
  }
  if (status === 429) {
    return new DecisionError(
      'PROVIDER_RATE_LIMITED',
      `Google Decisions rate limited (HTTP 429): ${snippet}`,
      status
    );
  }
  return new DecisionError(
    'PROVIDER_UNAVAILABLE',
    `Google Decisions request failed (HTTP ${status}): ${snippet}`,
    status
  );
}

function rankProbabilities(
  probabilities: Record<string, number> | undefined,
  fallbackId: string
): AlternativeScore[] {
  if (!probabilities || typeof probabilities !== 'object') {
    return [{ id: fallbackId, probability: 1 }];
  }
  const entries = Object.entries(probabilities)
    .filter(([, prob]) => typeof prob === 'number' && Number.isFinite(prob))
    .map(([id, probability]) => ({ id, probability }))
    .sort((a, b) => b.probability - a.probability);
  return entries.length > 0 ? entries : [{ id: fallbackId, probability: 1 }];
}

export class GoogleDecisionsProvider implements DecisionProvider {
  public readonly name = 'google' as const;
  public readonly model: string;
  private readonly apiKey: string;
  private readonly endpoint: string;
  private readonly fetchFn: FetchLike;

  constructor(options: GoogleDecisionsOptions) {
    if (!options.apiKey.trim()) {
      throw new DecisionError(
        'PROVIDER_NOT_CONFIGURED',
        'GEMINI_API_KEY is not configured for Google Decisions provider.'
      );
    }
    this.apiKey = options.apiKey.trim();
    this.model = options.model;
    this.endpoint = buildEndpoint(options.baseUrl);
    this.fetchFn = options.fetchFn ?? fetch;
  }

  private async postJson(body: Record<string, unknown>, timeoutMs: number): Promise<{
    data: RawDecisionsResponse;
    latencyMs: number;
  }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const start = Date.now();
    try {
      const response = await this.fetchFn(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': this.apiKey,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const text = await response.text();
      if (!response.ok) {
        throw normalizeHttpError(response.status, text);
      }
      let parsed: RawDecisionsResponse;
      try {
        parsed = JSON.parse(text) as RawDecisionsResponse;
      } catch {
        throw new DecisionError(
          'PROVIDER_BAD_RESPONSE',
          `Google Decisions returned invalid JSON: ${text.slice(0, 160)}`
        );
      }
      return { data: parsed, latencyMs: Date.now() - start };
    } catch (error) {
      if (error instanceof DecisionError) {
        throw error;
      }
      if (error instanceof Error && error.name === 'AbortError') {
        throw new DecisionError(
          'PROVIDER_TIMEOUT',
          `Google Decisions request timed out after ${timeoutMs}ms`
        );
      }
      throw new DecisionError(
        'PROVIDER_UNAVAILABLE',
        `Google Decisions network error: ${error instanceof Error ? error.message : String(error)}`
      );
    } finally {
      clearTimeout(timer);
    }
  }

  async choose(request: ChooseRequest): Promise<ChooseResult> {
    const criteria: Record<string, string> = {};
    for (const option of request.options) {
      criteria[option.id] = option.description;
    }

    const { data, latencyMs } = await this.postJson(
      {
        model: this.model,
        input: [{ type: 'text', text: request.stateText }],
        questions: {
          target: {
            type: 'choice',
            instructions: request.question,
            criteria,
          },
        },
      },
      request.timeoutMs
    );

    const answer = data.answers?.target as RawChoiceAnswer | undefined;
    const selectedId = answer?.choice ?? answer?.value;
    if (!answer || typeof selectedId !== 'string' || !selectedId) {
      throw new DecisionError(
        'PROVIDER_BAD_RESPONSE',
        'Google Decisions response missing answers.target.choice'
      );
    }

    const ranked = rankProbabilities(answer.probabilities, selectedId);
    const topProb =
      answer.probabilities?.[selectedId] ?? ranked[0]?.probability ?? 0;
    const secondProb =
      ranked.find((item) => item.id !== selectedId)?.probability ?? 0;
    const confidence =
      typeof answer.confidence === 'number' && Number.isFinite(answer.confidence)
        ? answer.confidence
        : topProb;

    return {
      provider: this.name,
      model: this.model,
      selectedId,
      probability: topProb,
      confidence,
      margin: Number(Math.max(0, topProb - secondProb).toFixed(4)),
      topAlternatives: ranked.slice(0, 3),
      inputTokens: extractInputTokens(data),
      latencyMs,
    };
  }

  async verify(request: VerifyRequest): Promise<VerifyResult> {
    const { data, latencyMs } = await this.postJson(
      {
        model: this.model,
        input: [{ type: 'text', text: request.stateText }],
        questions: {
          verify: {
            type: 'noul',
            instructions: request.question,
          },
        },
      },
      request.timeoutMs
    );

    const answer = data.answers?.verify as RawNoulAnswer | undefined;
    const rawProb =
      typeof answer?.noul === 'number'
        ? answer.noul
        : typeof answer?.probability === 'number'
          ? answer.probability
          : typeof answer?.value === 'number'
            ? answer.value
            : typeof answer?.value === 'boolean'
              ? answer.value
                ? 1
                : 0
              : undefined;

    if (rawProb === undefined || !Number.isFinite(rawProb)) {
      throw new DecisionError(
        'PROVIDER_BAD_RESPONSE',
        'Google Decisions response missing answers.verify noul probability'
      );
    }

    const confidence =
      typeof answer?.confidence === 'number' && Number.isFinite(answer.confidence)
        ? answer.confidence
        : Math.abs(rawProb - 0.5) * 2;

    return {
      provider: this.name,
      model: this.model,
      verdict: rawProb >= 0.5,
      probability: rawProb,
      confidence,
      inputTokens: extractInputTokens(data),
      latencyMs,
    };
  }
}
