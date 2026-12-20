import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ResolvedLang } from '../config/index.js';
import { normalizeStableCliEntry } from './desktop.js';

export interface McpLaunchSpec {
  command: string;
  args: string[];
}

const STALE_PNPM_AIRBROWSE_RE = /[\\/]+\.pnpm[\\/]+[^\\/"']*airbrowse[^\\/"']*[\\/]+/i;

export function resolveMcpLaunchSpec(options?: {
  platform?: NodeJS.Platform;
  nodePath?: string;
  cliEntryPath?: string;
}): McpLaunchSpec {
  const platform = options?.platform ?? process.platform;
  const nodePath = options?.nodePath ?? process.execPath;
  const rawCliEntryPath =
    options?.cliEntryPath ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'index.js');
  const stableEntry = normalizeStableCliEntry(rawCliEntryPath);
  const cliEntryPath =
    stableEntry !== rawCliEntryPath && fs.existsSync(stableEntry) ? stableEntry : rawCliEntryPath;

  const isEphemeralCache = /[\\/](?:_npx|dlx-[^\\/]+)[\\/]/i.test(cliEntryPath);
  const isCompiledJs = cliEntryPath.endsWith('.js') && fs.existsSync(cliEntryPath);

  if (isCompiledJs && !isEphemeralCache && nodePath) {
    return {
      command: nodePath,
      args: [cliEntryPath],
    };
  }

  return {
    command: platform === 'win32' ? 'npx.cmd' : 'npx',
    args: ['-y', '@aquelity/airbrowse'],
  };
}

export type SupportedAgentId =
  | 'claude-code'
  | 'codex'
  | 'cursor'
  | 'antigravity'
  | 'windsurf'
  | 'claude-desktop'
  | 'kiro'
  | 'zed'
  | 'vscode-copilot'
  | 'cline'
  | 'roo-code'
  | 'trae'
  | 'qoder'
  | 'codebuddy'
  | 'lingma';

export const SUPPORTED_AGENT_IDS: readonly SupportedAgentId[] = [
  'claude-code',
  'codex',
  'cursor',
  'antigravity',
  'windsurf',
  'claude-desktop',
  'kiro',
  'zed',
  'vscode-copilot',
  'cline',
  'roo-code',
  'trae',
  'qoder',
  'codebuddy',
  'lingma',
] as const;

export type AgentRegion = 'cn' | 'global';
export type AgentCategory = 'ide' | 'desktop' | 'cli' | 'ide-cli';
export type RulesStatus = 'current' | 'outdated' | 'missing' | 'unsupported';

export const CURRENT_RULES_VERSION = 2;

export interface AgentIntegrationStatus {
  id: SupportedAgentId;
  name: string;
  nameZh?: string;
  region: AgentRegion;
  category: AgentCategory;
  detected: boolean;
  mcpInstalled: boolean;
  rulesSupported: boolean;
  rulesInstalled: boolean;
  rulesStatus: RulesStatus;
  rulesVersion?: number;
  configPath: string;
  rulesPath?: string;
}

export interface AgentInstallResult {
  agent: SupportedAgentId;
  mcpInstalled: boolean;
  rulesInstalled: boolean;
  rulesStatus: RulesStatus;
  configPath: string;
  rulesPath?: string;
  backupPaths: string[];
}

const RULES_START = '<!-- airbrowse:rules:start -->';
const RULES_END = '<!-- airbrowse:rules:end -->';
const RULES_VERSION_MARKER = `<!-- airbrowse:rules:v${CURRENT_RULES_VERSION} -->`;
const RULES_VERSION_RE = /<!--\s*airbrowse:rules:v(\d+)\s*-->/;

export function getAgentRulesSnippet(lang: ResolvedLang): string {
  if (lang === 'zh-CN') {
    return [
      '## Browser Automation Rules (AirBrowse)',
      '- 优先使用 AirBrowse MCP（`browser_open` / `browser_run_steps` / `browser_read`）执行网页操作与联调。',
      '- 多步表单填写或连续点击优先使用单次 `browser_run_steps` 批量编排，减少主模型往返轮次。',
      '- 仅在需要检查表单当前值或页面正文时按需调用 `browser_read`，不要反复拉取整页信息。',
    ].join('\n');
  }
  return [
    '## Browser Automation Rules (AirBrowse)',
    '- Prefer AirBrowse MCP (`browser_open` / `browser_run_steps` / `browser_read`) for web automation and UI verification.',
    '- Batch multi-step form fills and clicks into a single `browser_run_steps` call to minimize LLM round-trips.',
    '- Call `browser_read` only when you need to inspect specific form values or page text.',
  ].join('\n');
}

