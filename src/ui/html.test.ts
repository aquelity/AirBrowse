import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildDashboardHtml } from './html.js';
import {
  classifyConnectionError,
  readUiState,
  resolveAutoShowWhatsNew,
  writeUiState,
} from './server.js';

describe('dashboard HTML regression guards', () => {
  const html = buildDashboardHtml({
    token: 'test-token',
    initialLang: 'zh-CN',
    version: '0.1.4',
  });

  it('defines every CSS custom property referenced without a fallback', () => {
    const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
    expect(styleMatch).not.toBeNull();
    const css = styleMatch![1];

    const defined = new Set<string>();
    for (const m of css.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) {
      defined.add(m[1]);
    }

    const undefinedVars = new Set<string>();
    for (const m of html.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)\s*(,)?/g)) {
      const varName = m[1];
      const hasFallback = Boolean(m[2]);
      if (!hasFallback && !defined.has(varName)) {
        undefinedVars.add(varName);
      }
    }

    expect(Array.from(undefinedVars)).toEqual([]);
  });

  it('renders unified v0.5.0 full-width hero banner, 3 core tech pillars, and How It Works tab', () => {
    expect(html).toContain('class="card hero-banner"');
    expect(html).toContain('id="pillar-dom-distill"');
    expect(html).toContain('id="pillar-turns"');
    expect(html).toContain('id="pillar-fastpath"');
    expect(html).toContain('id="val-det-rate"');
    expect(html).toContain('id="val-distill-avg-pill"');
    expect(html).toContain('id="val-receipt-pill"');
    expect(html).toContain('id="tab-guide"');
    expect(html).toContain('id="view-guide"');
    expect(html).toContain('function renderGuideView(');
    expect(html).toContain("tabDashboard: '数据大屏'");
    expect(html).toContain("tabGuide: '产品说明'");
    expect(html).not.toContain('id="val-quota-pct"');
    expect(html).not.toContain('[6, 8, 7, 10, 9, 14, 20]');
  });

  it('keeps multi-step funnel bound to multi-step scoped metrics and aligned update UI', () => {
    expect(html).toContain('s.multiStepAiCalls');
    expect(html).toContain('s.multiStepDecisionInputTokens');
    expect(html).toContain("updateBtnUpgradeTo: '升级'");
    expect(html).toContain("updateBtnUpgradeTo: 'Upgrade'");
    expect(html).toContain('.about-update-box .btn { height: 28px;');
    expect(html).toContain('.update-status-pill { display: inline-flex; align-items: center; height: 28px;');
  });

  it('includes V1.1 optional Decision AI controls, 2-layer adaptive layout, and valid inline JS', () => {
    expect(html).toContain('id="inp-decision-enabled"');
    expect(html).toContain('id="mcp-key-check-modal"');
    expect(html).toContain('kpiFastpathSubTwoLayer');
    expect(html).toContain('funnelDistillLblTwoLayer');
    expect(html).toContain('funnelDecLblTwoLayer');
    expect(html).toContain('multiStepAgentHandoffCalls');

    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).not.toBeNull();
    // Parse inline JS to ensure zero syntax errors after template edits
    expect(() => new Function(scriptMatch![1])).not.toThrow();
  });

  it('includes v0.3.0 deterministic provider label mapping and Recent Execution Trace view', () => {
    expect(html).toContain("providerDeterministic: '确定性直通（零 AI）'");
    expect(html).toContain("providerDeterministic: 'Deterministic (0-AI)'");
    expect(html).toContain('id="card-recent-traces"');
    expect(html).toContain('id="trace-filter-control"');
    expect(html).toContain('id="trace-tbody"');
    expect(html).toContain('function renderRecentTraces(');
  });

  it('includes AB-09 connection attribution, AB-11 tooltips & cost anchor, and <=960px topbar fix', () => {
    expect(html).toContain('id="test-conn-hint"');
    expect(html).toContain('testErrMap:');
    expect(html).toContain('id="hero-cost-anchor"');
    expect(html).toContain('id="tip-kpi-tokens"');
    expect(html).toContain('id="tip-kpi-turns"');
    expect(html).toContain('id="tip-kpi-fastpath"');
    expect(html).toContain('id="tip-kpi-payload"');
    expect(html).toContain('id="tip-status-title"');
    expect(html).toContain('@media (max-width: 960px)');
  });

  it('classifies connection test errors into actionable categories', () => {
    expect(classifyConnectionError(new Error('PROVIDER_NOT_CONFIGURED')).errorCode).toBe('missing_key');
    expect(classifyConnectionError(new Error('User location is not supported for the API use')).errorCode).toBe('network_or_proxy');
    expect(classifyConnectionError(new Error('fetch failed: ECONNREFUSED')).errorCode).toBe('network_or_proxy');
    expect(classifyConnectionError(new Error('HTTP 429 RESOURCE_EXHAUSTED')).errorCode).toBe('quota_exceeded');
    expect(classifyConnectionError(new Error('HTTP 401 Unauthorized')).errorCode).toBe('invalid_key');
    expect(classifyConnectionError(new Error('HTTP 404 model not found')).errorCode).toBe('model_or_endpoint');
    expect(classifyConnectionError(new Error('unexpected glitch')).errorCode).toBe('unknown');
  });

  it("includes AB-15 upgrade banner progress fill and AB-16 bilingual What's New modal", () => {
    const htmlWithNotes = buildDashboardHtml({
      token: 'test-token',
      initialLang: 'zh-CN',
      version: '0.4.0',
      releaseNotes: {
        version: '0.4.0',
        title: 'v0.4.0 onboarding polish',
        en: ['[10s Demo] Built-in local sandbox form'],
        zh: ['【10 秒体验】内置本地沙盒表单'],
      },
    });
    expect(htmlWithNotes).toContain('id="update-banner-progress"');
    expect(htmlWithNotes).toContain('.console-notice-progress');
    expect(htmlWithNotes).toContain('startUpgradeProgressTimer');
    expect(htmlWithNotes).toContain('id="whats-new-modal"');
    expect(htmlWithNotes).toContain('id="btn-about-whats-new"');
    expect(htmlWithNotes).toContain('maybeShowWhatsNewOnStartup');
    expect(htmlWithNotes).toContain('【10 秒体验】内置本地沙盒表单');
    expect(htmlWithNotes).toContain('[10s Demo] Built-in local sandbox form');

    const scriptMatch = htmlWithNotes.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).not.toBeNull();
    expect(() => new Function(scriptMatch![1])).not.toThrow();
  });

  it('includes AB-08 10s sandbox demo, AB-10 rules version badges, and AB-12 onboarding with expanded details', () => {
    expect(html).toContain('id="onboarding-steps"');
    expect(html).toContain('id="onb-step-1"');
    expect(html).toContain('id="onb-step-2"');
    expect(html).toContain('id="onb-step-3"');
    expect(html).toContain('id="btn-empty-demo"');
    expect(html).toContain('/api/demo/run');
    expect(html).not.toContain('id="dashboard-details-panel"');
    expect(html).toContain('id="row-distill-turns"');
    expect(html).toContain('id="card-recent-traces"');
    expect(html).toContain('agentStatusRulesOutdated');
    expect(html).toContain('agentStatusDetected');
    expect(html).toContain('loadAgentsStatus()');

    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).not.toBeNull();
    expect(() => new Function(scriptMatch![1])).not.toThrow();
  });

  it('includes AB-04 dual browser mode cards and companion extension status panel', () => {
    expect(html).toContain('id="bmode-managed"');
    expect(html).toContain('id="bmode-extension"');
    expect(html).toContain('id="extension-mode-panel"');
    expect(html).toContain('id="inp-bridge-port"');
    expect(html).toContain('id="btn-install-ext-store"');
    expect(html).toContain('https://chromewebstore.google.com/detail/airbrowse/fojleenmhgdfgedfbiagcloakghpojng');
    expect(html).toContain('id="btn-install-ext-edge"');
    expect(html).toContain('https://microsoftedge.microsoft.com/addons/detail/cfndcoeekgfipjlckgffaaplfjbcpfpa');
    expect(html).toContain('id="btn-open-ext-folder"');
    expect(html).toContain('/api/extension/status');
    expect(html).toContain('/api/extension/open-folder');
    expect(html).toContain('id="onb-bmode-managed"');
    expect(html).toContain('id="onb-bmode-extension"');
  });

  it('preserves redesign ab-cockpit live flow, MIT icon attribution, and zero DESIGN-MOCK-SHIM', () => {
    expect(html).not.toContain('DESIGN-MOCK-SHIM');
    expect(html).not.toContain('模拟确认完成，未写入密钥');
    expect(html).not.toContain('已模拟提交，当前显示模拟接口返回的配置');
    expect(html).toContain('window.abCompare');
    expect(html).toContain('window.abPanel');
    expect(html).toContain('Copyright (c) 2023 LobeHub');
    expect(html).toContain('TypeSafe AI mark');
    expect(html).toContain('const score=preset?.62:.78,runner=preset?.50:.19');
    expect(html).toContain("issue==='timeout'?t('接口超时','Decision timeout')");
    expect(html).toContain("issue==='action'?t('操作超时','Timeout')");
  });

  it('formats integers with 4-digit grouping in zh-CN and 3-digit grouping in en', () => {
    const fnMatch = html.match(/function fmtGroupedInt\(n\) \{[\s\S]*?\n    \}/);
    expect(fnMatch).not.toBeNull();
    const runFmt = (lang: string, n: number) =>
      new Function('lang', 'n', `${fnMatch![0]}; return fmtGroupedInt(n);`)(lang, n);

    expect(runFmt('zh-CN', 9541635)).toBe('954,1635');
    expect(runFmt('zh-CN', 12345)).toBe('1,2345');
    expect(runFmt('zh-CN', 4200)).toBe('4200');
    expect(runFmt('zh-CN', 100000000)).toBe('1,0000,0000');
    expect(runFmt('en', 9541635)).toBe('9,541,635');
    expect(runFmt('en', 12345)).toBe('12,345');
    expect(runFmt('en', 4200)).toBe('4,200');
    expect(runFmt('en', 100000000)).toBe('100,000,000');
  });

  it('replaces unimplemented proxy card with execution policy and wires two-state sticky flight nav', () => {
    expect(html).toContain("tr('执行策略','Execution policy')");
    expect(html).not.toContain("tr('网络代理','Network proxy')");
    expect(html).toContain('id="inp-proxy"');
    expect(html).toContain('class="form-field hidden"');
    expect(html).toContain('cp-flight-sentinel');
    expect(html).toContain('is-stuck');
    expect(html).toContain('is-active');
    expect(html).toContain("t('本机网络','Local network')");
    expect(html).not.toContain('去配代理');
    expect(html).not.toContain('Set Proxy');

    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).not.toBeNull();
    expect(() => new Function(scriptMatch![1])).not.toThrow();
  });

  it('uses adaptive row-span layout for More Products and domain-accurate cockpit diagrams for Guide view', () => {
    expect(html).toContain('function assignRowSpans(');
    expect(html).toContain('function isRepoCard(');
    expect(html).toContain('sys-span-2');
    expect(html).toContain('sys-span-3');
    expect(html).toContain('sys-span-6');
    expect(html).toContain('sys-tint-0');
    expect(html).toContain('class="gd-canvas"');
    expect(html).toContain('AirBrowse 产品说明');
    expect(html).toContain('确定性直通（零 AI）');
    expect(html).toContain('判断型 AI（可选兜底）');
    expect(html).toContain('存疑交回主 AI');
    expect(html).toContain('127.0.0.1');
    expect(html).not.toContain('AirBrowse 工作原理');
  });

  it('defines all PNG share-card funnel i18n keys and keeps Hero cost anchor + tokens wording unified', () => {
    for (const key of [
      'funnelLeftTitle',
      'funnelRightTitle',
      'funnelRawLbl',
      'funnelFinalLbl',
      'funnelFinalLblTwoLayer',
      'funnelCallsLbl',
    ]) {
      expect(html).toContain(`${key}:`);
    }
    expect(html).toContain('L.heroCostAnchor(estAmtShare.toFixed(2))');
    expect(html).toContain('分流明细 · 直通 ');
    expect(html).toContain('判断型 AI');
    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).not.toBeNull();
    expect(() => new Function(scriptMatch![1])).not.toThrow();
  });

  it("persists What's New lastSeenVersion on disk so upgrades auto-popup across ephemeral ports", () => {
    const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'airbrowse-ui-state-'));
    const metricsPath = path.join(tmpHome, 'metrics', 'events.jsonl');
    try {
      // 1. Fresh install (no config.json / metrics): suppress modal and silently record version
      expect(
        resolveAutoShowWhatsNew({
          homeDir: tmpHome,
          metricsPath,
          currentVersion: '1.1.0',
          hasReleaseNotes: true,
        })
      ).toBe(false);
      expect(readUiState(tmpHome).lastSeenVersion).toBe('1.1.0');

      // 2. Subsequent version upgrade (1.1.0 -> 1.2.0): auto-show modal
      expect(
        resolveAutoShowWhatsNew({
          homeDir: tmpHome,
          metricsPath,
          currentVersion: '1.2.0',
          hasReleaseNotes: true,
        })
      ).toBe(true);

      // 3. After user closes modal and persists seen version: suppress across future restarts
      writeUiState(tmpHome, { lastSeenVersion: '1.2.0' });
      expect(
        resolveAutoShowWhatsNew({
          homeDir: tmpHome,
          metricsPath,
          currentVersion: '1.2.0',
          hasReleaseNotes: true,
        })
      ).toBe(false);

      // 4. Legacy upgrade (pre-ui-state.json user with config.json): auto-show modal
      const legacyHome = fs.mkdtempSync(path.join(os.tmpdir(), 'airbrowse-ui-legacy-'));
      try {
        fs.writeFileSync(path.join(legacyHome, 'config.json'), '{}', 'utf-8');
        expect(
          resolveAutoShowWhatsNew({
            homeDir: legacyHome,
            metricsPath: path.join(legacyHome, 'metrics', 'events.jsonl'),
            currentVersion: '1.2.0',
            hasReleaseNotes: true,
          })
        ).toBe(true);
      } finally {
        fs.rmSync(legacyHome, { recursive: true, force: true });
      }
    } finally {
      fs.rmSync(tmpHome, { recursive: true, force: true });
    }

    const htmlAuto = buildDashboardHtml({
      token: 'test-token',
      initialLang: 'zh-CN',
      version: '1.2.0',
      releaseNotes: {
        version: '1.2.0',
        title: 'v1.2.0',
        en: ['[Fix] Cross-port What\'s New popup'],
        zh: ['【修复】跨端口更新日志弹窗'],
      },
      autoShowWhatsNew: true,
    });
    expect(htmlAuto).toContain('const AUTO_SHOW_WHATS_NEW = true;');
    expect(htmlAuto).toContain('/api/ui/whats-new-seen');
    const scriptMatch = htmlAuto.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).not.toBeNull();
    expect(() => new Function(scriptMatch![1])).not.toThrow();
  });

  it('includes all 15 agent icons (including updated Codex cloud prompt mark) and dynamic language-aware sorting', () => {
    for (const id of [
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
    ]) {
      expect(html).toContain(`ab-${id}`);
    }
    expect(html).toContain('function sortAgentsForDisplay(');
    expect(html).toContain('function getAgentDisplayName(');
    expect(html).toContain('.ab-claude-desktop');
    expect(html).toContain('.ab-zed');

    const codexMatch = html.match(/class=\\"ab-brand ab-codex\\"><img[^>]*src=\\"data:image\/svg\+xml;base64,([^"\\]+)\\"/);
    expect(codexMatch).not.toBeNull();
    const codexSvg = Buffer.from(codexMatch![1], 'base64').toString('utf-8');
    expect(codexSvg).toContain('cdx-g');
    expect(codexSvg).toContain('#354DF5');
    expect(codexSvg).toContain('M11.6 12.2 L14.9 16.0 L11.6 19.8');

    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).not.toBeNull();
    expect(() => new Function(scriptMatch![1])).not.toThrow();
  });

  it('includes AB-049 expandable trace comparison and AB-051 first test prompt UI', () => {
    const html = buildDashboardHtml({
      token: 'test-token',
      initialLang: 'zh-CN',
      version: '1.3.0',
    });
    expect(html).toContain('trace-row-expandable');
    expect(html).toContain('trace-compare-box');
    expect(html).toContain('traceDetailNative');
    expect(html).toContain('traceDetailAirbrowse');
    expect(html).toContain('mcp-first-prompt-card');
    expect(html).toContain('mcp-first-prompt-mode');
    expect(html).toContain('btn-copy-first-prompt');
    expect(html).toContain('function renderFirstTestPrompt(');
  });

  it('includes AB-052 milestone share-card trigger banner and valid script', () => {
    const html = buildDashboardHtml({
      token: 'test-token',
      initialLang: 'zh-CN',
      version: '1.5.0',
    });
    expect(html).toContain('id="milestone-banner"');
    expect(html).toContain('id="btn-milestone-share"');
    expect(html).toContain('id="btn-milestone-dismiss"');
    expect(html).toContain('function renderMilestoneBanner(');
    expect(html).toContain('/api/ui/milestone-dismissed');
    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).not.toBeNull();
    expect(() => new Function(scriptMatch![1])).not.toThrow();
  });

  it('includes AB-048 System Doctor button, modal, and valid script', () => {
    const html = buildDashboardHtml({
      token: 'test-token',
      initialLang: 'zh-CN',
      version: '1.6.0',
    });
    expect(html).toContain('id="btn-run-doctor"');
    expect(html).toContain('id="doctor-modal"');
    expect(html).toContain('id="doctor-check-list"');
    expect(html).toContain('/api/doctor/run');
    expect(html).toContain('/api/doctor/fix');
    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).not.toBeNull();
    expect(() => new Function(scriptMatch![1])).not.toThrow();
  });
});
