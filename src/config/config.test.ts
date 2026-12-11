import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  loadConfig,
  maskSecret,
  patchConfigFile,
  sanitizeConfigForDisplay,
} from './index.js';

const tempDirs: string[] = [];

function createTempHome(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'smartbrowse-cfg-'));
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

describe('config module', () => {
  it('resolves env > persisted > default precedence and masks secrets', () => {
    const home = createTempHome();
    const env = { SMARTBROWSE_HOME: home };

    const defaults = loadConfig({ env });
    expect(defaults.provider).toBe('google');
    expect(defaults.model).toBe('gemini-decision-1');
    expect(defaults.tuning.maxDistillTokens).toBe(3000);
    expect(defaults.browser.headless).toBe(false);
    expect(defaults.browser.keepOpenOnExit).toBe(true);

    const saved = patchConfigFile(
      {
        provider: 'system-one',
        keys: { jevApiKey: 'sample-jev-value-1234' },
        tuning: { maxDistillTokens: 2400 },
      },
      { env, expectedRevision: 0 }
    );
    expect(saved.revision).toBe(1);

    const fromFile = loadConfig({ env });
    expect(fromFile.provider).toBe('system-one');
    expect(fromFile.tuning.maxDistillTokens).toBe(2400);

    const sanitized = sanitizeConfigForDisplay(fromFile);
    expect(JSON.stringify(sanitized)).not.toContain('sample-jev-value-1234');
    expect(maskSecret('sample-jev-value-1234')).toBe('samp...1234');

    expect(() =>
      patchConfigFile({ tuning: { minConfidence: 0.7 } }, { env, expectedRevision: 0 })
    ).toThrow(/revision conflict/i);
    expect(() =>
      patchConfigFile({ tuning: { maxDistillTokens: 50000 } }, { env })
    ).toThrow(/between 1000 and 6000/i);
  });

  it('applies tiered secret masking for short, medium, and long keys', () => {
    expect(maskSecret('')).toBe('');
    expect(maskSecret('abcdefgh')).toBe('****');
    expect(maskSecret('short-key-ab')).toBe('****y-ab');
    expect(maskSecret('abcdefghijklmnop')).toBe('****mnop');
    expect(maskSecret('abcdefghijklmnopq')).toBe('abcd...nopq');
  });

  it('persists ui.theme and clears cdpUrl and proxy on empty string', () => {
    const home = createTempHome();
    const env = { AIRBROWSE_HOME: home };

    patchConfigFile(
      {
        browser: { cdpUrl: 'http://cdp.example.test:9222' },
        network: { proxy: 'http://proxy.example.test:8080' },
        ui: { theme: 'dark' },
      },
      { env }
    );
    const saved = loadConfig({ env });
    expect(saved.browser.cdpUrl).toBe('http://cdp.example.test:9222');
    expect(saved.network.proxy).toBe('http://proxy.example.test:8080');
    expect(saved.ui.theme).toBe('dark');

    patchConfigFile(
      {
        browser: { cdpUrl: '' },
        network: { proxy: '' },
        ui: { theme: 'light' },
      },
      { env }
    );
    const cleared = loadConfig({ env });
    expect(cleared.browser.cdpUrl).toBeUndefined();
    expect(cleared.network.proxy).toBeUndefined();
    expect(cleared.ui.theme).toBe('light');
  });

  it('defaults decisionEnabled to true, persists false, and honors env override', () => {
    const home = createTempHome();
    const env = { AIRBROWSE_HOME: home };

    const defaults = loadConfig({ env });
    expect(defaults.decisionEnabled).toBe(true);
    expect(sanitizeConfigForDisplay(defaults).decisionEnabled).toBe(true);

    patchConfigFile({ decisionEnabled: false }, { env });
    const disabled = loadConfig({ env });
    expect(disabled.decisionEnabled).toBe(false);
    expect(sanitizeConfigForDisplay(disabled).decisionEnabled).toBe(false);

    const envForcedOn = loadConfig({ env: { ...env, AIRBROWSE_DECISION_ENABLED: 'true' } });
    expect(envForcedOn.decisionEnabled).toBe(true);

    const envForcedOff = loadConfig({
      env: { AIRBROWSE_HOME: createTempHome(), AIRBROWSE_DECISION_ENABLED: '0' },
    });
    expect(envForcedOff.decisionEnabled).toBe(false);
  });
});