function commandExists(cmd: string): boolean {
  const pathEnv = process.env.PATH || process.env.Path || '';
  if (!pathEnv) return false;
  const dirs = pathEnv.split(path.delimiter).filter(Boolean);
  if (process.platform === 'win32') {
    const rawExts = (process.env.PATHEXT || '.COM;.EXE;.BAT;.CMD')
      .split(';')
      .map((e) => e.trim())
      .filter(Boolean);
    const candidates = path.extname(cmd) ? [cmd] : [cmd, ...rawExts.map((ext) => `${cmd}${ext}`)];
    for (const dir of dirs) {
      for (const name of candidates) {
        try {
          if (fs.existsSync(path.join(dir, name))) return true;
        } catch {
          // Ignore invalid PATH entry
        }
      }
    }
    return false;
  }
  for (const dir of dirs) {
    try {
      fs.accessSync(path.join(dir, cmd), fs.constants.X_OK);
      return true;
    } catch {
      // Not found or not executable in this PATH directory
    }
  }
  return false;
}

function resolveAppSupportDir(
  appName: string,
  homeDir: string,
  platform: NodeJS.Platform = process.platform,
  appData?: string
): string {
  if (platform === 'darwin') {
    return path.join(homeDir, 'Library', 'Application Support', appName);
  }
  if (platform === 'win32') {
    const base = appData || process.env.APPDATA || path.join(homeDir, 'AppData', 'Roaming');
    return path.join(base, appName);
  }
  return path.join(homeDir, '.config', appName);
}

export function resolveVsCodeUserDir(
  homeDir: string,
  platform: NodeJS.Platform = process.platform,
  appData?: string
): string {
  return path.join(resolveAppSupportDir('Code', homeDir, platform, appData), 'User');
}

export function resolveClaudeDesktopConfigDir(
  homeDir: string,
  platform: NodeJS.Platform = process.platform,
  appData?: string
): string {
  return resolveAppSupportDir('Claude', homeDir, platform, appData);
}

export function resolveZedConfigDir(
  homeDir: string,
  platform: NodeJS.Platform = process.platform,
  appData?: string,
  xdgConfigHome?: string
): string {
  if (platform === 'win32') {
    const base = appData || process.env.APPDATA || path.join(homeDir, 'AppData', 'Roaming');
    return path.join(base, 'Zed');
  }
  const base = xdgConfigHome || (homeDir === os.homedir() ? process.env.XDG_CONFIG_HOME : undefined) || path.join(homeDir, '.config');
  return path.join(base, 'zed');
}

export function resolveCodeBuddyConfigCandidates(homeDir: string): string[] {
  return [
    path.join(homeDir, '.codebuddy', '.mcp.json'),
    path.join(homeDir, '.codebuddy', 'mcp.json'),
    path.join(homeDir, '.codebuddy.json'),
  ];
}

export function resolveCodeBuddyConfigPath(homeDir: string): string {
  const candidates = resolveCodeBuddyConfigCandidates(homeDir);
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return candidates[0];
}

function readTextSafe(filePath: string): string | null {
  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch {
    return null;
  }
}

/**
 * Strip // line comments, /* block comments * /, and trailing commas outside string literals
 * so JSONC configs (Zed, CodeBuddy, Qoder, VS Code) parse reliably.
 */
export function parseJsonc(raw: string): unknown {
  let stripped = '';
  let i = 0;
  let inString = false;
  let escaped = false;
  while (i < raw.length) {
    const ch = raw[i];
    const next = raw[i + 1];
    if (inString) {
      stripped += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      i += 1;
      continue;
    }
    if (ch === '"') {
      inString = true;
      stripped += ch;
      i += 1;
      continue;
    }
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < raw.length && raw[i] !== '\n' && raw[i] !== '\r') i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < raw.length && !(raw[i] === '*' && raw[i + 1] === '/')) i += 1;
      i += 2;
      continue;
    }
    stripped += ch;
    i += 1;
  }

  // Remove trailing commas before } or ] outside strings
  let cleaned = '';
  inString = false;
  escaped = false;
  for (let j = 0; j < stripped.length; j += 1) {
    const ch = stripped[j];
    if (inString) {
      cleaned += ch;
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      cleaned += ch;
      continue;
    }
    if (ch === ',') {
      let k = j + 1;
      while (k < stripped.length && /\s/.test(stripped[k])) k += 1;
      if (stripped[k] === '}' || stripped[k] === ']') {
        continue;
      }
    }
    cleaned += ch;
  }

  return JSON.parse(cleaned);
}

function writeFileAtomic(filePath: string, content: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  let existingMode: number | undefined;
  if (fs.existsSync(filePath)) {
    try {
      existingMode = fs.statSync(filePath).mode & 0o777;
    } catch {
      // Ignore stat error
    }
  }
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, content, { encoding: 'utf-8', ...(existingMode !== undefined ? { mode: existingMode } : {}) });
  fs.renameSync(tmpPath, filePath);
  if (existingMode !== undefined && process.platform !== 'win32') {
    try {
      fs.chmodSync(filePath, existingMode);
    } catch {
      // Ignore chmod error
    }
  }
}

function backupFileOnce(filePath: string): string | null {
  if (!fs.existsSync(filePath)) return null;
  const bakPath = `${filePath}.airbrowse.bak`;
  if (!fs.existsSync(bakPath)) {
    fs.copyFileSync(filePath, bakPath);
  }
  return bakPath;
}

type JsonMcpRootKey = 'mcpServers' | 'servers' | 'context_servers';

