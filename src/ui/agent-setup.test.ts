import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  inspectLocalAgents,
  installAgentIntegration,
  parseJsonc,
  repairStalePnpmAgentConfigs,
  resolveMcpLaunchSpec,
  sortAgentsForDisplay,
  SUPPORTED_AGENT_IDS,
} from './agent-setup.js';

const tempDirs: string[] = [];

function createTempHome(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'airbrowse-agent-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('agent one-click setup', () => {
  it('resolves local node + entry path for installed packages and npx.cmd on Windows cache', () => {
    const dir = createTempHome();
    const fakeEntry = path.join(dir, 'dist', 'index.js');
    fs.mkdirSync(path.dirname(fakeEntry), { recursive: true });
    fs.writeFileSync(fakeEntry, '// entry', 'utf-8');

    const localSpec = resolveMcpLaunchSpec({
      platform: 'win32',
      nodePath: 'D:\\Devenv\\nodejs\\node.exe',
      cliEntryPath: fakeEntry,
    });
    expect(localSpec).toEqual({
      command: 'D:\\Devenv\\nodejs\\node.exe',
      args: [fakeEntry],
    });

    const npxSpecWin = resolveMcpLaunchSpec({
      platform: 'win32',
      nodePath: 'D:\\Devenv\\nodejs\\node.exe',
      cliEntryPath: 'C:\\Users\\demo\\AppData\\Local\\npm-cache\\_npx\\123\\node_modules\\@aquelity\\airbrowse\\dist\\index.js',
    });
    expect(npxSpecWin).toEqual({
      command: 'npx.cmd',
      args: ['-y', '@aquelity/airbrowse'],
    });
  });

  it('installs Claude Code MCP and idempotent CLAUDE.md rules', () => {
    const home = createTempHome();
    const res = installAgentIntegration({
      agent: 'claude-code',
      includeRules: true,
      lang: 'zh-CN',
      homeDir: home,
      launchSpec: { command: '/usr/local/bin/node', args: ['/app/dist/index.js'] },
    });

    expect(res.mcpInstalled).toBe(true);
    expect(res.rulesInstalled).toBe(true);
    expect(res.rulesStatus).toBe('current');
    const json = JSON.parse(fs.readFileSync(path.join(home, '.claude.json'), 'utf-8'));
    expect(json.mcpServers.airbrowse.command).toBe('/usr/local/bin/node');
    expect(json.mcpServers.airbrowse.args).toEqual(['/app/dist/index.js']);
    const rules = fs.readFileSync(path.join(home, '.claude', 'CLAUDE.md'), 'utf-8');
    expect(rules).toContain('<!-- airbrowse:rules:start -->');
    expect(rules).toContain('<!-- airbrowse:rules:v2 -->');

    // Second run stays idempotent without duplicating the block
    installAgentIntegration({ agent: 'claude-code', includeRules: true, lang: 'en', homeDir: home });
    const rulesAfter = fs.readFileSync(path.join(home, '.claude', 'CLAUDE.md'), 'utf-8');
    expect(rulesAfter.split('<!-- airbrowse:rules:start -->').length).toBe(2);

    const status = inspectLocalAgents(home).find((a) => a.id === 'claude-code');
    expect(status?.mcpInstalled).toBe(true);
    expect(status?.rulesInstalled).toBe(true);
    expect(status?.rulesStatus).toBe('current');
  });

  it('installs and updates Codex TOML entry while preserving other sections', () => {
    const home = createTempHome();
    fs.mkdirSync(path.join(home, '.codex'), { recursive: true });
    fs.writeFileSync(
      path.join(home, '.codex', 'config.toml'),
      [
        'model = "gpt-5"',
        '',
        '[mcp_servers.airbrowse]',
        'command = "npx"',
        'args = ["-y", "@aquelity/airbrowse"]',
        'enabled = true',
        '',
        '[mcp_servers.airbrowse.env]',
        'CUSTOM_FLAG = "1"',
        '',
      ].join('\n'),
      'utf-8'
    );

    const res = installAgentIntegration({
      agent: 'codex',
      includeRules: true,
      lang: 'en',
      homeDir: home,
      launchSpec: {
        command: 'D:\\Devenv\\nodejs\\node.exe',
        args: ['D:\\Project\\1项目池\\smartbrowse\\node_modules\\@aquelity\\airbrowse\\dist\\index.js'],
      },
    });
    expect(res.mcpInstalled).toBe(true);
    expect(res.rulesInstalled).toBe(true);
    expect(res.backupPaths.length).toBe(1);

    const toml = fs.readFileSync(path.join(home, '.codex', 'config.toml'), 'utf-8');
    expect(toml).toContain('model = "gpt-5"');
    expect(toml).toContain('command = "D:\\\\Devenv\\\\nodejs\\\\node.exe"');
    expect(toml).toContain('args = ["D:\\\\Project\\\\1项目池\\\\smartbrowse\\\\node_modules\\\\@aquelity\\\\airbrowse\\\\dist\\\\index.js"]');
    expect(toml).toContain('enabled = true');
    expect(toml).toContain('[mcp_servers.airbrowse.env]');
    expect(toml).toContain('CUSTOM_FLAG = "1"');
  });

  it('refuses to corrupt inline mcp_servers TOML table and detects existing inline airbrowse entry', () => {
    const home = createTempHome();
    fs.mkdirSync(path.join(home, '.codex'), { recursive: true });
    const configPath = path.join(home, '.codex', 'config.toml');
    const original = 'mcp_servers = { airbrowse = { command = "node" } }\n';
    fs.writeFileSync(configPath, original, 'utf-8');

    const agents = inspectLocalAgents(home);
    const codex = agents.find((a) => a.id === 'codex');
    expect(codex?.mcpInstalled).toBe(true);

    expect(() =>
      installAgentIntegration({
        agent: 'codex',
        includeRules: false,
        lang: 'en',
        homeDir: home,
        launchSpec: { command: 'node', args: ['/tmp/dist/index.js'] },
      })
    ).toThrow(/Inline "mcp_servers = \{ \.\.\. \}" table detected/i);

    expect(fs.readFileSync(configPath, 'utf-8')).toBe(original);
  });

  it('installs Windsurf MCP + versioned global_rules.md and detects outdated legacy v1 rules', () => {
    const home = createTempHome();
    const rulesPath = path.join(home, '.claude', 'CLAUDE.md');
    fs.mkdirSync(path.dirname(rulesPath), { recursive: true });
    fs.writeFileSync(
      rulesPath,
      '<!-- airbrowse:rules:start -->\n## Old Rules\n<!-- airbrowse:rules:end -->\n',
      'utf-8'
    );

    const beforeClaude = inspectLocalAgents(home).find((a) => a.id === 'claude-code');
    expect(beforeClaude?.rulesInstalled).toBe(true);
    expect(beforeClaude?.rulesStatus).toBe('outdated');
    expect(beforeClaude?.rulesVersion).toBe(1);

    installAgentIntegration({
      agent: 'claude-code',
      includeRules: true,
      lang: 'zh-CN',
      homeDir: home,
      launchSpec: { command: 'node', args: ['/app/dist/index.js'] },
    });

    const afterClaude = inspectLocalAgents(home).find((a) => a.id === 'claude-code');
    expect(afterClaude?.rulesStatus).toBe('current');
    expect(afterClaude?.rulesVersion).toBe(2);

    const windsurfRes = installAgentIntegration({
      agent: 'windsurf',
      includeRules: true,
      lang: 'en',
      homeDir: home,
      launchSpec: { command: 'node', args: ['/app/dist/index.js'] },
    });
    expect(windsurfRes.mcpInstalled).toBe(true);
    expect(windsurfRes.rulesInstalled).toBe(true);
    expect(windsurfRes.rulesStatus).toBe('current');
    const windsurfJson = JSON.parse(
      fs.readFileSync(path.join(home, '.codeium', 'windsurf', 'mcp_config.json'), 'utf-8')
    );
    expect(windsurfJson.mcpServers.airbrowse.command).toBe('node');
    const windsurfStatus = inspectLocalAgents(home).find((a) => a.id === 'windsurf');
    expect(windsurfStatus?.mcpInstalled).toBe(true);
    expect(windsurfStatus?.rulesStatus).toBe('current');
  });

  it('installs Cline, Roo Code, and VS Code Copilot (servers schema) across platforms', () => {
    const home = createTempHome();
    const spec = { command: '/usr/local/bin/node', args: ['/app/dist/index.js'] };

    const clineRes = installAgentIntegration({
      agent: 'cline',
      homeDir: home,
      platform: 'darwin',
      launchSpec: spec,
    });
    expect(clineRes.mcpInstalled).toBe(true);
    expect(clineRes.configPath).toContain(path.join('Library', 'Application Support', 'Code', 'User'));

    const rooRes = installAgentIntegration({
      agent: 'roo-code',
      homeDir: home,
      platform: 'linux',
      launchSpec: spec,
    });
    expect(rooRes.mcpInstalled).toBe(true);
    expect(rooRes.configPath).toContain(path.join('.config', 'Code', 'User'));

    const copilotRes = installAgentIntegration({
      agent: 'vscode-copilot',
      homeDir: home,
      platform: 'darwin',
      launchSpec: spec,
    });
    expect(copilotRes.mcpInstalled).toBe(true);
    const copilotJson = JSON.parse(fs.readFileSync(copilotRes.configPath, 'utf-8'));
    expect(copilotJson.servers.airbrowse).toEqual({
      type: 'stdio',
      command: '/usr/local/bin/node',
      args: ['/app/dist/index.js'],
    });

    const darwinAgents = inspectLocalAgents(home, { platform: 'darwin' });
    expect(darwinAgents.find((a) => a.id === 'cline')?.mcpInstalled).toBe(true);
    expect(darwinAgents.find((a) => a.id === 'vscode-copilot')?.mcpInstalled).toBe(true);
    const linuxAgents = inspectLocalAgents(home, { platform: 'linux' });
    expect(linuxAgents.find((a) => a.id === 'roo-code')?.mcpInstalled).toBe(true);
  });

  it('parses JSONC comments and trailing commas without corrupting double-slash inside strings', () => {
    const parsed = parseJsonc(`{
      // line comment
      "endpoint": "local://host//keep",
      /* block
         comment */
      "context_servers": {
        "other": { "command": "demo", },
      },
    }`) as Record<string, unknown>;
    expect(parsed.endpoint).toBe('local://host//keep');
    expect(parsed.context_servers).toEqual({ other: { command: 'demo' } });
  });

  it('installs and detects the 8 new non-CLI AI clients including Zed context_servers and CodeBuddy fallback', () => {
    const home = createTempHome();
    const spec = { command: '/usr/local/bin/node', args: ['/app/dist/index.js'] };

    expect(SUPPORTED_AGENT_IDS).toHaveLength(15);

    const zedSettings = path.join(home, '.config', 'zed', 'settings.json');
    fs.mkdirSync(path.dirname(zedSettings), { recursive: true });
    fs.writeFileSync(zedSettings, '{\n  // Zed user settings\n  "theme": "One Dark",\n}\n', 'utf-8');

    const legacyCodeBuddy = path.join(home, '.codebuddy', 'mcp.json');
    fs.mkdirSync(path.dirname(legacyCodeBuddy), { recursive: true });
    fs.writeFileSync(legacyCodeBuddy, '{\n  // Existing CodeBuddy config\n  "mcpServers": {},\n}\n', 'utf-8');

    const targets = [
      'antigravity',
      'kiro',
      'trae',
      'qoder',
      'lingma',
      'codebuddy',
      'claude-desktop',
      'zed',
    ] as const;

    for (const agent of targets) {
      const res = installAgentIntegration({
        agent,
        homeDir: home,
        platform: 'linux',
        launchSpec: spec,
      });
      expect(res.mcpInstalled).toBe(true);
      expect(fs.existsSync(res.configPath)).toBe(true);
    }

    const zedJson = JSON.parse(fs.readFileSync(zedSettings, 'utf-8'));
    expect(zedJson.theme).toBe('One Dark');
    expect(zedJson.context_servers.airbrowse).toEqual(spec);

    const cbJson = JSON.parse(fs.readFileSync(legacyCodeBuddy, 'utf-8'));
    expect(cbJson.mcpServers.airbrowse).toEqual({ type: 'stdio', ...spec });

    expect(JSON.parse(fs.readFileSync(path.join(home, '.gemini', 'config', 'mcp_config.json'), 'utf-8')).mcpServers.airbrowse).toEqual(spec);
    expect(JSON.parse(fs.readFileSync(path.join(home, '.kiro', 'settings', 'mcp.json'), 'utf-8')).mcpServers.airbrowse).toEqual(spec);
    expect(JSON.parse(fs.readFileSync(path.join(home, '.trae', 'mcp.json'), 'utf-8')).mcpServers.airbrowse).toEqual(spec);
    expect(JSON.parse(fs.readFileSync(path.join(home, '.qoder', 'settings.json'), 'utf-8')).mcpServers.airbrowse).toEqual(spec);
    expect(JSON.parse(fs.readFileSync(path.join(home, '.lingma', 'settings.json'), 'utf-8')).mcpServers.airbrowse).toEqual(spec);
    expect(JSON.parse(fs.readFileSync(path.join(home, '.config', 'Claude', 'claude_desktop_config.json'), 'utf-8')).mcpServers.airbrowse).toEqual(spec);

    const inspected = inspectLocalAgents(home, { platform: 'linux', checkSystemApps: false });
    for (const agent of targets) {
      const item = inspected.find((a) => a.id === agent);
      expect(item?.detected).toBe(true);
      expect(item?.mcpInstalled).toBe(true);
    }
  });

  it('sorts agents with detected/installed first, then language-preferred region order', () => {
    const home = createTempHome();
    fs.mkdirSync(path.join(home, '.cursor'), { recursive: true });
    fs.mkdirSync(path.join(home, '.trae'), { recursive: true });

    const agents = inspectLocalAgents(home, { platform: 'linux', checkSystemApps: false });

    const zhSorted = sortAgentsForDisplay(agents, 'zh-CN');
    expect(zhSorted.slice(0, 2).map((a) => a.id)).toEqual(['trae', 'cursor']);
    expect(zhSorted.slice(2, 5).map((a) => a.id)).toEqual(['qoder', 'codebuddy', 'lingma']);
    expect(zhSorted[5].region).toBe('global');

    const enSorted = sortAgentsForDisplay(agents, 'en');
    expect(enSorted.slice(0, 2).map((a) => a.id)).toEqual(['cursor', 'trae']);
    expect(enSorted[2].region).toBe('global');
    expect(enSorted.slice(-3).map((a) => a.id)).toEqual(['qoder', 'codebuddy', 'lingma']);
  });

  it('normalizes versioned pnpm store paths in resolveMcpLaunchSpec and repairs stale client configs', () => {
    const root = createTempHome();
    const pnpmVersionedEntry = path.join(
      root,
      'global',
      '5',
      '.pnpm',
      '@aquelity+airbrowse@1.2.0',
      'node_modules',
      '@aquelity',
      'airbrowse',
      'dist',
      'index.js'
    );
    const stableEntry = path.join(
      root,
      'global',
      '5',
      'node_modules',
      '@aquelity',
      'airbrowse',
      'dist',
      'index.js'
    );
    fs.mkdirSync(path.dirname(pnpmVersionedEntry), { recursive: true });
    fs.mkdirSync(path.dirname(stableEntry), { recursive: true });
    fs.writeFileSync(pnpmVersionedEntry, '// versioned', 'utf-8');
    fs.writeFileSync(stableEntry, '// stable', 'utf-8');

    const resolved = resolveMcpLaunchSpec({
      platform: 'darwin',
      nodePath: '/usr/local/bin/node',
      cliEntryPath: pnpmVersionedEntry,
    });
    expect(resolved).toEqual({
      command: '/usr/local/bin/node',
      args: [stableEntry],
    });

    const home = createTempHome();
    fs.mkdirSync(path.join(home, '.codex'), { recursive: true });
    fs.writeFileSync(
      path.join(home, '.codex', 'config.toml'),
      [
        '[mcp_servers.airbrowse]',
        'command = "/usr/local/bin/node"',
        `args = [${JSON.stringify(pnpmVersionedEntry.replace('1.2.0', '1.1.0'))}]`,
        'enabled = true',
        '',
      ].join('\n'),
      'utf-8'
    );
    fs.mkdirSync(path.join(home, '.cursor'), { recursive: true });
    fs.writeFileSync(
      path.join(home, '.cursor', 'mcp.json'),
      JSON.stringify({
        mcpServers: {
          airbrowse: {
            command: '/usr/local/bin/node',
            args: ['/already/stable/dist/index.js'],
          },
        },
      }),
      'utf-8'
    );

    const repaired = repairStalePnpmAgentConfigs({
      homeDir: home,
      platform: 'darwin',
      launchSpec: resolved,
    });
    expect(repaired).toEqual(['codex']);

    const codexToml = fs.readFileSync(path.join(home, '.codex', 'config.toml'), 'utf-8');
    expect(codexToml).toContain(stableEntry);
    expect(codexToml).not.toContain('.pnpm');

    const cursorJson = JSON.parse(fs.readFileSync(path.join(home, '.cursor', 'mcp.json'), 'utf-8'));
    expect(cursorJson.mcpServers.airbrowse.args).toEqual(['/already/stable/dist/index.js']);

    // Windows TOML/JSON files escape backslashes as \\ (e.g. D:\\...\\.pnpm\\@aquelity+airbrowse@1.1.0\\...)
    const winHome = createTempHome();
    fs.mkdirSync(path.join(winHome, '.codex'), { recursive: true });
    fs.writeFileSync(
      path.join(winHome, '.codex', 'config.toml'),
      [
        '[mcp_servers.airbrowse]',
        'command = "D:\\\\Devenv\\\\nodejs\\\\node.exe"',
        'args = ["D:\\\\Devenv\\\\pnpm-global\\\\global\\\\5\\\\.pnpm\\\\@aquelity+airbrowse@1.1.0\\\\node_modules\\\\@aquelity\\\\airbrowse\\\\dist\\\\index.js"]',
        'enabled = true',
        '',
      ].join('\r\n'),
      'utf-8'
    );
    const winStable = 'D:\\Devenv\\pnpm-global\\global\\5\\node_modules\\@aquelity\\airbrowse\\dist\\index.js';
    const winRepaired = repairStalePnpmAgentConfigs({
      homeDir: winHome,
      platform: 'win32',
      launchSpec: { command: 'D:\\Devenv\\nodejs\\node.exe', args: [winStable] },
    });
    expect(winRepaired).toEqual(['codex']);
    const winCodexToml = fs.readFileSync(path.join(winHome, '.codex', 'config.toml'), 'utf-8');
    expect(winCodexToml).toContain(JSON.stringify(winStable));
    expect(winCodexToml).not.toContain('.pnpm');
  });
});
