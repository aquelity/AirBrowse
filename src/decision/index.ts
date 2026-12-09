import type { ResolvedConfig } from '../config/index.js';
import { GoogleDecisionsProvider } from './google-decisions.js';
import { SystemOneProvider } from './system-one.js';
import type { DecisionProvider, FetchLike } from './types.js';

export * from './types.js';
export { GoogleDecisionsProvider } from './google-decisions.js';
export { SystemOneProvider } from './system-one.js';

export function createDecisionProvider(
  config: ResolvedConfig,
  fetchFn?: FetchLike
): DecisionProvider {
  if (config.provider === 'google') {
    return new GoogleDecisionsProvider({
      apiKey: config.keys.geminiApiKey ?? '',
      model: config.model,
      baseUrl: config.baseUrl,
      fetchFn,
    });
  }

  return new SystemOneProvider({
    apiKey: config.keys.jevApiKey,
    model: config.model,
    baseUrl: config.baseUrl,
    fetchFn,
  });
}