function hasJsonAirBrowseMcp(filePath: string, rootKey: JsonMcpRootKey = 'mcpServers'): boolean {
  const raw = readTextSafe(filePath);
  if (!raw) return false;
  try {
    const parsed = parseJsonc(raw) as Record<string, unknown>;
    const bucket = parsed?.[rootKey];
    if (bucket && typeof bucket === 'object' && !Array.isArray(bucket) && 'airbrowse' in bucket) {
      return true;
    }
    if (rootKey === 'servers') {
      const legacy = parsed?.mcpServers;
      return Boolean(legacy && typeof legacy === 'object' && !Array.isArray(legacy) && 'airbrowse' in legacy);
    }
    return false;
  } catch {
    return false;
  }
}

const TOML_AIRBROWSE_PATTERN =
  /^\s*(?:\[\s*mcp_servers\s*\.\s*(?:airbrowse|"airbrowse"|'airbrowse')(?:\s*\.[^\]]+)?\s*\]|mcp_servers\s*\.\s*(?:airbrowse|"airbrowse"|'airbrowse')\s*=)/m;
const TOML_INLINE_MCP_SERVERS_PATTERN = /^\s*mcp_servers\s*=/m;

function hasTomlAirBrowseMcp(filePath: string): boolean {
  const raw = readTextSafe(filePath);
  if (!raw) return false;
  if (TOML_AIRBROWSE_PATTERN.test(raw)) return true;
  if (TOML_INLINE_MCP_SERVERS_PATTERN.test(raw)) {
    return /\b(?:airbrowse|"airbrowse"|'airbrowse')\s*=/.test(raw);
  }
  return false;
}

function inspectRulesStatus(
  filePath: string | undefined,
  supported: boolean
): { rulesInstalled: boolean; rulesStatus: RulesStatus; rulesVersion?: number } {
  if (!supported || !filePath) {
    return { rulesInstalled: false, rulesStatus: 'unsupported' };
  }
  const raw = readTextSafe(filePath);
  if (!raw) {
    return { rulesInstalled: false, rulesStatus: 'missing' };
  }
  const startIdx = raw.indexOf(RULES_START);
  const endIdx = raw.indexOf(RULES_END);
  if (startIdx < 0 || endIdx <= startIdx) {
    return { rulesInstalled: false, rulesStatus: 'missing' };
  }
  const block = raw.slice(startIdx, endIdx + RULES_END.length);
  const verMatch = block.match(RULES_VERSION_RE);
  const rulesVersion = verMatch ? Number(verMatch[1]) : 1;
  const rulesStatus: RulesStatus = rulesVersion >= CURRENT_RULES_VERSION ? 'current' : 'outdated';
  return { rulesInstalled: true, rulesStatus, rulesVersion };
}

function upsertRulesFile(filePath: string, lang: ResolvedLang): { backupPath: string | null } {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const existing = readTextSafe(filePath) ?? '';
  const block = `${RULES_START}\n${RULES_VERSION_MARKER}\n${getAgentRulesSnippet(lang)}\n${RULES_END}`;

  const startIdx = existing.indexOf(RULES_START);
  const endMarkerIdx = existing.indexOf(RULES_END);
  let next: string;
  if (startIdx >= 0 && endMarkerIdx > startIdx) {
    const endIdx = endMarkerIdx + RULES_END.length;
    next = existing.slice(0, startIdx) + block + existing.slice(endIdx);
  } else if (existing.trim().length === 0) {
    next = `${block}\n`;
  } else {
    next = `${existing.replace(/\s+$/, '')}\n\n${block}\n`;
  }

  if (next === existing) {
    return { backupPath: null };
  }
  const backupPath = backupFileOnce(filePath);
  writeFileAtomic(filePath, next);
  return { backupPath };
}

function upsertJsonMcp(
  filePath: string,
  spec: McpLaunchSpec,
  options?: { rootKey?: JsonMcpRootKey; includeStdioType?: boolean }
): { backupPath: string | null } {
  const rootKey = options?.rootKey ?? 'mcpServers';
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const existing = readTextSafe(filePath);
  let root: Record<string, unknown> = {};
  if (existing && existing.trim()) {
    try {
      const parsed = parseJsonc(existing);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        root = parsed as Record<string, unknown>;
      }
    } catch {
      throw new Error(`Invalid JSON in ${filePath}; please fix it or add AirBrowse manually.`);
    }
  }
  const servers =
    root[rootKey] && typeof root[rootKey] === 'object' && !Array.isArray(root[rootKey])
      ? { ...(root[rootKey] as Record<string, unknown>) }
      : {};
  const prevEntry =
    servers.airbrowse && typeof servers.airbrowse === 'object' && !Array.isArray(servers.airbrowse)
      ? (servers.airbrowse as Record<string, unknown>)
      : {};
  servers.airbrowse = {
    ...prevEntry,
    ...(options?.includeStdioType ? { type: 'stdio' } : {}),
    command: spec.command,
    args: spec.args,
  };
  root[rootKey] = servers;
  const next = `${JSON.stringify(root, null, 2)}\n`;
  if (existing === next) {
    return { backupPath: null };
  }
  const backupPath = backupFileOnce(filePath);
  writeFileAtomic(filePath, next);
  return { backupPath };
}

