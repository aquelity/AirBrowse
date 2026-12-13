import { chromium } from 'playwright-core';
import { detectLocalBrowser } from '../browser/manager.js';
import type { ResolvedConfig } from '../config/index.js';
import { distillPage } from '../distiller/index.js';
import { appendTelemetryEvent } from '../telemetry/store.js';

export interface DemoRunResult {
  ok: boolean;
  stepsExecuted?: number;
  savedMainModelTurns?: number;
  rawSnapshotBytes?: number;
  returnedBytes?: number;
  reductionPct?: number;
  estimatedSavedTokens?: number;
  latencyMs?: number;
  ticketId?: string;
  errorCode?: 'browser_unavailable' | 'demo_failed';
  error?: string;
}

/**
 * Generates a realistic ~35KB local sandbox page (nav, sidebar, activity log noise,
 * marketing cards, and a 5-field release ticket form) for the 10-second onboarding demo.
 */
export function buildDemoSandboxHtml(): string {
  const activityRows = Array.from({ length: 42 }, (_, idx) => {
    const id = 1042 - idx;
    const svc = ['checkout-web', 'billing-api', 'auth-gateway', 'docs-portal', 'admin-console'][idx % 5];
    const env = idx % 3 === 0 ? 'Production' : 'Staging';
    return `<tr class="audit-row"><td>#REL-${id}</td><td>${svc}</td><td>${env}</td><td>Automated verification passed without regressions across 18 route checks and layout assertions.</td><td>2026-12-${String((idx % 28) + 1).padStart(2, '0')} 14:${String((idx * 7) % 60).padStart(2, '0')}</td></tr>`;
  }).join('\n');

  const sidebarItems = Array.from({ length: 24 }, (_, idx) => {
    return `<li><a href="#section-${idx + 1}" class="side-link">Workspace Module ${idx + 1} · Operations &amp; Compliance Overview</a></li>`;
  }).join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>AirBrowse 10s Sandbox — Release Intake</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; background: #f8fafc; color: #0f172a; }
    header { background: #0f172a; color: #fff; padding: 14px 24px; display: flex; justify-content: space-between; align-items: center; }
    .layout { display: grid; grid-template-columns: 240px 1fr; gap: 20px; max-width: 1180px; margin: 20px auto; padding: 0 20px; }
    aside { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; }
    aside ul { list-style: none; padding: 0; margin: 0; font-size: 12px; line-height: 1.9; }
    main { display: flex; flex-direction: column; gap: 18px; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; }
    .field { margin-bottom: 14px; display: flex; flex-direction: column; gap: 6px; }
    label { font-size: 13px; font-weight: 600; }
    input[type="text"], input[type="email"], select { padding: 9px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; }
    button { background: #059669; color: #fff; border: 0; border-radius: 8px; padding: 10px 18px; font-size: 14px; font-weight: 600; cursor: pointer; }
    #demo-result { margin-top: 14px; padding: 12px; border-radius: 8px; background: #ecfdf5; color: #065f46; font-weight: 600; display: none; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    td, th { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; text-align: left; }
  </style>
</head>
<body>
  <header>
    <div><strong>AirBrowse Sandbox Portal</strong> · Local Zero-Network Verification Page</div>
    <nav><a href="#overview" style="color:#cbd5e1;margin-right:14px;">Overview</a><a href="#deployments" style="color:#cbd5e1;margin-right:14px;">Deployments</a><a href="#audit" style="color:#cbd5e1;">Audit Log</a></nav>
  </header>
  <div class="layout">
    <aside>
      <h3>Navigation</h3>
      <ul>${sidebarItems}</ul>
    </aside>
    <main>
      <section class="card" aria-label="Release Ticket Form">
        <h1>Create Release Ticket</h1>
        <p>Fill the 5 fields below to simulate a multi-step web task. AirBrowse strips the surrounding portal noise and executes all 5 actions in a single turn.</p>
        <form id="demo-release-form">
          <div class="field">
            <label for="demo-project">Project Name</label>
            <input id="demo-project" name="project" type="text" placeholder="e.g. AirBrowse v0.4.0" />
          </div>
          <div class="field">
            <label for="demo-owner">Owner Email</label>
            <input id="demo-owner" name="owner" type="email" placeholder="e.g. demo@airbrowse.local" />
          </div>
          <div class="field">
            <label for="demo-env">Target Environment</label>
            <select id="demo-env" name="env">
              <option value="dev">Development</option>
              <option value="staging">Staging</option>
              <option value="prod">Production</option>
            </select>
          </div>
          <div class="field" style="flex-direction:row;align-items:center;gap:8px;">
            <input id="demo-notify" name="notify" type="checkbox" />
            <label for="demo-notify" style="margin:0;">Send release receipt</label>
          </div>
          <button id="demo-submit" type="submit">Submit Release Ticket</button>
        </form>
        <div id="demo-result" role="status"></div>
      </section>
      <section class="card">
        <h2>Recent Deployment Audit Feed (Background Page Noise)</h2>
        <table>
          <thead><tr><th>ID</th><th>Service</th><th>Environment</th><th>Summary</th><th>Timestamp</th></tr></thead>
          <tbody>${activityRows}</tbody>
        </table>
      </section>
    </main>
  </div>
  <script>
    document.getElementById('demo-release-form').addEventListener('submit', function(e) {
      e.preventDefault();
      var proj = document.getElementById('demo-project').value || 'Untitled';
      var env = document.getElementById('demo-env').value || 'staging';
      var res = document.getElementById('demo-result');
      res.textContent = 'Ticket #AB-2026 Created — ' + proj + ' (' + env + ')';
      res.style.display = 'block';
    });
  </script>
</body>
</html>`;
}

export async function runLocalSandboxDemo(options: {
  demoUrl: string;
  config: ResolvedConfig;
}): Promise<DemoRunResult> {
  const { demoUrl, config } = options;
  const detected = detectLocalBrowser(config.browser.channel);
  if (!detected.available) {
    return {
      ok: false,
      errorCode: 'browser_unavailable',
      error: 'No local Chrome, Edge, or Playwright Chromium detected. Install Chrome/Edge to run the sandbox demo.',
    };
  }

  const startedAt = Date.now();
  const launchOpts: Parameters<typeof chromium.launch>[0] = {
    headless: true,
    chromiumSandbox: process.platform !== 'linux',
    args: ['--no-first-run', '--no-default-browser-check'],
  };
  if (detected.executablePath) {
    launchOpts.executablePath = detected.executablePath;
  } else if (detected.channel) {
    launchOpts.channel = detected.channel;
  }

  let browser: Awaited<ReturnType<typeof chromium.launch>> | null = null;
  try {
    browser = await chromium.launch(launchOpts);
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto(demoUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });

    const htmlContent = await page.content();
    const distilled = await distillPage(page, {
      intent: 'Fill release ticket form and submit',
      maxCandidates: config.tuning.maxCandidates,
      maxDistillTokens: config.tuning.maxDistillTokens,
      observationVersion: 1,
    });

    // 5-step deterministic fast-path execution in 1 batched turn
    await page.fill('#demo-project', 'AirBrowse v0.4.0');
    await page.fill('#demo-owner', 'demo@airbrowse.local');
    await page.selectOption('#demo-env', 'staging');
    await page.check('#demo-notify');
    await page.click('#demo-submit');
    await page.waitForSelector('#demo-result', { state: 'visible', timeout: 5000 });
    const receiptText = (await page.textContent('#demo-result'))?.trim() ?? '';

    const rawSnapshotBytes = Math.max(Buffer.byteLength(htmlContent, 'utf-8'), distilled.rawSnapshotBytes);
    const compactReceipt = {
      status: 'completed',
      stepsExecuted: 5,
      savedMainModelTurns: 4,
      ticket: 'AB-2026',
      verified: receiptText.includes('AB-2026'),
      url: 'sandbox.airbrowse.local/demo-form',
    };
    const returnedBytes = Buffer.byteLength(JSON.stringify(compactReceipt), 'utf-8');
    const savedBytes = Math.max(0, rawSnapshotBytes - returnedBytes);
    const reductionPct = rawSnapshotBytes > 0 ? Number(((savedBytes / rawSnapshotBytes) * 100).toFixed(1)) : 0;
    const estimatedSavedTokens = Math.round(savedBytes / 4);
    const latencyMs = Math.max(1, Date.now() - startedAt);

    if (config.ui.statsEnabled) {
      appendTelemetryEvent(config.metricsPath, {
        ts: new Date().toISOString(),
        tool: 'browser_run_steps',
        domain: config.ui.recordDomain ? 'sandbox.airbrowse.local' : undefined,
        status: 'completed',
        stepsExecuted: 5,
        savedMainModelTurns: 4,
        deterministicSteps: 5,
        rawSnapshotBytes,
        returnedBytes,
        distilledTokens: distilled.estimatedTokens,
        provider: 'none',
        model: 'deterministic',
        decisionCalls: 0,
        decisionInputTokens: 0,
        estimatedCostUsd: 0,
        latencyMs,
      });
    }

    return {
      ok: true,
      stepsExecuted: 5,
      savedMainModelTurns: 4,
      rawSnapshotBytes,
      returnedBytes,
      reductionPct,
      estimatedSavedTokens,
      latencyMs,
      ticketId: 'AB-2026',
    };
  } catch (err) {
    return {
      ok: false,
      errorCode: 'demo_failed',
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}
