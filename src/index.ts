#!/usr/bin/env node
import fs from 'node:fs';
import { runBridgeDaemonProcess } from './browser/bridge-daemon.js';
import { detectLocalBrowser } from './browser/manager.js';
import { runInitWizard } from './cli/init-wizard.js';
import {
  getActiveProviderKey,
  loadConfig,
  maskSecret,
  type LangSetting,
} from './config/index.js';
import { createDecisionProvider, NONE_OPTION_ID } from './decision/index.js';
import { getMessages, resolveLang } from './i18n/index.js';
import { startStdioMcpServer } from './mcp/server.js';
import { aggregateStats, renderStatsTerminal } from './telemetry/stats.js';
import {
  exportTelemetryJsonl,
  importTelemetryEvents,
  readTelemetryEvents,
  resetTelemetryEvents,
} from './telemetry/store.js';
import type { MetricWindow, TelemetryImportMode } from './telemetry/types.js';
import { installDesktopShortcut, launchDetachedUi } from './ui/desktop.js';
import { startUiServer } from './ui/server.js';

function parseLangFlag(args: string[]): LangSetting | undefined {
  const idx = args.indexOf('--lang');
  if (idx >= 0 && args[idx + 1]) {
    const val = args[idx + 1];
    if (val === 'zh-CN' || val === 'zh') return 'zh-CN';
    if (val === 'en') return 'en';
  }
  return undefined;
}

function printHelp(langSetting?: LangSetting): void {
  const config = loadConfig();
  const lang = resolveLang(langSetting ?? config.ui.lang);
  const t = getMessages(lang).cli;
  console.log(t.tagline);
  console.log('');
  console.log(t.usageTitle);
  console.log(`  start      ${lang === 'zh-CN' ? '一步完成：创建桌面快捷方式并打开独立窗口控制台（加 --no-open 仅建图标）' : 'Create desktop shortcut & open standalone console (--no-open to skip launch)'}`);
  console.log(`  serve      ${t.commands.serve}`);
  console.log(`  init       ${t.commands.init}`);
  console.log(`  doctor     ${t.commands.doctor}`);
  console.log(`  stats      ${t.commands.stats}`);
}

async function runInit(args: string[]): Promise<void> {
  const langFlag = parseLangFlag(args);
  const nonInteractive = args.includes('--non-interactive') || !process.stdin.isTTY;
  if (!nonInteractive) {
    await runInitWizard({ langFlag });
    return;
  }

  const config = loadConfig();
  const lang = resolveLang(langFlag ?? config.ui.lang);
  const t = getMessages(lang).init;
  const detected = detectLocalBrowser(config.browser.channel);

  console.log(t.title);
  console.log('='.repeat(56));
  console.log(detected.available ? t.detectedBrowser(detected.label) : t.noBrowserDetected);
  console.log('');
  console.log(t.snippetHeader);
  console.log('');

  const snippet = {
    mcpServers: {
      airbrowse: {
        command: 'npx',
        args: ['-y', '@aquelity/airbrowse'],
      },
    },
  };
  console.log(JSON.stringify(snippet, null, 2));
  console.log('');
  console.log(t.nextStepHint);
}

