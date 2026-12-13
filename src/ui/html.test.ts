import { describe, expect, it } from 'vitest';
import { buildDashboardHtml } from './html.js';
import { classifyConnectionError } from './server.js';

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

  it('uses real 7-day decision call bars and removes hardcoded quota badge from CALLS card', () => {
    expect(html).not.toContain('id="val-quota-pct"');
    expect(html).not.toContain('[6, 8, 7, 10, 9, 14, 20]');
    expect(html).toContain('maxDecisionCalls7d');
    expect(html).toContain("kpiCostSub: (tok) => '累计输入 ' + tok + ' tokens'");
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
    expect(html).toContain('id="card-kpi-payload-top"');
    expect(html).toContain('.trend-distill-grid.full-width');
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
    expect(html).toContain('id="tip-kpi-distill"');
    expect(html).toContain('id="tip-kpi-cost"');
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

  it('includes AB-08 10s sandbox demo, AB-10 rules version badges, and AB-12 onboarding + details drawer', () => {
    expect(html).toContain('id="onboarding-steps"');
    expect(html).toContain('id="onb-step-1"');
    expect(html).toContain('id="onb-step-2"');
    expect(html).toContain('id="onb-step-3"');
    expect(html).toContain('id="btn-empty-demo"');
    expect(html).toContain('/api/demo/run');
    expect(html).toContain('id="dashboard-details-panel"');
    expect(html).toContain('id="lbl-details-summary"');
    expect(html).toContain('id="badge-details-count"');
    expect(html).toContain('agentStatusRulesOutdated');
    expect(html).toContain('agentStatusDetected');
    expect(html).toContain('loadAgentsStatus()');

    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).not.toBeNull();
    expect(() => new Function(scriptMatch![1])).not.toThrow();
  });
});
