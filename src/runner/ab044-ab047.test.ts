import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { GATE_PROBE_SCRIPT, detectInteractiveGate } from '../distiller/gate-detector.js';
import { SmartBrowseRunner } from './index.js';
import type { ResolvedConfig } from '../config/index.js';
import { readUiState, writeUiState } from '../ui/server.js';

describe('AB-044 deterministic auth / CAPTCHA / 2FA gate detection', () => {
  it('uses pure ES5 syntax in GATE_PROBE_SCRIPT (immune to tsx __name)', () => {
    expect(() => new Function(GATE_PROBE_SCRIPT)).not.toThrow();
    expect(GATE_PROBE_SCRIPT).not.toContain('__name');
    expect(GATE_PROBE_SCRIPT).not.toMatch(/\b(const|let)\b|=>/);
  });

  it('detects auth_required on login redirect with password input for non-auth intent', () => {
    const res = detectInteractiveGate(
      {
        url: '/login?next=/dashboard',
        title: 'Sign in',
        hasVisiblePassword: true,
        hasQrLogin: false,
        captchaSignal: null,
        twoFactorSignal: null,
      },
      { action: 'click', intent: 'Open quarterly invoice report' }
    );
    expect(res).not.toBeNull();
    expect(res?.status).toBe('auth_required');
    expect(res?.signal).toBe('login_redirect');
    expect(res?.resumeHint).toContain('sign in');
  });

  it('detects captcha_required on CAPTCHA or 2FA gate', () => {
    const captcha = detectInteractiveGate(
      {
        url: '/checkout',
        title: 'Just a moment...',
        hasVisiblePassword: false,
        hasQrLogin: false,
        captchaSignal: 'cloudflare_turnstile',
        twoFactorSignal: null,
      },
      { action: 'click', intent: 'Submit order' }
    );
    expect(captcha?.status).toBe('captcha_required');
    expect(captcha?.signal).toBe('cloudflare_turnstile');

    const otp = detectInteractiveGate(
      {
        url: '/verify',
        title: 'Two-factor authentication',
        hasVisiblePassword: false,
        hasQrLogin: false,
        captchaSignal: null,
        twoFactorSignal: 'otp_input',
      },
      { action: 'click', intent: 'Export CSV' }
    );
    expect(otp?.status).toBe('captcha_required');
    expect(otp?.signal).toBe('otp_input');
  });

  it('does not falsely block when step intent explicitly targets login or 2FA', () => {
    const loginStep = detectInteractiveGate(
      {
        url: '/login',
        title: 'Sign in',
        hasVisiblePassword: true,
        hasQrLogin: false,
        captchaSignal: null,
        twoFactorSignal: null,
      },
      { action: 'fill', intent: 'Fill password field' }
    );
    expect(loginStep).toBeNull();

    const otpStep = detectInteractiveGate(
      {
        url: '/verify',
        title: 'Verify OTP',
        hasVisiblePassword: false,
        hasQrLogin: false,
        captchaSignal: null,
        twoFactorSignal: 'otp_input',
      },
      { action: 'fill', intent: '输入 2FA 验证码' }
    );
    expect(otpStep).toBeNull();
  });
});

describe('AB-047 user_interrupted early-stop & AB-052 milestone persistence', () => {
  it('stops immediately with user_interrupted when Companion Extension signals emergency stop', async () => {
    const fakePage = {
      url: () => '/app',
      isClosed: () => false,
    };
    const fakeState = {
      pageId: 'page_1',
      page: fakePage,
      observationVersion: 1,
      nextDiagSeq: 1,
      savedTokens: 0,
    };
    const fakeSessions = {
      resolvePageId: async () => 'page_1',
      runExclusive: async (_id: string | undefined, fn: (page: unknown, state: unknown) => Promise<unknown>) =>
        fn(fakePage, fakeState),
      consumeUserInterrupt: async () => true,
      publishTaskPulse: async () => {},
      collectDiagnostics: () => undefined,
      collectDownloads: async () => undefined,
    };
    const fakeConfig = {
      provider: 'none',
      model: 'none',
      ui: { statsEnabled: false, recordDomain: false, lang: 'zh-CN' },
      metricsPath: '/tmp/unused.jsonl',
      tuning: {
        maxCandidates: 24,
        maxDistillTokens: 2500,
        maxStepsPerRun: 10,
        maxDecisionCallsPerRun: 6,
        overallTimeoutMs: 30000,
      },
    } as unknown as ResolvedConfig;

    const runner = new SmartBrowseRunner(fakeSessions as never);
    const { result } = await runner.executeSingleStep(fakeConfig, 'page_1', {
      action: 'click',
      intent: 'Submit form',
    });
    expect(result.status).toBe('user_interrupted');
    expect(result.decisionCalls).toBe(0);
    expect(result.resumeHint).toBeTruthy();
  });

  it('persists dismissedMilestones in ui-state.json cleanly', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'airbrowse-ui-state-'));
    try {
      expect(readUiState(tmpDir)).toEqual({});
      writeUiState(tmpDir, { lastSeenVersion: '1.5.0', dismissedMilestones: ['tokens_100k'] });
      expect(readUiState(tmpDir)).toEqual({
        lastSeenVersion: '1.5.0',
        dismissedMilestones: ['tokens_100k'],
      });
      writeUiState(tmpDir, { dismissedMilestones: ['tokens_100k', 'det_10', 'tokens_100k'] });
      expect(readUiState(tmpDir)).toEqual({
        lastSeenVersion: '1.5.0',
        dismissedMilestones: ['tokens_100k', 'det_10'],
      });
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