async function runDoctor(args: string[]): Promise<void> {
  const langFlag = parseLangFlag(args);
  const live = args.includes('--live');
  const config = loadConfig();
  const lang = resolveLang(langFlag ?? config.ui.lang);
  const t = getMessages(lang).doctor;

  let warnings = 0;
  console.log(t.title);
  console.log('='.repeat(56));
  console.log(`[OK] ${t.nodeVersion}: ${process.version}`);

  if (!config.decisionEnabled) {
    console.log(`[OK] ${t.provider}: ${t.decisionDisabled}`);
  } else {
    console.log(`[OK] ${t.provider}: ${config.provider} (${config.model}) -> ${config.baseUrl}`);
    const activeKey = getActiveProviderKey(config);
    if (activeKey) {
      console.log(`[OK] ${t.apiKey}: ${t.keyConfigured(maskSecret(activeKey))}`);
    } else {
      warnings += 1;
      console.log(`[WARN] ${t.apiKey}: ${t.keyMissing}`);
    }
  }

  const detected = detectLocalBrowser(config.browser.channel);
  if (detected.available) {
    console.log(`[OK] ${t.browser}: ${t.browserFound(detected.label)}`);
  } else {
    warnings += 1;
    console.log(`[WARN] ${t.browser}: ${t.browserMissing}`);
  }

  try {
    fs.mkdirSync(config.browser.profileDir, { recursive: true });
    fs.accessSync(config.browser.profileDir, fs.constants.W_OK);
    console.log(`[OK] ${t.profileDir}: ${config.browser.profileDir}`);
  } catch (error) {
    warnings += 1;
    console.log(
      `[WARN] ${t.profileDir}: ${config.browser.profileDir} (${error instanceof Error ? error.message : String(error)})`
    );
  }

  console.log(`[INFO] ${t.proxy}: ${config.network.proxy ? 'Configured' : t.proxyNone}`);

  if (live && !config.decisionEnabled) {
    console.log(`[INFO] ${t.decisionDisabled}`);
  } else if (live) {
    console.log(`[INFO] ${t.liveCheckStart}`);
    try {
      const provider = createDecisionProvider(config);
      const res = await provider.choose({
        stateText: '[e1] button "Save"\n[e2] button "Cancel"',
        question: 'Select the Save button.',
        options: [
          { id: 'e1', description: 'button "Save"' },
          { id: 'e2', description: 'button "Cancel"' },
          { id: NONE_OPTION_ID, description: 'None' },
        ],
        timeoutMs: config.tuning.decisionTimeoutMs,
      });
      console.log(`[OK] ${t.liveCheckOk(res.latencyMs, res.inputTokens)}`);
    } catch (error) {
      warnings += 1;
      console.log(`[FAIL] ${t.liveCheckFail(error instanceof Error ? error.message : String(error))}`);
    }
  } else {
    console.log(`[INFO] ${t.liveCheckSkipped}`);
  }

  console.log('');
  console.log(warnings === 0 ? t.allPassed : t.hasWarnings);
  if (warnings > 0 && live) {
    process.exitCode = 1;
  }
}

async function runUi(args: string[]): Promise<void> {
  const langFlag = parseLangFlag(args);
  const config = loadConfig();
  const lang = resolveLang(langFlag ?? config.ui.lang);
  const noOpen = args.includes('--no-open');
  const appWindow = args.includes('--app');
  const { url } = await startUiServer({ lang, openBrowser: !noOpen, appWindow });
  console.log(
    lang === 'zh-CN'
      ? `AirBrowse 本地可视化面板已启动：${url}\n直接关闭浏览器窗口即可（后台进程会自动退出），或按 Ctrl+C 立即停止。`
      : `AirBrowse local console running at: ${url}\nClose the window anytime (the background server exits automatically), or press Ctrl+C.`
  );
}

async function runDesktop(args: string[]): Promise<void> {
  const langFlag = parseLangFlag(args);
  const config = loadConfig();
  const lang = resolveLang(langFlag ?? config.ui.lang);
  const noOpen = args.includes('--no-open');
  try {
    const created = installDesktopShortcut();
    console.log(
      lang === 'zh-CN'
        ? `已在桌面创建快捷方式：${created.shortcutPath}\n以后直接双击「${created.label}」即可用独立窗口打开 AirBrowse 控制台。`
        : `Desktop shortcut created: ${created.shortcutPath}\nDouble-click "${created.label}" anytime to launch AirBrowse Console in an app window.`
    );
  } catch (error) {
    console.warn(
      lang === 'zh-CN'
        ? `[提示] 创建桌面快捷方式失败（${error instanceof Error ? error.message : String(error)}），将继续打开控制台。`
        : `[WARN] Could not create desktop shortcut (${error instanceof Error ? error.message : String(error)}); continuing to open console.`
    );
  }
  if (!noOpen) {
    if (launchDetachedUi(args)) {
      console.log(
        lang === 'zh-CN'
          ? 'AirBrowse 控制台已在后台独立窗口启动，现在可以直接关闭此终端窗口。'
          : 'AirBrowse Console launched in a detached app window — you can safely close this terminal.'
      );
    } else {
      const uiArgs = args.includes('--app') ? args : ['--app', ...args];
      await runUi(uiArgs);
    }
  }
}

