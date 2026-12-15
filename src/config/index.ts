import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export type ProviderName = 'google' | 'system-one';
export type BrowserChannel = 'auto' | 'chrome' | 'msedge' | 'chromium';
export type BrowserMode = 'managed' | 'extension';
export type LangSetting = 'auto' | 'zh-CN' | 'en';
export type ResolvedLang = 'zh-CN' | 'en';

export interface SmartBrowseKeys {
  geminiApiKey?: string;
  jevApiKey?: string;
}

export interface SmartBrowseBrowserConfig {
  mode: BrowserMode;
  channel: BrowserChannel;
  headless: boolean;
  keepOpenOnExit: boolean;
  profileDir: string;
  cdpUrl?: string;
  extensionBridgePort: number;
}

export interface SmartBrowseNetworkConfig {
  proxy?: string;
}

export type ThemeSetting = 'auto' | 'light' | 'dark';

export interface SmartBrowseUiConfig {
  lang: LangSetting;
  theme: ThemeSetting;
  statsEnabled: boolean;
  recordDomain: boolean;
  hideDesktopFab: boolean;
  dismissedConsoleNotice: boolean;
  dismissedSettingsNotice: boolean;
}

export interface SmartBrowseTuningConfig {
  maxDistillTokens: number;
  maxCandidates: number;
  minConfidence: number;
  minMargin: number;
  defaultMaxSteps: number;
  decisionTimeoutMs: number;
  actionTimeoutMs: number;
}

export interface PersistedConfig {
  revision: number;
  decisionEnabled?: boolean;
  provider: ProviderName;
  model?: string;
  baseUrl?: string;
  keys: SmartBrowseKeys;
  browser: Partial<SmartBrowseBrowserConfig>;
  network: SmartBrowseNetworkConfig;
  ui: Partial<SmartBrowseUiConfig>;
  tuning: Partial<SmartBrowseTuningConfig>;
}

export interface ResolvedConfig {
  homeDir: string;
  configPath: string;
  metricsPath: string;
  revision: number;
  decisionEnabled: boolean;
  provider: ProviderName;
  model: string;
  baseUrl: string;
  keys: SmartBrowseKeys;
  browser: SmartBrowseBrowserConfig;
  network: SmartBrowseNetworkConfig;
  ui: SmartBrowseUiConfig;
  tuning: SmartBrowseTuningConfig;
}

export interface ConfigPatch {
  decisionEnabled?: boolean;
  provider?: ProviderName;
  model?: string;
  baseUrl?: string;
  keys?: Partial<SmartBrowseKeys>;
  browser?: Partial<SmartBrowseBrowserConfig>;
  network?: Partial<SmartBrowseNetworkConfig>;
  ui?: Partial<SmartBrowseUiConfig>;
  tuning?: Partial<SmartBrowseTuningConfig>;
}

export const DEFAULT_GOOGLE_BASE_URL = 'https://generativelanguage.googleapis.com';
export const DEFAULT_GOOGLE_MODEL = 'gemini-decision-1';
export const DEFAULT_SYSTEM_ONE_BASE_URL = 'https://api.typesafe.ai';
export const DEFAULT_SYSTEM_ONE_MODEL = 'jev-latest';

export const DEFAULT_TUNING: SmartBrowseTuningConfig = {
  maxDistillTokens: 3000,
  maxCandidates: 60,
  minConfidence: 0.65,
  minMargin: 0.15,
  defaultMaxSteps: 10,
  decisionTimeoutMs: 10000,
  actionTimeoutMs: 8000,
};

export const TUNING_BOUNDS = {
  maxDistillTokens: { min: 1000, max: 6000 },
  maxCandidates: { min: 20, max: 254 },
  minConfidence: { min: 0.4, max: 0.95 },
  minMargin: { min: 0.05, max: 0.4 },
  defaultMaxSteps: { min: 1, max: 25 },
  decisionTimeoutMs: { min: 3000, max: 30000 },
  actionTimeoutMs: { min: 3000, max: 30000 },
} as const;

