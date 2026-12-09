import { describe, expect, it } from 'vitest';
import {
  DEFAULT_GOOGLE_BASE_URL,
  DEFAULT_SYSTEM_ONE_BASE_URL,
} from '../config/index.js';
import {
  DecisionError,
  GoogleDecisionsProvider,
  NONE_OPTION_ID,
  SystemOneProvider,
  type FetchLike,
} from './index.js';

function createMockFetch(
  handler: (url: string, init?: RequestInit) => { status: number; body: unknown }
): FetchLike {
  return (async (input: string | URL | Request, init?: RequestInit) => {
    const url =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;
    const { status, body } = handler(url, init);
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as FetchLike;
}

describe('decision protocol adapters', () => {
  it('calls Google Decisions API and parses choice result', async () => {
    let capturedUrl = '';
    const provider = new GoogleDecisionsProvider({
      apiKey: 'unit-test-google',
      model: 'gemini-decision-1',
      baseUrl: DEFAULT_GOOGLE_BASE_URL,
      fetchFn: createMockFetch((url) => {
        capturedUrl = url;
        return {
          status: 200,
          body: {
            answers: {
              target: {
                choice: 'e2',
                probabilities: { e1: 0.1, e2: 0.88, [NONE_OPTION_ID]: 0.02 },
                confidence: 0.9,
              },
            },
            usage: { total_input_tokens: 1950 },
          },
        };
      }),
    });

    const result = await provider.choose({
      stateText: '[e1] button "取消"\n[e2] button "保存"',
      question: '点击保存',
      options: [
        { id: 'e1', description: 'button "取消"' },
        { id: 'e2', description: 'button "保存"' },
        { id: NONE_OPTION_ID, description: 'None' },
      ],
      timeoutMs: 3000,
    });

    expect(capturedUrl).toBe(`${DEFAULT_GOOGLE_BASE_URL}/v1beta/decisions`);
    expect(result.selectedId).toBe('e2');
    expect(result.margin).toBe(0.78);
    expect(result.inputTokens).toBe(1950);
  });

  it('maps HTTP 429 to PROVIDER_RATE_LIMITED', async () => {
    const rateLimited = new GoogleDecisionsProvider({
      apiKey: 'unit-test-google',
      model: 'gemini-decision-1',
      baseUrl: DEFAULT_GOOGLE_BASE_URL,
      fetchFn: createMockFetch(() => ({ status: 429, body: 'quota exceeded' })),
    });

    await expect(
      rateLimited.verify({ stateText: 'page', question: 'ok?', timeoutMs: 2000 })
    ).rejects.toMatchObject({
      name: 'DecisionError',
      code: 'PROVIDER_RATE_LIMITED',
    } satisfies Partial<DecisionError>);
  });

  it('calls System One / JEV API and parses noul verify', async () => {
    let capturedUrl = '';
    const jev = new SystemOneProvider({
      apiKey: 'unit-test-jev',
      model: 'jev-latest',
      baseUrl: DEFAULT_SYSTEM_ONE_BASE_URL,
      fetchFn: createMockFetch((url) => {
        capturedUrl = url;
        return {
          status: 200,
          body: {
            answers: { verify: { noul: 0.93, confidence: 0.9 } },
            usage: { total_input_tokens: 1200 },
          },
        };
      }),
    });

    const jRes = await jev.verify({
      stateText: '套餐创建成功',
      question: '是否创建成功？',
      timeoutMs: 3000,
    });
    expect(capturedUrl).toBe(`${DEFAULT_SYSTEM_ONE_BASE_URL}/v1/systemone`);
    expect(jRes.verdict).toBe(true);
    expect(jRes.inputTokens).toBe(1200);
  });
});
