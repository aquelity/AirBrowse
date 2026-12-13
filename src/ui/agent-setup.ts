import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ResolvedLang } from '../config/index.js';

export interface McpLaunchSpec {
  command: string;
  args: string[];
}

export function resolveMcpLaunchSpec(options?: {
  platform?: NodeJS.Platform;
  nodePath?: string;
  cliEntryPath?: string;
}): McpLaunchSpec {
  const platform = options?.platform ?? process.platform;
  const nodePath = options?.nodePath ?? process.execPath;
  const cliEntryPath =
    options?.cliEntryPath ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'index.js');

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
  | 'windsurf'
  | 'cline'
  | 'roo-code'
  | 'vscode-copilot';

export const SUPPORTED_AGENT_IDS: readonly SupportedAgentId[] = [
  'claude-code',
  'codex',
  'cursor',
  'windsurf',
  'cline',
  'roo-code',
  'vscode-copilot',
] as const;

export type RulesStatus = 'current' | 'outdated' | 'missing' | 'unsupported';

export const CURRENT_RULES_VERSION = 2;

export interface AgentIntegrationStatus {
  id: SupportedAgentId;
  name: string;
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

export function resolveVsCodeUserDir(
  homeDir: string,
  platform: NodeJS.Platform = process.platform,
  appData?: string
): string {
  if (platform === 'darwin') {
    return path.join(homeDir, 'Library', 'Application Support', 'Code', 'User');
  }
  if (platform === 'win32') {
    const base = appData || process.env.APPDATA || path.join(homeDir, 'AppData', 'Roaming');
    return path.join(base, 'Code', 'User');
  }
  return path.join(homeDir, '.config', 'Code', 'User');
}

function readTextSafe(filePath: string): string | null {
  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch {
    return null;
  }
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

function hasJsonAirBrowseMcp(filePath: string, rootKey: 'mcpServers' | 'servers' = 'mcpServers'): boolean {
  const raw = readTextSafe(filePath);
  if (!raw) return false;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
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
  options?: { rootKey?: 'mcpServers' | 'servers'; includeStdioType?: boolean }
): { backupPath: string | null } {
  const rootKey = options?.rootKey ?? 'mcpServers';
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const existing = readTextSafe(filePath);
  let root: Record<string, unknown> = {};
  if (existing && existing.trim()) {
    try {
      const parsed = JSON.parse(existing);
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

export function inspectLocalAgents(
  homeDir: string = os.homedir(),
  options?: { platform?: NodeJS.Platform; appData?: string }
): AgentIntegrationStatus[] {
  const vsCodeUserDir = resolveVsCodeUserDir(homeDir, options?.platform, options?.appData);

  const claudeConfig = path.join(homeDir, '.claude.json');
  const claudeRules = path.join(homeDir, '.claude', 'CLAUDE.md');
  const claudeRulesInfo = inspectRulesStatus(claudeRules, true);

  const codexConfig = path.join(homeDir, '.codex', 'config.toml');
  const codexRules = path.join(homeDir, '.codex', 'AGENTS.md');
  const codexRulesInfo = inspectRulesStatus(codexRules, true);

  const cursorConfig = path.join(homeDir, '.cursor', 'mcp.json');

  const windsurfDir = path.join(homeDir, '.codeium', 'windsurf');
  const windsurfConfig = path.join(windsurfDir, 'mcp_config.json');
  const windsurfRules = path.join(windsurfDir, 'memories', 'global_rules.md');
  const windsurfRulesInfo = inspectRulesStatus(windsurfRules, true);

  const clineDir = path.join(vsCodeUserDir, 'globalStorage', 'saoudrizwan.claude-dev');
  const clineConfig = path.join(clineDir, 'settings', 'cline_mcp_settings.json');

  const rooDir = path.join(vsCodeUserDir, 'globalStorage', 'rooveterinaryinc.roo-cline');
  const rooConfig = path.join(rooDir, 'settings', 'mcp_settings.json');

  const vscodeMcpConfig = path.join(vsCodeUserDir, 'mcp.json');

  return [
    {
      id: 'claude-code',
      name: 'Claude Code',
      detected: commandExists('claude') || fs.existsSync(claudeConfig) || fs.existsSync(path.join(homeDir, '.claude')),
      mcpInstalled: hasJsonAirBrowseMcp(claudeConfig),
      rulesSupported: true,
      ...claudeRulesInfo,
      configPath: claudeConfig,
      rulesPath: claudeRules,
    },
    {
      id: 'codex',
      name: 'Codex',
      detected: commandExists('codex') || fs.existsSync(codexConfig) || fs.existsSync(path.join(homeDir, '.codex')),
      mcpInstalled: hasTomlAirBrowseMcp(codexConfig),
      rulesSupported: true,
      ...codexRulesInfo,
      configPath: codexConfig,
      rulesPath: codexRules,
    },
    {
      id: 'cursor',
      name: 'Cursor',
      detected: fs.existsSync(path.join(homeDir, '.cursor')),
      mcpInstalled: hasJsonAirBrowseMcp(cursorConfig),
      rulesSupported: false,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath: cursorConfig,
    },
    {
      id: 'windsurf',
      name: 'Windsurf',
      detected: fs.existsSync(windsurfDir) || fs.existsSync(windsurfConfig),
      mcpInstalled: hasJsonAirBrowseMcp(windsurfConfig),
      rulesSupported: true,
      ...windsurfRulesInfo,
      configPath: windsurfConfig,
      rulesPath: windsurfRules,
    },
    {
      id: 'cline',
      name: 'Cline (VS Code)',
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
      detected: fs.existsSync(rooDir) || fs.existsSync(rooConfig),
      mcpInstalled: hasJsonAirBrowseMcp(rooConfig),
      rulesSupported: false,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath: rooConfig,
    },
    {
      id: 'vscode-copilot',
      name: 'VS Code Copilot',
      detected: commandExists('code') || fs.existsSync(vsCodeUserDir),
      mcpInstalled: hasJsonAirBrowseMcp(vscodeMcpConfig, 'servers'),
      rulesSupported: false,
      rulesInstalled: false,
      rulesStatus: 'unsupported',
      configPath: vscodeMcpConfig,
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
}): AgentInstallResult {
  const homeDir = options.homeDir ?? os.homedir();
  const lang: ResolvedLang = options.lang ?? 'en';
  const includeRules = options.includeRules !== false;
  const launchSpec = options.launchSpec ?? resolveMcpLaunchSpec({ platform: options.platform });
  const vsCodeUserDir = resolveVsCodeUserDir(homeDir, options.platform, options.appData);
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
