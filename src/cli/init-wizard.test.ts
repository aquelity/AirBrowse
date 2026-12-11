import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { loadConfig } from '../config/index.js';
import { runInitWizard } from './init-wizard.js';

const tempDirs: string[] = [];

function createTempHome(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'airbrowse-wizard-'));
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

function createMockIO(answers: string[]) {
  const queue = [...answers];
  const lines: string[] = [];
  const prompts: string[] = [];
  return {
    lines,
    prompts,
    io: {
      ask: async (prompt: string) => {
        prompts.push(prompt);
        return queue.shift() ?? '';
      },
      print: (line = '') => {
        lines.push(line);
      },
    },
  };
}

describe('CLI interactive init wizard', () => {
  it('supports 2-layer Zero-Key mode in English and skips provider/key prompts', async () => {
    const home = createTempHome();
    const env = { AIRBROWSE_HOME: home };
    // Step 1: 2 (English), Step 2: n (disable Decision AI), Step 4: '' (skip agent install)
    const mock = createMockIO(['2', 'n', '']);

    const res = await runInitWizard({ io: mock.io, env });
    expect(res.lang).toBe('en');
    expect(res.decisionEnabled).toBe(false);
    expect(res.installedAgents).toEqual([]);
    expect(mock.prompts).toHaveLength(3);

    const cfg = loadConfig({ env });
    expect(cfg.ui.lang).toBe('en');
    expect(cfg.decisionEnabled).toBe(false);
    expect(mock.lines.join('\n')).toContain('2-layer Zero-Key mode');
  });

  it('supports 3-layer mode in Chinese and persists provider + API key', async () => {
    const home = createTempHome();
    const env = { AIRBROWSE_HOME: home };
    // Step 1: 1 (zh-CN), Step 2: y (enable), Step 3a: 2 (system-one), Step 3b: API key, Step 4: '' (skip)
    const mock = createMockIO(['1', 'y', '2', 'sk-test-jev-123456789', '']);

    const res = await runInitWizard({ io: mock.io, env });
    expect(res.lang).toBe('zh-CN');
    expect(res.decisionEnabled).toBe(true);
    expect(res.provider).toBe('system-one');
    expect(mock.prompts).toHaveLength(5);

    const cfg = loadConfig({ env });
    expect(cfg.ui.lang).toBe('zh-CN');
    expect(cfg.decisionEnabled).toBe(true);
    expect(cfg.provider).toBe('system-one');
    expect(cfg.keys.jevApiKey).toBe('sk-test-jev-123456789');
  });
});