function formatTomlArgs(args: string[]): string {
  return `[${args.map((a) => JSON.stringify(a)).join(', ')}]`;
}

function upsertCodexTomlMcp(filePath: string, spec: McpLaunchSpec): { backupPath: string | null } {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const existing = readTextSafe(filePath) ?? '';
  if (TOML_INLINE_MCP_SERVERS_PATTERN.test(existing)) {
    throw new Error(
      `Inline "mcp_servers = { ... }" table detected in ${filePath}; please add or update airbrowse manually to avoid corrupting TOML.`
    );
  }
  const eol = existing.includes('\r\n') ? '\r\n' : '\n';
  const cmdLine = `command = ${JSON.stringify(spec.command)}`;
  const argsLine = `args = ${formatTomlArgs(spec.args)}`;

  const sectionHeaderRe = /^\s*\[\s*mcp_servers\s*\.\s*(?:airbrowse|"airbrowse"|'airbrowse')\s*\]\s*(?:#.*)?$/;
  const lines = existing.split(/\r?\n/);
  const headerIdx = lines.findIndex((line) => sectionHeaderRe.test(line));

  let next: string;
  if (headerIdx >= 0) {
    let sectionEnd = lines.length;
    for (let i = headerIdx + 1; i < lines.length; i += 1) {
      if (/^\s*\[/.test(lines[i])) {
        sectionEnd = i;
        break;
      }
    }

    const updatedSection: string[] = [];
    let replacedCmd = false;
    let replacedArgs = false;

    for (let i = headerIdx + 1; i < sectionEnd; i += 1) {
      const line = lines[i];
      if (/^\s*command\s*=/.test(line)) {
        if (!replacedCmd) {
          updatedSection.push(cmdLine);
          replacedCmd = true;
        }
        continue;
      }
      if (/^\s*args\s*=/.test(line)) {
        let bracketDepth = 0;
        let inString = false;
        let escaped = false;
        let j = i;
        const scanLine = (text: string) => {
          for (let k = 0; k < text.length; k += 1) {
            const ch = text[k];
            if (escaped) {
              escaped = false;
              continue;
            }
            if (ch === '\\' && inString) {
              escaped = true;
              continue;
            }
            if (ch === '"') {
              inString = !inString;
              continue;
            }
            if (!inString) {
              if (ch === '#') break;
              if (ch === '[') bracketDepth += 1;
              else if (ch === ']') bracketDepth -= 1;
            }
          }
        };
        scanLine(line);
        while (bracketDepth > 0 && j + 1 < sectionEnd) {
          j += 1;
          scanLine(lines[j]);
        }
        i = j;
        if (!replacedArgs) {
          updatedSection.push(argsLine);
          replacedArgs = true;
        }
        continue;
      }
      updatedSection.push(line);
    }

    if (!replacedArgs) {
      updatedSection.unshift(argsLine);
    }
    if (!replacedCmd) {
      updatedSection.unshift(cmdLine);
    }

    const nextLines = [...lines.slice(0, headerIdx + 1), ...updatedSection, ...lines.slice(sectionEnd)];
    next = nextLines.join(eol);
  } else if (TOML_AIRBROWSE_PATTERN.test(existing)) {
    return { backupPath: null };
  } else {
    const snippet = [
      '[mcp_servers.airbrowse]',
      cmdLine,
      argsLine,
      'enabled = true',
    ].join(eol);
    next = existing.trim().length === 0
      ? `${snippet}${eol}`
      : `${existing.replace(/\s+$/, '')}${eol}${eol}${snippet}${eol}`;
  }

  if (next === existing) {
    return { backupPath: null };
  }
  const backupPath = backupFileOnce(filePath);
  writeFileAtomic(filePath, next);
  return { backupPath };
}

function macAppExists(appBundleName: string, checkSystemApps: boolean, platform: NodeJS.Platform): boolean {
  if (!checkSystemApps || platform !== 'darwin') return false;
  return fs.existsSync(path.join('/Applications', appBundleName));
}

export function sortAgentsForDisplay(
  agents: readonly AgentIntegrationStatus[],
  lang: ResolvedLang
): AgentIntegrationStatus[] {
  const preferCn = lang === 'zh-CN';
  return agents
    .map((agent, index) => ({ agent, index }))
    .sort((a, b) => {
      const aLocal = a.agent.detected || a.agent.mcpInstalled ? 0 : 1;
      const bLocal = b.agent.detected || b.agent.mcpInstalled ? 0 : 1;
      if (aLocal !== bLocal) return aLocal - bLocal;

      const aRegionRank = preferCn
        ? (a.agent.region === 'cn' ? 0 : 1)
        : (a.agent.region === 'global' ? 0 : 1);
      const bRegionRank = preferCn
        ? (b.agent.region === 'cn' ? 0 : 1)
        : (b.agent.region === 'global' ? 0 : 1);
      if (aRegionRank !== bRegionRank) return aRegionRank - bRegionRank;

      return a.index - b.index;
    })
    .map((entry) => entry.agent);
}

export function inspectLocalAgents(
  homeDir: string = os.homedir(),
  options?: { platform?: NodeJS.Platform; appData?: string; xdgConfigHome?: string; checkSystemApps?: boolean }
): AgentIntegrationStatus[] {
  const platform = options?.platform ?? process.platform;
  const checkSystemApps = options?.checkSystemApps ?? (homeDir === os.homedir());
  const vsCodeUserDir = resolveVsCodeUserDir(homeDir, platform, options?.appData);

  const claudeConfig = path.join(homeDir, '.claude.json');
  const claudeRules = path.join(homeDir, '.claude', 'CLAUDE.md');
  const claudeRulesInfo = inspectRulesStatus(claudeRules, true);

  const codexConfig = path.join(homeDir, '.codex', 'config.toml');
  const codexRules = path.join(homeDir, '.codex', 'AGENTS.md');
  const codexRulesInfo = inspectRulesStatus(codexRules, true);

  const cursorConfig = path.join(homeDir, '.cursor', 'mcp.json');

  const antigravityConfig = path.join(homeDir, '.gemini', 'config', 'mcp_config.json');
  const antigravityDir = path.join(homeDir, '.gemini', 'antigravity');

  const windsurfDir = path.join(homeDir, '.codeium', 'windsurf');
  const windsurfConfig = path.join(windsurfDir, 'mcp_config.json');
  const windsurfRules = path.join(windsurfDir, 'memories', 'global_rules.md');
  const windsurfRulesInfo = inspectRulesStatus(windsurfRules, true);

  const claudeDesktopDir = resolveClaudeDesktopConfigDir(homeDir, platform, options?.appData);
  const claudeDesktopConfig = path.join(claudeDesktopDir, 'claude_desktop_config.json');

  const kiroDir = path.join(homeDir, '.kiro');
  const kiroConfig = path.join(kiroDir, 'settings', 'mcp.json');

  const zedDir = resolveZedConfigDir(homeDir, platform, options?.appData, options?.xdgConfigHome);
  const zedConfig = path.join(zedDir, 'settings.json');

  const clineDir = path.join(vsCodeUserDir, 'globalStorage', 'saoudrizwan.claude-dev');
  const clineConfig = path.join(clineDir, 'settings', 'cline_mcp_settings.json');

  const rooDir = path.join(vsCodeUserDir, 'globalStorage', 'rooveterinaryinc.roo-cline');
  const rooConfig = path.join(rooDir, 'settings', 'mcp_settings.json');

  const vscodeMcpConfig = path.join(vsCodeUserDir, 'mcp.json');

  const traeDir = path.join(homeDir, '.trae');
  const traeConfig = path.join(traeDir, 'mcp.json');
  const traeAppSupport = resolveAppSupportDir('Trae', homeDir, platform, options?.appData);

  const qoderDir = path.join(homeDir, '.qoder');
  const qoderConfig = path.join(qoderDir, 'settings.json');
  const qoderAppSupport = resolveAppSupportDir('Qoder', homeDir, platform, options?.appData);

  const codebuddyDir = path.join(homeDir, '.codebuddy');
  const codebuddyCandidates = resolveCodeBuddyConfigCandidates(homeDir);
  const codebuddyConfig = resolveCodeBuddyConfigPath(homeDir);

  const lingmaDir = path.join(homeDir, '.lingma');
  const lingmaConfig = path.join(lingmaDir, 'settings.json');

  return [
    {
      id: 'claude-code',
      name: 'Claude Code',
      region: 'global',
      category: 'cli',
      detected:
        (checkSystemApps && commandExists('claude')) ||
        fs.existsSync(claudeConfig) ||
        fs.existsSync(path.join(homeDir, '.claude')),
      mcpInstalled: hasJsonAirBrowseMcp(claudeConfig),
      rulesSupported: true,
      ...claudeRulesInfo,
      configPath: claudeConfig,
      rulesPath: claudeRules,
    },
    {
      id: 'codex',
      name: 'Codex',
      region: 'global',
      category: 'cli',
      detected:
        (checkSystemApps && commandExists('codex')) ||
        fs.existsSync(codexConfig) ||
        fs.existsSync(path.join(homeDir, '.codex')),
      mcpInstalled: hasTomlAirBrowseMcp(codexConfig),
      rulesSupported: true,
      ...codexRulesInfo,
      configPath: codexConfig,
      rulesPath: codexRules,
    },
    {
      id: 'cursor',
      name: 'Cursor',
      region: 'global',
      category: 'ide',
      detected:
        fs.existsSync(path.join(homeDir, '.cursor')) ||
        macAppExists('Cursor.app', checkSystemApps, platform),
      mcpInstalled: hasJsonAirBrowseMcp(cursorConfig),
      rulesSupported: false,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath: cursorConfig,
    },
    {
      id: 'antigravity',
      name: 'Google Antigravity',
      region: 'global',
      category: 'ide-cli',
      detected:
        fs.existsSync(antigravityConfig) ||
        fs.existsSync(antigravityDir) ||
        (checkSystemApps && commandExists('agy')) ||
        macAppExists('Antigravity.app', checkSystemApps, platform),
      mcpInstalled: hasJsonAirBrowseMcp(antigravityConfig),
      rulesSupported: false,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath: antigravityConfig,
    },
    {
      id: 'windsurf',
      name: 'Windsurf',
      region: 'global',
      category: 'ide',
      detected:
        fs.existsSync(windsurfDir) ||
        fs.existsSync(windsurfConfig) ||
        macAppExists('Windsurf.app', checkSystemApps, platform),
      mcpInstalled: hasJsonAirBrowseMcp(windsurfConfig),
      rulesSupported: true,
      ...windsurfRulesInfo,
      configPath: windsurfConfig,
      rulesPath: windsurfRules,
    },
    {
      id: 'claude-desktop',
      name: 'Claude Desktop',
      region: 'global',
      category: 'desktop',
      detected:
        fs.existsSync(claudeDesktopDir) ||
        fs.existsSync(claudeDesktopConfig) ||
        macAppExists('Claude.app', checkSystemApps, platform),
      mcpInstalled: hasJsonAirBrowseMcp(claudeDesktopConfig),
      rulesSupported: false,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath: claudeDesktopConfig,
    },
    {
      id: 'kiro',
      name: 'Kiro',
      region: 'global',
      category: 'ide-cli',
      detected:
        fs.existsSync(kiroDir) ||
        fs.existsSync(kiroConfig) ||
        (checkSystemApps && commandExists('kiro')) ||
        macAppExists('Kiro.app', checkSystemApps, platform),
      mcpInstalled: hasJsonAirBrowseMcp(kiroConfig),
      rulesSupported: false,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath: kiroConfig,
    },
    {
      id: 'zed',
      name: 'Zed',
      region: 'global',
      category: 'ide',
      detected:
        fs.existsSync(zedDir) ||
        fs.existsSync(zedConfig) ||
        (checkSystemApps && commandExists('zed')) ||
        macAppExists('Zed.app', checkSystemApps, platform),
      mcpInstalled: hasJsonAirBrowseMcp(zedConfig, 'context_servers'),
      rulesSupported: false,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath: zedConfig,
    },
    {
      id: 'vscode-copilot',
      name: 'VS Code Copilot',
      region: 'global',
      category: 'ide',
      detected: (checkSystemApps && commandExists('code')) || fs.existsSync(vsCodeUserDir),
      mcpInstalled: hasJsonAirBrowseMcp(vscodeMcpConfig, 'servers'),
      rulesSupported: false,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath: vscodeMcpConfig,
    },
    {
      id: 'cline',
      name: 'Cline (VS Code)',
      region: 'global',
      category: 'ide',
      detected: fs.existsSync(clineDir) || fs.existsSync(clineConfig),
      mcpInstalled: hasJsonAirBrowseMcp(clineConfig),
      rulesSupported: false,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath: clineConfig,
    },
    {
      id: 'roo-code',
      name: 'Roo Code (VS Code)',
      region: 'global',
      category: 'ide',
      detected: fs.existsSync(rooDir) || fs.existsSync(rooConfig),
      mcpInstalled: hasJsonAirBrowseMcp(rooConfig),
      rulesSupported: false,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath: rooConfig,
    },
    {
      id: 'trae',
      name: 'TRAE',
      region: 'cn',
      category: 'ide',
      detected:
        fs.existsSync(traeDir) ||
        fs.existsSync(traeConfig) ||
        fs.existsSync(traeAppSupport) ||
        macAppExists('Trae.app', checkSystemApps, platform),
      mcpInstalled: hasJsonAirBrowseMcp(traeConfig),
      rulesSupported: false,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath: traeConfig,
    },
    {
      id: 'qoder',
      name: 'Qoder',
      region: 'cn',
      category: 'ide-cli',
      detected:
        fs.existsSync(qoderDir) ||
        fs.existsSync(qoderConfig) ||
        fs.existsSync(qoderAppSupport) ||
        (checkSystemApps && commandExists('qoder')) ||
        macAppExists('Qoder.app', checkSystemApps, platform),
      mcpInstalled: hasJsonAirBrowseMcp(qoderConfig),
      rulesSupported: false,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath: qoderConfig,
    },
    {
      id: 'codebuddy',
      name: 'CodeBuddy / WorkBuddy',
      region: 'cn',
      category: 'ide-cli',
      detected:
        fs.existsSync(codebuddyDir) ||
        fs.existsSync(path.join(homeDir, '.codebuddy.json')) ||
        (checkSystemApps && commandExists('codebuddy')),
      mcpInstalled: codebuddyCandidates.some((candidate) => hasJsonAirBrowseMcp(candidate)),
      rulesSupported: false,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath: codebuddyConfig,
    },
    {
      id: 'lingma',
      name: 'Lingma (Qoder CN)',
      nameZh: '通义灵码',
      region: 'cn',
      category: 'ide',
      detected: fs.existsSync(lingmaDir) || fs.existsSync(lingmaConfig),
      mcpInstalled: hasJsonAirBrowseMcp(lingmaConfig),
      rulesSupported: false,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath: lingmaConfig,
    },
  ];
}

export function installAgentIntegration(options: {
  agent: SupportedAgentId;
  includeRules?: boolean;
  lang?: ResolvedLang;
  homeDir?: string;
  launchSpec?: McpLaunchSpec;
  platform?: NodeJS.Platform;
  appData?: string;
  xdgConfigHome?: string;
}): AgentInstallResult {
  const homeDir = options.homeDir ?? os.homedir();
  const platform = options.platform ?? process.platform;
  const lang: ResolvedLang = options.lang ?? 'en';
  const includeRules = options.includeRules !== false;
  const launchSpec = options.launchSpec ?? resolveMcpLaunchSpec({ platform });
  const vsCodeUserDir = resolveVsCodeUserDir(homeDir, platform, options.appData);
  const backupPaths: string[] = [];

  if (options.agent === 'claude-code') {
    const configPath = path.join(homeDir, '.claude.json');
    const rulesPath = path.join(homeDir, '.claude', 'CLAUDE.md');
    const mcpRes = upsertJsonMcp(configPath, launchSpec);
    if (mcpRes.backupPath) backupPaths.push(mcpRes.backupPath);
    if (includeRules) {
      const rRes = upsertRulesFile(rulesPath, lang);
      if (rRes.backupPath) backupPaths.push(rRes.backupPath);
    }
    const rulesInfo = inspectRulesStatus(rulesPath, true);
    return {
      agent: 'claude-code',
      mcpInstalled: true,
      rulesInstalled: rulesInfo.rulesInstalled,
      rulesStatus: rulesInfo.rulesStatus,
      configPath,
      rulesPath,
      backupPaths,
    };
  }

  if (options.agent === 'codex') {
    const configPath = path.join(homeDir, '.codex', 'config.toml');
    const rulesPath = path.join(homeDir, '.codex', 'AGENTS.md');
    const mcpRes = upsertCodexTomlMcp(configPath, launchSpec);
    if (mcpRes.backupPath) backupPaths.push(mcpRes.backupPath);
    if (includeRules) {
      const rRes = upsertRulesFile(rulesPath, lang);
      if (rRes.backupPath) backupPaths.push(rRes.backupPath);
    }
    const rulesInfo = inspectRulesStatus(rulesPath, true);
    return {
      agent: 'codex',
      mcpInstalled: true,
      rulesInstalled: rulesInfo.rulesInstalled,
      rulesStatus: rulesInfo.rulesStatus,
      configPath,
      rulesPath,
      backupPaths,
    };
  }

  if (options.agent === 'windsurf') {
    const windsurfDir = path.join(homeDir, '.codeium', 'windsurf');
    const configPath = path.join(windsurfDir, 'mcp_config.json');
    const rulesPath = path.join(windsurfDir, 'memories', 'global_rules.md');
    const mcpRes = upsertJsonMcp(configPath, launchSpec);
    if (mcpRes.backupPath) backupPaths.push(mcpRes.backupPath);
    if (includeRules) {
      const rRes = upsertRulesFile(rulesPath, lang);
      if (rRes.backupPath) backupPaths.push(rRes.backupPath);
    }
    const rulesInfo = inspectRulesStatus(rulesPath, true);
    return {
      agent: 'windsurf',
      mcpInstalled: true,
      rulesInstalled: rulesInfo.rulesInstalled,
      rulesStatus: rulesInfo.rulesStatus,
      configPath,
      rulesPath,
      backupPaths,
    };
  }

  if (options.agent === 'antigravity') {
    const configPath = path.join(homeDir, '.gemini', 'config', 'mcp_config.json');
    const mcpRes = upsertJsonMcp(configPath, launchSpec);
    if (mcpRes.backupPath) backupPaths.push(mcpRes.backupPath);
    return {
      agent: 'antigravity',
      mcpInstalled: true,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath,
      backupPaths,
    };
  }

  if (options.agent === 'claude-desktop') {
    const configPath = path.join(
      resolveClaudeDesktopConfigDir(homeDir, platform, options.appData),
      'claude_desktop_config.json'
    );
    const mcpRes = upsertJsonMcp(configPath, launchSpec);
    if (mcpRes.backupPath) backupPaths.push(mcpRes.backupPath);
    return {
      agent: 'claude-desktop',
      mcpInstalled: true,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath,
      backupPaths,
    };
  }

  if (options.agent === 'kiro') {
    const configPath = path.join(homeDir, '.kiro', 'settings', 'mcp.json');
    const mcpRes = upsertJsonMcp(configPath, launchSpec);
    if (mcpRes.backupPath) backupPaths.push(mcpRes.backupPath);
    return {
      agent: 'kiro',
      mcpInstalled: true,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath,
      backupPaths,
    };
  }

  if (options.agent === 'zed') {
    const configPath = path.join(
      resolveZedConfigDir(homeDir, platform, options.appData, options.xdgConfigHome),
      'settings.json'
    );
    const mcpRes = upsertJsonMcp(configPath, launchSpec, { rootKey: 'context_servers' });
    if (mcpRes.backupPath) backupPaths.push(mcpRes.backupPath);
    return {
      agent: 'zed',
      mcpInstalled: true,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath,
      backupPaths,
    };
  }

  if (options.agent === 'trae') {
    const configPath = path.join(homeDir, '.trae', 'mcp.json');
    const mcpRes = upsertJsonMcp(configPath, launchSpec);
    if (mcpRes.backupPath) backupPaths.push(mcpRes.backupPath);
    return {
      agent: 'trae',
      mcpInstalled: true,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath,
      backupPaths,
    };
  }

  if (options.agent === 'qoder') {
    const configPath = path.join(homeDir, '.qoder', 'settings.json');
    const mcpRes = upsertJsonMcp(configPath, launchSpec);
    if (mcpRes.backupPath) backupPaths.push(mcpRes.backupPath);
    return {
      agent: 'qoder',
      mcpInstalled: true,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath,
      backupPaths,
    };
  }

  if (options.agent === 'codebuddy') {
    const configPath = resolveCodeBuddyConfigPath(homeDir);
    const mcpRes = upsertJsonMcp(configPath, launchSpec, { includeStdioType: true });
    if (mcpRes.backupPath) backupPaths.push(mcpRes.backupPath);
    return {
      agent: 'codebuddy',
      mcpInstalled: true,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath,
      backupPaths,
    };
  }

  if (options.agent === 'lingma') {
    const configPath = path.join(homeDir, '.lingma', 'settings.json');
    const mcpRes = upsertJsonMcp(configPath, launchSpec);
    if (mcpRes.backupPath) backupPaths.push(mcpRes.backupPath);
    return {
      agent: 'lingma',
      mcpInstalled: true,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath,
      backupPaths,
    };
  }

  if (options.agent === 'cline') {
    const configPath = path.join(vsCodeUserDir, 'globalStorage', 'saoudrizwan.claude-dev', 'settings', 'cline_mcp_settings.json');
    const mcpRes = upsertJsonMcp(configPath, launchSpec);
    if (mcpRes.backupPath) backupPaths.push(mcpRes.backupPath);
    return {
      agent: 'cline',
      mcpInstalled: true,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath,
      backupPaths,
    };
  }

  if (options.agent === 'roo-code') {
    const configPath = path.join(vsCodeUserDir, 'globalStorage', 'rooveterinaryinc.roo-cline', 'settings', 'mcp_settings.json');
    const mcpRes = upsertJsonMcp(configPath, launchSpec);
    if (mcpRes.backupPath) backupPaths.push(mcpRes.backupPath);
    return {
      agent: 'roo-code',
      mcpInstalled: true,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath,
      backupPaths,
    };
  }

  if (options.agent === 'vscode-copilot') {
    const configPath = path.join(vsCodeUserDir, 'mcp.json');
    const mcpRes = upsertJsonMcp(configPath, launchSpec, { rootKey: 'servers', includeStdioType: true });
    if (mcpRes.backupPath) backupPaths.push(mcpRes.backupPath);
    return {
      agent: 'vscode-copilot',
      mcpInstalled: true,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath,
      backupPaths,
    };
  }

  const configPath = path.join(homeDir, '.cursor', 'mcp.json');
  const mcpRes = upsertJsonMcp(configPath, launchSpec);
  if (mcpRes.backupPath) backupPaths.push(mcpRes.backupPath);
  return {
    agent: 'cursor',
    mcpInstalled: true,
    rulesInstalled: false,
    rulesStatus: 'unsupported',
    configPath,
    backupPaths,
  };
}

/**
 * Self-heal installed AI client configs that captured a versioned pnpm store path
 * (e.g. `.pnpm/@aquelity+airbrowse@1.1.0/...`), which breaks after pnpm global upgrades.
 */
export function repairStalePnpmAgentConfigs(options?: {
  homeDir?: string;
  platform?: NodeJS.Platform;
  appData?: string;
  xdgConfigHome?: string;
  launchSpec?: McpLaunchSpec;
}): SupportedAgentId[] {
  const homeDir = options?.homeDir ?? os.homedir();
  const platform = options?.platform ?? process.platform;
  const launchSpec = options?.launchSpec ?? resolveMcpLaunchSpec({ platform });
  const agents = inspectLocalAgents(homeDir, {
    platform,
    appData: options?.appData,
    xdgConfigHome: options?.xdgConfigHome,
    checkSystemApps: false,
  });
  const repaired: SupportedAgentId[] = [];
  for (const agent of agents) {
    if (!agent.mcpInstalled || !agent.configPath) continue;
    const raw = readTextSafe(agent.configPath);
    if (!raw || !STALE_PNPM_AIRBROWSE_RE.test(raw)) continue;
    try {
      installAgentIntegration({
        agent: agent.id,
        includeRules: false,
        homeDir,
        platform,
        appData: options?.appData,
        xdgConfigHome: options?.xdgConfigHome,
        launchSpec,
      });
      repaired.push(agent.id);
    } catch {
      // Never fail startup or upgrade if a user config file is malformed or read-only
    }
  }
  return repaired;
}
