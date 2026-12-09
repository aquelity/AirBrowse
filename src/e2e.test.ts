import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BrowserSessionManager, detectLocalBrowser } from './browser/manager.js';
import { loadConfig } from './config/index.js';
import type { DecisionProvider } from './decision/types.js';
import { distillPage } from './distiller/index.js';
import { SmartBrowseRunner } from './runner/index.js';
import { aggregateStats } from './telemetry/stats.js';
import { readTelemetryEvents } from './telemetry/store.js';

const FIXTURE_HTML = `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><title>会员套餐管理后台</title></head>
<body>
  <header>
    <h1>会员套餐管理</h1>
    <button id="btn-new" onclick="document.getElementById('modal').style.display='block'">新建套餐</button>
    <button id="btn-page-confirm">确认</button>
    <input type="password" id="admin-pin" value="masked-pin-999" aria-label="管理员口令" />
  </header>
  <main>
    <table id="plan-table">
      <thead><tr><th>套餐名称</th><th>价格</th><th>操作</th></tr></thead>
      <tbody id="plan-body">
        <tr><td>月度套餐</td><td>29</td><td><button>编辑</button><button>删除</button></td></tr>
        <tr><td>季度套餐</td><td>79</td><td><button>编辑</button><button>删除</button></td></tr>
      </tbody>
    </table>
    <iframe id="sub-frame" src="./subframe.html" width="300" height="80"></iframe>
  </main>
  <div id="modal" role="dialog" aria-modal="true" style="display:none; position:fixed; top:20px; left:20px; background:#fff; border:1px solid #333; padding:16px;">
    <h2>新建会员套餐</h2>
    <label for="plan-name">套餐名称</label>
    <input id="plan-name" type="text" placeholder="请输入名称" />
    <label for="plan-price">价格</label>
    <input id="plan-price" type="text" placeholder="请输入价格" />
    <button id="btn-modal-confirm" onclick="addPlan()">确认</button>
  </div>
  <script>
    function addPlan() {
      const name = document.getElementById('plan-name').value;
      const price = document.getElementById('plan-price').value;
      const tr = document.createElement('tr');
      tr.innerHTML = '<td>' + name + '</td><td>' + price + '</td><td><button>编辑</button></td>';
      document.getElementById('plan-body').appendChild(tr);
      document.getElementById('modal').style.display = 'none';
    }
  </script>
</body>
</html>`;

const SUBFRAME_HTML = `<!doctype html>
<html lang="zh-CN">
<body><button id="iframe-btn">同源子框按钮</button></body>
</html>`;

describe('MCP stdio protocol and real browser E2E', () => {
  let tempHome = '';
  let fixtureUrl = '';

  beforeAll(() => {
    tempHome = fs.mkdtempSync(path.join(os.tmpdir(), 'smartbrowse-e2e-'));
    const fixturePath = path.join(tempHome, 'fixture.html');
    const subframePath = path.join(tempHome, 'subframe.html');
    fs.writeFileSync(fixturePath, FIXTURE_HTML, 'utf-8');
    fs.writeFileSync(subframePath, SUBFRAME_HTML, 'utf-8');
    fixtureUrl = pathToFileURL(fixturePath).href;
  });

  afterAll(() => {
    if (tempHome && fs.existsSync(tempHome)) {
      fs.rmSync(tempHome, { recursive: true, force: true });
    }
  });

  it('completes real MCP stdio handshake and exposes exact 5 tools', async () => {
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: [path.resolve('dist/index.js'), 'serve'],
      env: {
        ...process.env,
        SMARTBROWSE_HOME: tempHome,
      },
    });
    const client = new Client({ name: 'smartbrowse-e2e-client', version: '0.1.0' });
    await client.connect(transport);
    try {
      const { tools } = await client.listTools();
      const names = tools.map((t) => t.name).sort();
      expect(names).toEqual([
        'browser_act',
        'browser_open',
        'browser_read',
        'browser_run_steps',
        'browser_session',
      ]);
    } finally {
      await client.close();
    }
  });

  it('runs real headless Chrome distillation (modal-first + password redaction + table anchors) and bounded run_steps', async () => {
    const detected = detectLocalBrowser('auto');
    if (!detected.available || !detected.executablePath) {
      return;
    }
    try {
      fs.accessSync(detected.executablePath, fs.constants.R_OK | fs.constants.X_OK);
    } catch {
      // Skip launching host Chrome when running inside a restricted sandbox without /Applications access
      return;
    }

    const config = loadConfig({
      env: {
        SMARTBROWSE_HOME: tempHome,
        SMARTBROWSE_HEADLESS: 'true',
      },
    });

    const sessions = new BrowserSessionManager();
    const mockDecision: DecisionProvider = {
      name: 'google',
      model: 'gemini-decision-1',
      async choose(req) {
        const modalOpt = req.options.find((o) => o.description.includes('新建会员套餐'));
        const selected = modalOpt ?? req.options[0];
        return {
          provider: 'google',
          model: 'gemini-decision-1',
          selectedId: selected.id,
          probability: 0.92,
          confidence: 0.91,
          margin: 0.8,
          topAlternatives: [{ id: selected.id, probability: 0.92 }],
          inputTokens: 1680,
          latencyMs: 42,
        };
      },
      async verify() {
        return {
          provider: 'google',
          model: 'gemini-decision-1',
          verdict: true,
          probability: 0.95,
          confidence: 0.95,
          inputTokens: 800,
          latencyMs: 30,
        };
      },
    };

    const runner = new SmartBrowseRunner(sessions, () => mockDecision);

    try {
      const opened = await sessions.openPage(config, { url: fixtureUrl });
      expect(opened.title).toBe('会员套餐管理后台');

      const initialDistill = await sessions.runExclusive(opened.pageId, (page, state) =>
        distillPage(page, {
          maxCandidates: 80,
          maxDistillTokens: 3000,
          observationVersion: state.observationVersion,
        })
      );
      expect(initialDistill.estimatedTokens).toBeLessThanOrEqual(3000);
      expect(initialDistill.stateText).not.toContain('masked-pin-999');
      expect(initialDistill.stateText).toContain('row "月度套餐 | 29"');

      const runResult = await runner.runSteps(config, {
        pageId: opened.pageId,
        steps: [
          { action: 'click', intent: '新建套餐' },
          { action: 'fill', intent: '套餐名称', value: '年度VIP' },
          { action: 'fill', intent: '价格', value: '299' },
          {
            action: 'click',
            intent: '点击弹窗里的确认按钮',
            expect: { kind: 'text_visible', value: '年度VIP' },
          },
        ],
      });

      expect(runResult.status).toBe('completed');
      expect(runResult.completedSteps).toHaveLength(4);
      expect(runResult.metrics.savedMainModelTurns).toBe(3);
      expect(runResult.metrics.deterministicSteps).toBe(3);
      expect(runResult.metrics.decisionCalls).toBe(1);

      const events = readTelemetryEvents(config.metricsPath);
      expect(events).toHaveLength(1);
      const summary = aggregateStats(events, 'all');
      expect(summary.savedMainModelTurns).toBe(3);
      expect(summary.distillHealthy).toBe(true);
    } finally {
      await sessions.closeSession();
    }
  }, 30000);
});