export function getAirBrowseHome(env: NodeJS.ProcessEnv = process.env): string {
  const override = env.AIRBROWSE_HOME?.trim() || env.SMARTBROWSE_HOME?.trim();
  if (override) {
    return path.resolve(override);
  }
  const airDir = path.join(os.homedir(), '.airbrowse');
  const legacyDir = path.join(os.homedir(), '.smartbrowse');
  const airHasData =
    fs.existsSync(path.join(airDir, 'config.json')) ||
    fs.existsSync(path.join(airDir, 'metrics', 'events.jsonl'));
  const legacyHasData =
    fs.existsSync(path.join(legacyDir, 'config.json')) ||
    fs.existsSync(path.join(legacyDir, 'metrics', 'events.jsonl'));
  if (!airHasData && legacyHasData) {
    return legacyDir;
  }
  return airDir;
}

export const getSmartBrowseHome = getAirBrowseHome;

export function getConfigPath(homeDir: string): string {
  return path.join(homeDir, 'config.json');
}

export function getMetricsPath(homeDir: string): string {
  return path.join(homeDir, 'metrics', 'events.jsonl');
}

export function getDefaultProfileDir(homeDir: string): string {
  return path.join(homeDir, 'profile');
}

export function maskSecret(value?: string): string {
  if (!value || !value.trim()) {
    return '';
  }
  const trimmed = value.trim();
  if (trimmed.length <= 8) {
    return '****';
  }
  if (trimmed.length <= 16) {
    return `****${trimmed.slice(-4)}`;
  }
  return `${trimmed.slice(0, 4)}...${trimmed.slice(-4)}`;
}

function parseBool(value: string | undefined): boolean | undefined {
  if (value === undefined) return undefined;
  const normalized = value.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1' || normalized === 'yes') return true;
  if (normalized === 'false' || normalized === '0' || normalized === 'no') return false;
  return undefined;
}