async function runStats(args: string[]): Promise<void> {
  const langFlag = parseLangFlag(args);
  const config = loadConfig();
  const lang = resolveLang(langFlag ?? config.ui.lang);
  const t = getMessages(lang);
  const subCmd = args[0];

  if (subCmd === 'export') {
    const outPath = args[1] && !args[1].startsWith('--') ? args[1] : `airbrowse-events-${new Date().toISOString().slice(0, 10)}.jsonl`;
    const content = exportTelemetryJsonl(config.metricsPath);
    fs.writeFileSync(outPath, content, { encoding: 'utf-8' });
    const count = content.trim() ? content.trim().split('\n').length : 0;
    console.log(
      lang === 'zh-CN'
        ? `已导出 ${count} 条统计记录到：${outPath}`
        : `Exported ${count} telemetry events to: ${outPath}`
    );
    return;
  }

  if (subCmd === 'import') {
    const inPath = args[1];
    if (!inPath || inPath.startsWith('--')) {
      console.error(
        lang === 'zh-CN'
          ? '请指定要导入的 JSONL 文件路径，例如：airbrowse stats import ./events.jsonl --mode append'
          : 'Please specify a JSONL file path, e.g.: airbrowse stats import ./events.jsonl --mode append'
      );
      process.exitCode = 1;
      return;
    }
    const modeIdx = args.indexOf('--mode');
    const modeRaw = modeIdx >= 0 ? args[modeIdx + 1] : 'append';
    const mode: TelemetryImportMode = modeRaw === 'replace' ? 'replace' : 'append';
    const raw = fs.readFileSync(inPath, 'utf-8');
    const res = importTelemetryEvents(config.metricsPath, raw, mode);
    if (lang === 'zh-CN') {
      console.log(
        mode === 'replace'
          ? `已覆盖导入 ${res.importedCount} 条记录（跳过重复 ${res.skippedDuplicateCount} 条，异常行 ${res.invalidLineCount} 条）${res.backupPath ? `，原数据已备份至 ${res.backupPath}` : ''}`
          : `已追加合并：新增 ${res.importedCount} 条 · 跳过重复 ${res.skippedDuplicateCount} 条 · 异常行 ${res.invalidLineCount} 条（当前共 ${res.totalCount} 条）`
      );
    } else {
      console.log(
        mode === 'replace'
          ? `Replaced with ${res.importedCount} events (${res.skippedDuplicateCount} duplicates skipped, ${res.invalidLineCount} invalid)${res.backupPath ? ` — backup saved to ${res.backupPath}` : ''}`
          : `Merged: +${res.importedCount} new, ${res.skippedDuplicateCount} duplicates skipped, ${res.invalidLineCount} invalid (${res.totalCount} total)`
      );
    }
    return;
  }

  if (args.includes('--reset')) {
    resetTelemetryEvents(config.metricsPath);
    console.log(t.stats.resetDone);
    return;
  }

  if (args.includes('--open')) {
    await runUi(args);
    return;
  }

  const window: MetricWindow = args.includes('--today')
    ? 'today'
    : args.includes('--7d')
      ? '7d'
      : args.includes('--15d')
        ? '15d'
        : args.includes('--30d')
          ? '30d'
          : 'all';

  const events = readTelemetryEvents(config.metricsPath);
  const summary = aggregateStats(events, window);
  console.log(renderStatsTerminal(summary, lang));
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const cmd = args[0];

  if (!cmd || cmd === 'serve') {
    await startStdioMcpServer();
    return;
  }

  if (cmd === '--help' || cmd === '-h' || cmd === 'help') {
    printHelp(parseLangFlag(args));
    return;
  }

  if (cmd === 'init') {
    await runInit(args.slice(1));
    return;
  }

  if (cmd === 'doctor') {
    await runDoctor(args.slice(1));
    return;
  }

  if (cmd === 'stats') {
    await runStats(args.slice(1));
    return;
  }

  if (cmd === 'ui' || cmd === 'dashboard') {
    await runUi(args.slice(1));
    return;
  }

  if (cmd === 'start' || cmd === 'desktop') {
    await runDesktop(args.slice(1));
    return;
  }

  if (cmd === 'bridge-daemon') {
    const subArgs = args.slice(1);
    await runBridgeDaemonProcess({
      restart: subArgs.includes('--restart'),
      ensureOnly: subArgs.includes('--ensure'),
    });
    return;
  }

  const config = loadConfig();
  const lang = resolveLang(parseLangFlag(args) ?? config.ui.lang);
  console.error(getMessages(lang).cli.unknownCommand(cmd));
  process.exitCode = 1;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack || error.message : String(error));
  process.exit(1);
});
