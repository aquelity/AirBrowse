import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { inspectLocalAgents, installAgentIntegration, resolveMcpLaunchSpec } from './agent-setup.js';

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
});
