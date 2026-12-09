import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { assertAllowedNavigationUrl } from '../mcp/server.js';
import { assertSafeUploadPath, BROWSER_FORM_READ_SCRIPT } from './index.js';
import { importTelemetryEvents, readTelemetryEvents } from '../telemetry/store.js';

const tempPaths: string[] = [];

function createTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'airbrowse-sec-'));
  tempPaths.push(dir);
  return dir;
}

afterEach(() => {
  delete process.env.AIRBROWSE_ALLOW_FILE_URL;
  while (tempPaths.length > 0) {
    const p = tempPaths.pop();
    if (p && fs.existsSync(p)) {
      fs.rmSync(p, { recursive: true, force: true });
    }
  }
});

describe('security hardening regressions', () => {
  it('blocks non-http(s) navigation by default and allows file:// only with env opt-in', () => {
    expect(() => assertAllowedNavigationUrl('https://example.com')).not.toThrow();
    expect(() => assertAllowedNavigationUrl('http://localhost:3000')).not.toThrow();
    expect(() => assertAllowedNavigationUrl('file:///etc/passwd')).toThrow(/Blocked URL protocol/i);
    expect(() => assertAllowedNavigationUrl('javascript:alert(1)')).toThrow(/Blocked URL protocol/i);

    process.env.AIRBROWSE_ALLOW_FILE_URL = '1';
    expect(() => assertAllowedNavigationUrl('file:///tmp/demo.html')).not.toThrow();
    expect(() => assertAllowedNavigationUrl('javascript:alert(1)')).toThrow(/Blocked URL protocol/i);
  });

  it('allows normal temp uploads and blocks sensitive home dirs including via symlinks', () => {
    const tmpDir = createTempDir();
    const okFile = path.join(tmpDir, 'invoice.txt');
    fs.writeFileSync(okFile, 'hello', 'utf-8');
    expect(assertSafeUploadPath(okFile)).toBe(fs.realpathSync(okFile));

    const homeAirbrowse = path.join(os.homedir(), '.airbrowse');
    if (fs.existsSync(homeAirbrowse)) {
      const entries = fs.readdirSync(homeAirbrowse);
      const existingFile = entries
        .map((e) => path.join(homeAirbrowse, e))
        .find((full) => fs.statSync(full).isFile());
      if (existingFile) {
        expect(() => assertSafeUploadPath(existingFile)).toThrow(/blocked/i);
        const linkPath = path.join(tmpDir, 'sneaky-link.txt');
        fs.symlinkSync(existingFile, linkPath);
        expect(() => assertSafeUploadPath(linkPath)).toThrow(/blocked/i);
      }
    }
  });

  it('sanitizes imported telemetry records and rejects malformed entries', () => {
    const tmpDir = createTempDir();
    const metricsPath = path.join(tmpDir, 'events.jsonl');
    const jsonl = [
      JSON.stringify({
        ts: '2026-12-09T00:00:00.000Z',
        tool: 'browser_act',
        domain: '<img src=x onerror=alert(1)>',
        status: 'completed',
        stepsExecuted: 1,
        savedMainModelTurns: 0,
        deterministicSteps: 1,
        rawSnapshotBytes: 1000,
        returnedBytes: 100,
        provider: 'google',
        model: 'gemini-decision-1<script>alert(1)</script>',
        decisionCalls: 0,
        decisionInputTokens: 0,
        estimatedCostUsd: 0,
        latencyMs: 50,
      }),
      JSON.stringify({
        ts: 'not-a-date',
        tool: 'evil_tool',
        status: 'completed',
      }),
    ].join('\n');

    const res = importTelemetryEvents(metricsPath, jsonl, 'replace');
    expect(res.importedCount).toBe(1);
    expect(res.invalidLineCount).toBe(1);
    const stored = readTelemetryEvents(metricsPath);
    expect(stored.length).toBe(1);
    expect(stored[0].domain).not.toContain('<');
    expect(stored[0].model).not.toContain('<script>');
  });

  it('redacts sensitive form fields (CVV, OTP, PIN, CVC, 验证码, 密码, Passcode) without false positives', () => {
    // Extract the actual compiled regex from BROWSER_FORM_READ_SCRIPT so template-escaping regressions fail immediately
    const match = BROWSER_FORM_READ_SCRIPT.match(/return\s+(\/[^;\n]+\/)\.test\(hay\);/);
    expect(match?.[1]).toBeTruthy();
    const regex = new Function(`return ${match![1]};`)() as RegExp;

    // Must redact sensitive inputs
    const sensitiveCases = [
      'cvv',
      'CVV',
      'card cvc code',
      'otp',
      'SMS OTP',
      'pin',
      'ATM PIN',
      '登录密码',
      'Passcode',
      '验证码',
      '安全码',
      'api_key',
      'access-token',
      'private_key',
      '银行卡号',
    ];
    for (const label of sensitiveCases) {
      expect(regex.test(label.toLowerCase()), `expected sensitive match for "${label}"`).toBe(true);
    }

    // Must NOT falsely redact ordinary non-sensitive fields
    const nonSensitiveCases = [
      'Name',
      'Full Name',
      'Opinion',
      'Topic',
      'Shipping Address',
      'Spin Count',
      'Email',
      'Company',
    ];
    for (const label of nonSensitiveCases) {
      expect(regex.test(label.toLowerCase()), `unexpected false positive for "${label}"`).toBe(false);
    }
  });
});