function parseNumber(value: string | undefined): number | undefined {
  if (value === undefined || !value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function clampBound(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function validateTuning(
  tuning: Partial<SmartBrowseTuningConfig>,
  strict = false
): Partial<SmartBrowseTuningConfig> {
  const result: Partial<SmartBrowseTuningConfig> = {};
  (Object.keys(TUNING_BOUNDS) as Array<keyof SmartBrowseTuningConfig>).forEach((key) => {
    const raw = tuning[key];
    if (raw === undefined) return;
    if (typeof raw !== 'number' || !Number.isFinite(raw)) {
      if (strict) {
        throw new Error(`Invalid numeric tuning parameter: ${key}`);
      }
      return;
    }
    const { min, max } = TUNING_BOUNDS[key];
    if (strict && (raw < min || raw > max)) {
      throw new Error(`Tuning parameter ${key} must be between ${min} and ${max}, received ${raw}`);
    }
    result[key] = clampBound(raw, min, max);
  });
  return result;
}

export function readPersistedConfig(configPath: string): PersistedConfig {
  const empty: PersistedConfig = {
    revision: 0,
    provider: 'google',
    keys: {},
    browser: {},
    network: {},
    ui: {},
    tuning: {},
  };

  if (!fs.existsSync(configPath)) {
    return empty;
  }

  try {
    const raw = fs.readFileSync(configPath, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PersistedConfig>;
    return {
      revision: typeof parsed.revision === 'number' ? parsed.revision : 0,
      decisionEnabled: typeof parsed.decisionEnabled === 'boolean' ? parsed.decisionEnabled : undefined,
      provider: parsed.provider === 'system-one' ? 'system-one' : 'google',
      model: typeof parsed.model === 'string' ? parsed.model : undefined,
      baseUrl: typeof parsed.baseUrl === 'string' ? parsed.baseUrl : undefined,
      keys: parsed.keys && typeof parsed.keys === 'object' ? parsed.keys : {},
      browser: parsed.browser && typeof parsed.browser === 'object' ? parsed.browser : {},
      network: parsed.network && typeof parsed.network === 'object' ? parsed.network : {},
      ui: parsed.ui && typeof parsed.ui === 'object' ? parsed.ui : {},
      tuning: parsed.tuning && typeof parsed.tuning === 'object' ? parsed.tuning : {},
    };
  } catch {
    return empty;
  }
}

export function loadConfig(options?: {
  env?: NodeJS.ProcessEnv;
  overrides?: ConfigPatch;
}): ResolvedConfig {
  const env = options?.env ?? process.env;
  const overrides = options?.overrides ?? {};
  const homeDir = getSmartBrowseHome(env);
  const configPath = getConfigPath(homeDir);
  const metricsPath = getMetricsPath(homeDir);
  const persisted = readPersistedConfig(configPath);

  const decisionEnabled =
    overrides.decisionEnabled ??
    parseBool(env.AIRBROWSE_DECISION_ENABLED ?? env.SMARTBROWSE_DECISION_ENABLED) ??
    persisted.decisionEnabled ??
    true;

  const rawEnvProvider = env.AIRBROWSE_PROVIDER ?? env.SMARTBROWSE_PROVIDER;
  const envProvider =
    rawEnvProvider === 'system-one' || rawEnvProvider === 'google'
      ? rawEnvProvider
      : undefined;
  const provider: ProviderName = overrides.provider ?? envProvider ?? persisted.provider ?? 'google';

  const defaultModel = provider === 'google' ? DEFAULT_GOOGLE_MODEL : DEFAULT_SYSTEM_ONE_MODEL;
  const defaultBaseUrl =
    provider === 'google' ? DEFAULT_GOOGLE_BASE_URL : DEFAULT_SYSTEM_ONE_BASE_URL;

  const model =
    overrides.model?.trim() ||
    env.AIRBROWSE_MODEL?.trim() ||
    env.SMARTBROWSE_MODEL?.trim() ||
    persisted.model?.trim() ||
    defaultModel;

  const baseUrl = (
    overrides.baseUrl?.trim() ||
    env.AIRBROWSE_BASE_URL?.trim() ||
    env.SMARTBROWSE_BASE_URL?.trim() ||
    persisted.baseUrl?.trim() ||
    defaultBaseUrl
  ).replace(/\/+$/, '');

  const geminiApiKey =
    overrides.keys?.geminiApiKey?.trim() ||
    env.GEMINI_API_KEY?.trim() ||
    env.GOOGLE_API_KEY?.trim() ||
    persisted.keys.geminiApiKey?.trim() ||
    undefined;

  const jevApiKey =
    overrides.keys?.jevApiKey?.trim() ||
    env.JEV_API_KEY?.trim() ||
    env.SYSTEM_ONE_API_KEY?.trim() ||
    env.TYPESAFE_API_KEY?.trim() ||
    persisted.keys.jevApiKey?.trim() ||
    undefined;

  const envBrowserMode = (env.AIRBROWSE_BROWSER_MODE ?? env.SMARTBROWSE_BROWSER_MODE)?.trim() as BrowserMode | undefined;
  const validModes: BrowserMode[] = ['managed', 'extension'];
  const mode: BrowserMode =
    (overrides.browser?.mode && validModes.includes(overrides.browser.mode) ? overrides.browser.mode : undefined) ??
    (envBrowserMode && validModes.includes(envBrowserMode) ? envBrowserMode : undefined) ??
    (persisted.browser.mode && validModes.includes(persisted.browser.mode) ? persisted.browser.mode : 'managed');

  const envBrowser = (env.AIRBROWSE_BROWSER ?? env.SMARTBROWSE_BROWSER)?.trim() as BrowserChannel | undefined;
  const validChannels: BrowserChannel[] = ['auto', 'chrome', 'msedge', 'chromium'];
  const channel: BrowserChannel =
    overrides.browser?.channel ??
    (envBrowser && validChannels.includes(envBrowser) ? envBrowser : undefined) ??
    (persisted.browser.channel && validChannels.includes(persisted.browser.channel)
      ? persisted.browser.channel
      : 'auto');

  const headless =
    overrides.browser?.headless ??
    parseBool(env.AIRBROWSE_HEADLESS ?? env.SMARTBROWSE_HEADLESS) ??
    persisted.browser.headless ??
    false;

  const keepOpenOnExit =
    overrides.browser?.keepOpenOnExit ??
    parseBool(env.AIRBROWSE_KEEP_OPEN_ON_EXIT ?? env.SMARTBROWSE_KEEP_OPEN_ON_EXIT) ??
    persisted.browser.keepOpenOnExit ??
    true;

  const profileDir = path.resolve(
    overrides.browser?.profileDir?.trim() ||
      env.AIRBROWSE_PROFILE_DIR?.trim() ||
      env.SMARTBROWSE_PROFILE_DIR?.trim() ||
      persisted.browser.profileDir?.trim() ||
      getDefaultProfileDir(homeDir)
  );

  const cdpUrl =
    overrides.browser?.cdpUrl?.trim() ||
    env.AIRBROWSE_CDP_URL?.trim() ||
    env.SMARTBROWSE_CDP_URL?.trim() ||
    persisted.browser.cdpUrl?.trim() ||
    undefined;

  const rawBridgePort =
    overrides.browser?.extensionBridgePort ??
    parseNumber(env.AIRBROWSE_EXTENSION_BRIDGE_PORT) ??
    persisted.browser.extensionBridgePort ??
    19384;
  const extensionBridgePort =
    Number.isInteger(rawBridgePort) && rawBridgePort >= 1024 && rawBridgePort <= 65535
      ? rawBridgePort
      : 19384;

  const proxy =
    overrides.network?.proxy?.trim() ||
    env.AIRBROWSE_PROXY?.trim() ||
    env.SMARTBROWSE_PROXY?.trim() ||
    env.HTTPS_PROXY?.trim() ||
    env.https_proxy?.trim() ||
    env.HTTP_PROXY?.trim() ||
    env.http_proxy?.trim() ||
    persisted.network.proxy?.trim() ||
    undefined;

  const envLang = (env.AIRBROWSE_LANG ?? env.SMARTBROWSE_LANG)?.trim() as LangSetting | undefined;
  const validLangs: LangSetting[] = ['auto', 'zh-CN', 'en'];
  const lang: LangSetting =
    overrides.ui?.lang ??
    (envLang && validLangs.includes(envLang) ? envLang : undefined) ??
    (persisted.ui.lang && validLangs.includes(persisted.ui.lang) ? persisted.ui.lang : 'auto');

  const validThemes: ThemeSetting[] = ['auto', 'light', 'dark'];
  const theme: ThemeSetting =
    (overrides.ui?.theme && validThemes.includes(overrides.ui.theme) ? overrides.ui.theme : undefined) ??
    (persisted.ui.theme && validThemes.includes(persisted.ui.theme) ? persisted.ui.theme : 'auto');

  const statsEnabled =
    overrides.ui?.statsEnabled ??
    parseBool(env.AIRBROWSE_STATS_ENABLED ?? env.SMARTBROWSE_STATS_ENABLED) ??
    persisted.ui.statsEnabled ??
    true;

  const recordDomain =
    overrides.ui?.recordDomain ??
    parseBool(env.AIRBROWSE_RECORD_DOMAIN ?? env.SMARTBROWSE_RECORD_DOMAIN) ??
    persisted.ui.recordDomain ??
    true;

  const hideDesktopFab =
    overrides.ui?.hideDesktopFab ??
    persisted.ui.hideDesktopFab ??
    false;

  const dismissedConsoleNotice =
    overrides.ui?.dismissedConsoleNotice ??
    persisted.ui.dismissedConsoleNotice ??
    false;

  const dismissedSettingsNotice =
    overrides.ui?.dismissedSettingsNotice ??
    persisted.ui.dismissedSettingsNotice ??
    false;

  const envTuning: Partial<SmartBrowseTuningConfig> = {
    maxDistillTokens: parseNumber(env.AIRBROWSE_MAX_DISTILL_TOKENS ?? env.SMARTBROWSE_MAX_DISTILL_TOKENS),
    maxCandidates: parseNumber(env.AIRBROWSE_MAX_CANDIDATES ?? env.SMARTBROWSE_MAX_CANDIDATES),
    minConfidence: parseNumber(env.AIRBROWSE_MIN_CONFIDENCE ?? env.SMARTBROWSE_MIN_CONFIDENCE),
    minMargin: parseNumber(env.AIRBROWSE_MIN_MARGIN ?? env.SMARTBROWSE_MIN_MARGIN),
    defaultMaxSteps: parseNumber(env.AIRBROWSE_DEFAULT_MAX_STEPS ?? env.SMARTBROWSE_DEFAULT_MAX_STEPS),
    decisionTimeoutMs: parseNumber(env.AIRBROWSE_DECISION_TIMEOUT_MS ?? env.SMARTBROWSE_DECISION_TIMEOUT_MS),
    actionTimeoutMs: parseNumber(env.AIRBROWSE_ACTION_TIMEOUT_MS ?? env.SMARTBROWSE_ACTION_TIMEOUT_MS),
  };

  const tuning: SmartBrowseTuningConfig = {
    ...DEFAULT_TUNING,
    ...validateTuning(persisted.tuning),
    ...validateTuning(envTuning),
    ...validateTuning(overrides.tuning ?? {}),
  };

  return {
    homeDir,
    configPath,
    metricsPath,
    revision: persisted.revision,
    decisionEnabled,
    provider,
    model,
    baseUrl,
    keys: { geminiApiKey, jevApiKey },
    browser: { mode, channel, headless, keepOpenOnExit, profileDir, cdpUrl, extensionBridgePort },
    network: { proxy },
    ui: { lang, theme, statsEnabled, recordDomain, hideDesktopFab, dismissedConsoleNotice, dismissedSettingsNotice },
    tuning,
  };
}

export function patchConfigFile(
  patch: ConfigPatch,
  options?: {
    env?: NodeJS.ProcessEnv;
    expectedRevision?: number;
  }
): PersistedConfig {
  const env = options?.env ?? process.env;
  const homeDir = getSmartBrowseHome(env);
  const configPath = getConfigPath(homeDir);
  const current = readPersistedConfig(configPath);

  if (options?.expectedRevision !== undefined && current.revision !== options.expectedRevision) {
    throw new Error(
      `Config revision conflict: expected ${options.expectedRevision}, actual ${current.revision}`
    );
  }

  const validatedTuning = patch.tuning ? validateTuning(patch.tuning, true) : {};

  const nextBrowser: Partial<SmartBrowseBrowserConfig> = {
    ...current.browser,
    ...(patch.browser ?? {}),
  };
  if (patch.browser && 'cdpUrl' in patch.browser) {
    const trimmedCdp = typeof patch.browser.cdpUrl === 'string' ? patch.browser.cdpUrl.trim() : '';
    if (trimmedCdp) {
      nextBrowser.cdpUrl = trimmedCdp;
    } else {
      delete nextBrowser.cdpUrl;
    }
  }

  const nextNetwork: SmartBrowseNetworkConfig = {
    ...current.network,
    ...(patch.network ?? {}),
  };
  if (patch.network && 'proxy' in patch.network) {
    const trimmedProxy = typeof patch.network.proxy === 'string' ? patch.network.proxy.trim() : '';
    if (trimmedProxy) {
      nextNetwork.proxy = trimmedProxy;
    } else {
      delete nextNetwork.proxy;
    }
  }

  const next: PersistedConfig = {
    revision: current.revision + 1,
    decisionEnabled:
      typeof patch.decisionEnabled === 'boolean' ? patch.decisionEnabled : current.decisionEnabled,
    provider: patch.provider ?? current.provider,
    model: patch.model !== undefined ? patch.model.trim() || undefined : current.model,
    baseUrl: patch.baseUrl !== undefined ? patch.baseUrl.trim() || undefined : current.baseUrl,
    keys: {
      ...current.keys,
      ...(patch.keys ?? {}),
    },
    browser: nextBrowser,
    network: nextNetwork,
    ui: {
      ...current.ui,
      ...(patch.ui ?? {}),
    },
    tuning: {
      ...current.tuning,
      ...validatedTuning,
    },
  };

  fs.mkdirSync(path.dirname(configPath), { recursive: true });
  const tempPath = `${configPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(next, null, 2) + '\n', {
    encoding: 'utf-8',
    mode: 0o600,
  });
  fs.renameSync(tempPath, configPath);
  if (process.platform !== 'win32') {
    try {
      fs.chmodSync(configPath, 0o600);
    } catch {
      // Ignore chmod error on non-standard filesystems
    }
  }
  return next;
}

export function hasActiveProviderKey(config: ResolvedConfig): boolean {
  if (config.provider === 'google') {
    return Boolean(config.keys.geminiApiKey);
  }
  return Boolean(config.keys.jevApiKey);
}

export function getActiveProviderKey(config: ResolvedConfig): string | undefined {
  return config.provider === 'google' ? config.keys.geminiApiKey : config.keys.jevApiKey;
}

export function sanitizeConfigForDisplay(config: ResolvedConfig): Record<string, unknown> {
  return {
    revision: config.revision,
    decisionEnabled: config.decisionEnabled,
    provider: config.provider,
    model: config.model,
    baseUrl: config.baseUrl,
    hasProviderKey: hasActiveProviderKey(config),
    keys: {
      geminiApiKey: maskSecret(config.keys.geminiApiKey),
      jevApiKey: maskSecret(config.keys.jevApiKey),
    },
    browser: config.browser,
    network: {
      proxyConfigured: Boolean(config.network.proxy),
    },
    ui: config.ui,
    tuning: config.tuning,
  };
}
