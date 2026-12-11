import type { ResolvedLang } from '../config/index.js';
import { MORE_PRODUCTS_EN, MORE_PRODUCTS_ZH } from './about-data.js';

export function buildDashboardHtml(options: {
  token: string;
  initialLang: ResolvedLang;
  version: string;
  nodeVersion?: string;
  links?: { zhSite: string; enSite: string; githubOrg: string; githubRepo: string; xUrl: string };
}): string {
  const safeToken = JSON.stringify(options.token);
  const safeLang = JSON.stringify(options.initialLang);
  const safeVersion = options.version.replace(/[<>&"]/g, '');
  const safeNodeVersion = (options.nodeVersion || process.version).replace(/[<>&"]/g, '');
  const safeProductsJson = JSON.stringify({ 'zh-CN': MORE_PRODUCTS_ZH, en: MORE_PRODUCTS_EN });
  const safeLinksJson = JSON.stringify(options.links || { zhSite: '', enSite: '', githubOrg: '', githubRepo: '', xUrl: '' });

  return `<!doctype html>
<html lang="${options.initialLang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>AirBrowse Console</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='52 52 408 408' fill='none'%3E%3Cdefs%3E%3Cpath id='p' d='M64.5 356.4L122.5 189.6Q131 165 154.8 154.6L357.2 66.4Q381 56 372.5 80.6L314.5 247.4Q306 272 282.2 282.4L79.8 370.6Q56 381 64.5 356.4Z'/%3E%3CclipPath id='cb'%3E%3Cuse href='%23p'/%3E%3C/clipPath%3E%3CclipPath id='cf'%3E%3Cuse href='%23p' transform='translate(75 75)'/%3E%3C/clipPath%3E%3ClinearGradient id='bf' x1='60' y1='380' x2='380' y2='60' gradientUnits='userSpaceOnUse'%3E%3Cstop offset='0%25' stop-color='%23111927'/%3E%3Cstop offset='100%25' stop-color='%232D405D'/%3E%3C/linearGradient%3E%3ClinearGradient id='ff' x1='131' y1='456' x2='456' y2='131' gradientUnits='userSpaceOnUse'%3E%3Cstop offset='0%25' stop-color='%23059669' stop-opacity='.94'/%3E%3Cstop offset='100%25' stop-color='%2314D4A0' stop-opacity='.92'/%3E%3C/linearGradient%3E%3CradialGradient id='og' cx='250' cy='252' r='165' gradientUnits='userSpaceOnUse'%3E%3Cstop offset='0%25' stop-color='%237AF7E8' stop-opacity='.9'/%3E%3Cstop offset='40%25' stop-color='%2338BDF8' stop-opacity='.56'/%3E%3Cstop offset='100%25' stop-color='%23059669' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Cuse href='%23p' fill='url(%23bf)'/%3E%3Cuse href='%23p' transform='translate(75 75)' fill='url(%23ff)'/%3E%3Cg clip-path='url(%23cf)'%3E%3Cg clip-path='url(%23cb)'%3E%3Crect x='120' y='120' width='275' height='275' fill='url(%23og)'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E" />
  <style>
    :root {
      color-scheme: light dark;
      --accent: #059669;
      --accent-on: #ffffff;
      --accent-soft: rgba(5, 150, 105, 0.12);
      --ink: #16202f;
      --muted: #4e5b73;
      --text-3: #7d8ba3;
      --line: rgba(27, 35, 51, 0.08);
      --hairline: rgba(27, 35, 51, 0.08);
      --glass: rgba(255, 255, 255, 0.48);
      --glass-list: rgba(255, 255, 255, 0.68);
      --glass-strong: rgba(255, 255, 255, 0.88);
      --pop-bg: #ffffff;
      --chip: rgba(27, 35, 51, 0.06);
      --inset-bg: rgba(27, 35, 51, 0.035);
      --shadow: 0 10px 34px rgba(54, 74, 130, 0.11);
      --shadow-pop: 0 14px 40px rgba(30, 44, 90, 0.20);
      --bg:
        radial-gradient(1100px 640px at 4% -4%, #bccdfb 0%, transparent 62%),
        radial-gradient(900px 600px at 98% 6%, #dccbf7 0%, transparent 60%),
        radial-gradient(900px 700px at 94% 104%, #c6efe1 0%, transparent 62%),
        #e8eef8;
      --emerald: #10b981;
      --emerald-dark: #059669;
      --emerald-soft: rgba(23, 143, 96, 0.14);
      --emerald-ink: #0f6f4a;
      --amber: #c26a12;
      --amber-soft: rgba(194, 106, 18, 0.14);
      --amber-ink: #92400e;
      --danger: #cc3a55;
      --danger-soft: rgba(204, 58, 85, 0.14);
      --track: rgba(27, 35, 51, 0.09);
      --code-bg: #111827;
      --code-fg: #e5e7eb;
      --r-xs: 8px;
      --r-sm: 10px;
      --r-md: 12px;
      --r-lg: 16px;
      --r-xl: 20px;
      --r-pill: 999px;
      --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --sans: system-ui, -apple-system, "Segoe UI Variable", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
    }
    html[data-theme="dark"] {
      --accent: #e4c78f;
      --accent-on: #1a1409;
      --accent-soft: rgba(228, 199, 143, 0.16);
      --ink: #f1ede4;
      --muted: #b6b2a7;
      --text-3: #6f6d65;
      --line: rgba(255, 255, 255, 0.07);
      --hairline: rgba(255, 255, 255, 0.08);
      --glass: rgba(18, 20, 26, 0.72);
      --glass-list: rgba(255, 255, 255, 0.055);
      --glass-strong: rgba(255, 255, 255, 0.10);
      --pop-bg: #16181d;
      --chip: rgba(255, 255, 255, 0.07);
      --inset-bg: rgba(255, 255, 255, 0.035);
      --shadow: 0 10px 34px rgba(0, 0, 0, 0.50);
      --shadow-pop: 0 14px 40px rgba(0, 0, 0, 0.60);
      --bg:
        radial-gradient(860px 470px at 50% -9%, rgba(228, 199, 143, 0.21) 0%, transparent 68%),
        radial-gradient(1100px 380px at 50% 106%, rgba(214, 140, 100, 0.12) 0%, transparent 66%),
        #07090c;
      --emerald: #46d6a0;
      --emerald-dark: #46d6a0;
      --emerald-soft: rgba(70, 214, 160, 0.15);
      --emerald-ink: #6ee7b7;
      --amber: #f2a859;
      --amber-soft: rgba(242, 168, 89, 0.16);
      --amber-ink: #f8c688;
      --danger: #ff7791;
      --danger-soft: rgba(255, 119, 145, 0.16);
      --track: rgba(255, 255, 255, 0.10);
      --code-bg: #0c0e13;
      --code-fg: #e7e3d9;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      background: var(--bg);
      background-attachment: fixed;
      color: var(--ink);
      font-family: var(--sans);
      font-size: 13.5px;
      line-height: 1.45;
      -webkit-font-smoothing: antialiased;
      transition: color 0.2s ease;
    }
    .num { font-variant-numeric: tabular-nums; }
    .mono { font-family: var(--mono); }
    :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 30;
      background: var(--glass);
      backdrop-filter: blur(28px) saturate(1.25);
      -webkit-backdrop-filter: blur(28px) saturate(1.25);
      border-bottom: 1px solid var(--hairline);
    }
    .topbar-inner {
      max-width: 1240px;
      margin: 0 auto;
      padding: 0 24px;
      height: 60px;
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: 16px;
    }
    .brand { display: flex; align-items: center; gap: 10px; justify-self: start; }
    .brand-mark {
      width: 34px;
      height: 34px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .brand-mark svg { width: 32px; height: 32px; display: block; }
    .brand-title { font-weight: 650; font-size: 15px; letter-spacing: -0.01em; display: flex; align-items: center; gap: 6px; }
    .brand-ver {
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 500;
      color: var(--text-3);
      background: var(--chip);
      padding: 1px 7px;
      border-radius: var(--r-xs);
    }
    .brand-sub { font-size: 11px; color: var(--text-3); }
    .nav-tabs { display: flex; align-items: center; justify-content: center; gap: 6px; height: 60px; justify-self: center; }
    .nav-tab {
      border: 0;
      background: transparent;
      color: var(--muted);
      font-size: 13.5px;
      font-weight: 500;
      padding: 0 14px;
      height: 60px;
      cursor: pointer;
      position: relative;
      white-space: nowrap;
      transition: color 0.15s ease, transform 0.15s ease;
    }
    .nav-tab:hover { color: var(--ink); }
    .nav-tab:active { transform: scale(0.95); }
    .nav-tab.active { color: var(--ink); font-weight: 650; }
    .nav-tab.active::after {
      content: "";
      position: absolute;
      left: 12px;
      right: 12px;
      bottom: 0;
      height: 2px;
      background: var(--accent);
      border-radius: 2px 2px 0 0;
    }
    .top-actions { display: flex; align-items: center; gap: 8px; justify-self: end; }
    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 5px 12px;
      border-radius: var(--r-pill);
      font-size: 12px;
      font-weight: 500;
      white-space: nowrap;
      background: var(--emerald-soft);
      color: var(--emerald-ink);
    }
    .status-pill.warn { background: var(--amber-soft); color: var(--amber-ink); }
    .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--emerald); flex-shrink: 0; }
    .status-pill.warn .dot { background: var(--amber); }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      border-radius: var(--r-md);
      border: 0;
      box-shadow: inset 0 0 0 1px var(--hairline);
      background: var(--glass-strong);
      color: var(--ink);
      font-size: 12.5px;
      font-weight: 500;
      padding: 7px 13px;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.15s ease, color 0.15s ease, transform 0.15s ease, filter 0.15s ease;
    }
    .btn:hover { background: var(--pop-bg); }
    .btn:active:not(:disabled) { transform: scale(0.95); }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-primary { background: var(--accent); color: var(--accent-on); box-shadow: none; font-weight: 600; }
    .btn-primary:hover { background: var(--accent); filter: brightness(1.06); }
    .btn-danger { color: var(--danger); background: transparent; box-shadow: none; }
    .btn-danger:hover { background: var(--danger-soft); }
    .btn-danger-solid { background: var(--danger); color: #ffffff; box-shadow: none; font-weight: 600; }
    .btn-danger-solid:hover { background: var(--danger); filter: brightness(1.06); }
    .btn-pill { border-radius: var(--r-pill); padding: 5px 12px; font-size: 12px; }
    .btn-ghost { box-shadow: none; background: transparent; color: var(--muted); }
    .btn-ghost:hover { color: var(--ink); background: var(--chip); }
    .btn-copied { background: var(--emerald-soft) !important; color: var(--emerald-ink) !important; box-shadow: none !important; }
    .container { max-width: 1240px; margin: 0 auto; padding: 20px 24px 72px; }
    .hidden { display: none !important; }
    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 16px;
    }
    .segmented {
      display: inline-flex;
      background: var(--chip);
      padding: 3px;
      border-radius: var(--r-md);
      box-shadow: inset 0 0 0 1px var(--hairline);
      gap: 2px;
    }
    .seg-btn {
      border: 0;
      background: transparent;
      color: var(--muted);
      font-size: 12.5px;
      font-weight: 500;
      padding: 5px 12px;
      border-radius: 9px;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.15s ease, color 0.15s ease, transform 0.15s ease;
    }
    .seg-btn:hover { color: var(--ink); }
    .seg-btn:active { transform: scale(0.95); }
    .seg-btn.active {
      background: var(--glass-strong);
      color: var(--ink);
      font-weight: 600;
    }
    .toolbar-right { display: flex; align-items: center; gap: 8px; }
    .card {
      background: var(--glass-list);
      backdrop-filter: blur(18px) saturate(1.18);
      -webkit-backdrop-filter: blur(18px) saturate(1.18);
      border: 0;
      box-shadow: var(--shadow), inset 0 0 0 1px var(--hairline);
      border-radius: var(--r-xl);
      padding: 18px 22px;
    }
    @keyframes rise {
      from { opacity: 0; transform: translateY(14px); }
      to { opacity: 1; transform: translateY(0); }
    }
    #dashboard-content > * { animation: rise 0.38s cubic-bezier(0.2, 0.7, 0.2, 1) backwards; }
    #dashboard-content > *:nth-child(2) { animation-delay: 50ms; }
    #dashboard-content > *:nth-child(3) { animation-delay: 100ms; }
    #dashboard-content > *:nth-child(4) { animation-delay: 150ms; }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
      margin-bottom: 14px;
    }
    .kpi-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
    .kpi-label { font-size: 13px; color: var(--muted); font-weight: 500; }
    .kpi-tag { font-family: var(--mono); font-size: 11px; color: var(--text-3); }
    .kpi-main { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
    .kpi-value { font-size: 27px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.15; }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 9px;
      border-radius: var(--r-xs);
      font-size: 11.5px;
      font-weight: 600;
      white-space: nowrap;
    }
    .badge-green { background: var(--emerald-soft); color: var(--emerald-ink); }
    .badge-amber { background: var(--amber-soft); color: var(--amber-ink); }
    .badge-slate { background: var(--chip); color: var(--muted); }
    .kpi-sub { font-size: 12px; color: var(--text-3); }
    .meter-track { height: 7px; border-radius: var(--r-pill); background: var(--track); overflow: hidden; margin: 8px 0 6px; }
    .meter-fill { height: 100%; border-radius: var(--r-pill); background: var(--emerald); transition: width 0.35s ease; }
    .meter-fill.warn { background: var(--amber); }
    .meter-scale { display: flex; justify-content: space-between; font-family: var(--mono); font-size: 10.5px; color: var(--text-3); margin-bottom: 6px; }
    .chart-head { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 12px; }
    .chart-title { font-size: 15px; font-weight: 650; margin: 0 0 3px; }
    .chart-sub { font-size: 12px; color: var(--text-3); margin: 0; }
    .chart-controls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .chart-legend { display: flex; align-items: center; gap: 12px; font-size: 11.5px; color: var(--muted); }
    .legend-item { display: inline-flex; align-items: center; gap: 5px; }
    .legend-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--emerald); }
    .legend-bar { width: 10px; height: 10px; border-radius: 3px; background: var(--track); }
    .legend-dash { width: 14px; height: 0; border-top: 2px dashed var(--emerald-dark); }
    .chart-wrap { position: relative; width: 100%; overflow: hidden; }
    .chart-tooltip {
      position: absolute;
      pointer-events: none;
      background: var(--pop-bg);
      color: var(--ink);
      padding: 8px 11px;
      border-radius: var(--r-md);
      font-size: 12px;
      line-height: 1.45;
      box-shadow: var(--shadow-pop), inset 0 0 0 1px var(--hairline);
      opacity: 0;
      transition: opacity 0.14s ease;
      z-index: 10;
      white-space: nowrap;
    }
    .two-col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-bottom: 14px; }
    .compare-box { display: flex; flex-direction: column; gap: 10px; margin: 12px 0 14px; }
    .compare-row { display: flex; flex-direction: column; gap: 5px; }
    .compare-meta { display: flex; justify-content: space-between; font-size: 12.5px; }
    .compare-track { height: 14px; border-radius: 7px; background: var(--inset-bg); overflow: hidden; }
    .compare-fill { height: 100%; border-radius: 7px; transition: width 0.35s ease; }
    .status-stack { height: 12px; border-radius: var(--r-pill); overflow: hidden; display: flex; background: var(--inset-bg); margin: 10px 0 8px; gap: 2px; }
    .status-seg { height: 100%; transition: width 0.35s ease; }
    .status-legend { display: flex; flex-wrap: wrap; gap: 14px; font-size: 12px; color: var(--muted); }
    .split-body { display: flex; align-items: center; gap: 22px; margin: 14px 0 12px; }
    .split-rows { flex: 1; display: flex; flex-direction: column; gap: 10px; }
    .split-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px;
      background: var(--inset-bg);
      box-shadow: inset 0 0 0 1px var(--hairline);
      border-radius: var(--r-md);
      font-size: 13px;
    }
    .split-row-left { display: flex; align-items: center; gap: 8px; font-weight: 500; }
    .split-swatch { width: 9px; height: 9px; border-radius: 3px; flex-shrink: 0; }
    .card-footer-line {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 10px;
      border-top: 1px solid var(--line);
      font-size: 12px;
      color: var(--text-3);
    }
    .env-list { display: flex; flex-direction: column; gap: 8px; margin: 12px 0; }
    .env-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 13px; padding: 5px 0; border-bottom: 1px solid var(--line); }
    .env-row:last-child { border-bottom: 0; }
    .env-k { color: var(--muted); white-space: nowrap; }
    .env-v { font-weight: 500; text-align: right; word-break: break-all; }
    .link-btn { border: 0; background: transparent; color: var(--accent); font-size: 13px; font-weight: 600; cursor: pointer; padding: 0; }
    .link-btn:hover { text-decoration: underline; }
    .table-head-bar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 12px; }
    .table-wrap { width: 100%; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; font-size: 12px; font-weight: 600; color: var(--text-3); padding: 10px 12px; border-bottom: 1px solid var(--line); white-space: nowrap; }
    th.right, td.right { text-align: right; }
    td { padding: 11px 12px; border-bottom: 1px solid var(--line); font-size: 13px; white-space: nowrap; }
    tr:last-child td { border-bottom: 0; }
    .impact-cell { display: inline-flex; align-items: center; gap: 10px; }
    .impact-track { display: inline-block; width: 96px; height: 7px; border-radius: var(--r-pill); background: var(--track); overflow: hidden; vertical-align: middle; }
    .impact-fill { display: block; height: 100%; background: var(--emerald); border-radius: var(--r-pill); transition: width 0.35s ease; }
    .empty-state { text-align: center; padding: 48px 24px; color: var(--muted); }
    .empty-state h3 { color: var(--ink); margin: 0 0 8px; font-size: 16px; font-weight: 650; }
    .empty-state p { margin: 0 0 18px; font-size: 13px; }
    .settings-wrap { max-width: 820px; margin: 0 auto; padding-bottom: 92px; }
    .settings-meta { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; font-size: 12px; color: var(--text-3); }
    .settings-anchor-bar {
      position: sticky;
      top: 66px;
      z-index: 20;
      padding: 6px 0 12px;
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .settings-card { margin-bottom: 14px; scroll-margin-top: 126px; }
    .tune-control-row { display: flex; align-items: center; gap: 12px; margin: 2px 0 4px; }
    .tune-slider {
      flex: 1;
      -webkit-appearance: none;
      appearance: none;
      height: 6px;
      border-radius: var(--r-pill);
      background: linear-gradient(90deg, var(--accent) var(--pct, 50%), var(--track) var(--pct, 50%));
      outline: none;
      cursor: pointer;
    }
    .tune-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--pop-bg);
      border: 2px solid var(--accent);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.22);
      cursor: pointer;
    }
    .tune-slider::-moz-range-thumb {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--pop-bg);
      border: 2px solid var(--accent);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.22);
      cursor: pointer;
    }
    .tune-num { width: 92px !important; text-align: right; padding: 6px 8px !important; flex-shrink: 0; }
    .code-box {
      background: var(--code-bg);
      color: var(--code-fg);
      border-radius: var(--r-md);
      box-shadow: inset 0 0 0 1px var(--hairline);
      padding: 14px 16px;
      font-family: var(--mono);
      font-size: 12.5px;
      line-height: 1.55;
      overflow-x: auto;
      margin: 10px 0 12px;
      white-space: pre;
    }
    .mcp-tool-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 10px; }
    .mcp-tool-item { box-shadow: inset 0 0 0 1px var(--hairline); border-radius: var(--r-md); padding: 12px 14px; background: var(--inset-bg); }
    .settings-card h3 { margin: 0 0 4px; font-size: 15px; font-weight: 650; }
    .settings-desc { margin: 0 0 14px; font-size: 12.5px; color: var(--muted); }
    .provider-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-bottom: 14px; }
    .provider-card { box-shadow: inset 0 0 0 1px var(--hairline); border-radius: var(--r-md); padding: 12px 14px; cursor: pointer; background: var(--inset-bg); transition: background-color 0.15s ease, box-shadow 0.15s ease; }
    .provider-card:hover { background: var(--glass-strong); }
    .provider-card.selected { box-shadow: inset 0 0 0 1.5px var(--accent); background: var(--accent-soft); }
    .provider-card-title { font-weight: 650; font-size: 13.5px; margin-bottom: 3px; }
    .provider-card-sub { font-size: 12px; color: var(--muted); }
    .provider-key-links { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--line); font-size: 12px; color: var(--muted); }
    .provider-key-links a { color: var(--accent); font-weight: 600; text-decoration: none; }
    .provider-key-links a:hover { text-decoration: underline; }
    .agent-list { display: flex; flex-direction: column; gap: 10px; margin: 12px 0; }
    .agent-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 12px 14px; border-radius: var(--r-md); background: var(--inset-bg); box-shadow: inset 0 0 0 1px var(--hairline); }
    .agent-info { display: flex; flex-direction: column; gap: 4px; min-width: 220px; flex: 1; }
    .agent-name-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-weight: 650; font-size: 13.5px; }
    .agent-path { font-family: var(--mono); font-size: 11.5px; color: var(--text-3); word-break: break-all; }
    .agent-actions { display: inline-flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .agent-rules-toggle { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border-radius: var(--r-md); background: var(--inset-bg); box-shadow: inset 0 0 0 1px var(--hairline); margin-bottom: 12px; }
    .console-notice {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 13px 16px;
      margin-bottom: 16px;
      border-radius: var(--r-md);
      background: var(--emerald-soft);
      box-shadow: inset 0 0 0 1px rgba(16, 185, 129, 0.22);
      color: var(--ink);
    }
    .console-notice-body {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      min-width: 0;
    }
    .console-notice-icon {
      width: 18px;
      height: 18px;
      color: var(--emerald-ink);
      flex-shrink: 0;
      margin-top: 1px;
    }
    .console-notice-title {
      font-size: 13px;
      font-weight: 640;
      color: var(--emerald-ink);
      margin-bottom: 2px;
    }
    .console-notice-desc {
      font-size: 12.5px;
      line-height: 1.55;
      color: var(--muted);
    }
    .console-notice .btn {
      flex-shrink: 0;
      white-space: nowrap;
    }
    .console-notice-warn {
      background: var(--amber-soft, rgba(245, 158, 11, 0.12));
      box-shadow: inset 0 0 0 1px rgba(245, 158, 11, 0.30);
    }
    .console-notice-warn .console-notice-icon,
    .console-notice-warn .console-notice-title {
      color: var(--amber-ink, #b45309);
    }
    .console-notice-update {
      background: var(--accent-soft, rgba(14, 165, 233, 0.10));
      box-shadow: inset 0 0 0 1px rgba(14, 165, 233, 0.28);
    }
    .console-notice-update .console-notice-icon,
    .console-notice-update .console-notice-title {
      color: var(--accent, #0284c7);
    }
    .console-notice-actions { display: inline-flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .about-brand-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding-bottom: 14px; margin-bottom: 10px; border-bottom: 1px solid var(--line); }
    .about-brand-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .about-update-box { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; flex-shrink: 0; }
    .about-update-box .btn { height: 28px; padding: 0 12px; font-size: 12px; line-height: 1; border-radius: var(--r-pill); box-sizing: border-box; }
    .update-status-pill { display: inline-flex; align-items: center; height: 28px; box-sizing: border-box; font-size: 12px; font-weight: 550; line-height: 1; padding: 0 12px; border-radius: var(--r-pill); background: var(--inset-bg); color: var(--muted); box-shadow: inset 0 0 0 1px var(--hairline); }
    .update-status-pill.is-new { background: var(--accent-soft, rgba(14, 165, 233, 0.12)); color: var(--accent, #0284c7); box-shadow: inset 0 0 0 1px rgba(14, 165, 233, 0.28); }
    .update-status-pill.is-ok { background: var(--emerald-soft); color: var(--emerald-ink); box-shadow: inset 0 0 0 1px rgba(16, 185, 129, 0.25); }
    .about-brand-logo { width: 38px; height: 38px; flex-shrink: 0; }
    .about-brand-title { font-size: 16px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
    .about-brand-slogan { font-size: 12.5px; color: var(--muted); margin-top: 2px; }
    .about-info-list { display: flex; flex-direction: column; }
    .about-info-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 9px 0; border-bottom: 1px solid var(--line); font-size: 13px; flex-wrap: wrap; }
    .about-info-row:last-child { border-bottom: 0; }
    .about-info-k { color: var(--muted); }
    .about-info-v { font-weight: 500; text-align: right; }
    .about-info-v a { color: var(--accent); text-decoration: none; font-weight: 600; }
    .about-info-v a:hover { text-decoration: underline; }
    .social-row { display: flex; align-items: flex-start; gap: 10px; flex-wrap: wrap; margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--line); }
    .social-pill { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: var(--r-pill); background: var(--inset-bg); box-shadow: inset 0 0 0 1px var(--hairline); color: var(--ink); font-size: 12.5px; font-weight: 500; text-decoration: none; cursor: pointer; transition: background-color 0.15s ease; }
    .social-pill:hover { background: var(--glass-strong); }
    details.social-qr { position: relative; }
    details.social-qr summary { list-style: none; }
    details.social-qr summary::-webkit-details-marker { display: none; }
    .social-qr-card { margin-top: 8px; padding: 12px; border-radius: var(--r-md); background: var(--pop-bg); box-shadow: var(--shadow-pop), inset 0 0 0 1px var(--hairline); display: flex; flex-direction: column; align-items: center; gap: 6px; width: 190px; text-align: center; }
    .social-qr-card img { width: 152px; height: 152px; object-fit: contain; border-radius: var(--r-sm); background: #fff; padding: 4px; }
    .social-qr-card strong { font-size: 12.5px; color: var(--ink); }
    .social-qr-card span { font-size: 11.5px; color: var(--text-3); }
    .social-qr-card a { font-size: 12px; color: var(--accent); font-weight: 600; text-decoration: none; margin-top: 2px; }
    .social-qr-card a:hover { text-decoration: underline; }
    .more-products-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; flex-wrap: wrap; }
    .more-products-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .more-product-card { display: flex; flex-direction: column; justify-content: space-between; gap: 8px; padding: 13px 15px; border-radius: var(--r-md); background: var(--inset-bg); box-shadow: inset 0 0 0 1px var(--hairline); text-decoration: none; color: inherit; transition: background-color 0.15s ease, box-shadow 0.15s ease; }
    .more-product-card:hover { background: var(--glass-strong); box-shadow: inset 0 0 0 1.5px var(--accent); }
    .more-product-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .more-product-head-left { display: flex; align-items: center; gap: 9px; min-width: 0; }
    .more-product-logo { width: 28px; height: 28px; border-radius: 7px; object-fit: contain; flex-shrink: 0; background: var(--pop-bg); box-shadow: inset 0 0 0 1px var(--hairline); }
    .more-product-logo-fallback { width: 28px; height: 28px; border-radius: 7px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; color: var(--accent); background: var(--accent-soft); box-shadow: inset 0 0 0 1px var(--hairline); }
    .more-product-name { font-weight: 650; font-size: 13.5px; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .more-product-tags { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; justify-content: flex-end; flex-shrink: 0; max-width: 55%; }
    .more-product-tag { font-size: 11px; font-weight: 600; padding: 2px 7px; border-radius: var(--r-xs); background: var(--chip); color: var(--muted); white-space: nowrap; flex-shrink: 0; }
    .more-product-desc { font-size: 12px; color: var(--muted); line-height: 1.5; margin: 0; }
    .more-product-link { font-size: 12px; font-weight: 600; color: var(--accent); }
    .floating-star-wrap { position: fixed; right: 24px; bottom: 24px; z-index: 60; display: inline-flex; align-items: center; }
    .floating-star-btn { display: inline-flex; align-items: center; gap: 6px; padding: 10px 18px; border-radius: 999px; background: var(--accent); color: #ffffff; font-size: 13px; font-weight: 600; text-decoration: none; box-shadow: 0 8px 24px rgba(4, 120, 87, 0.28), 0 2px 6px rgba(15, 23, 42, 0.10); transition: transform .18s ease, box-shadow .18s ease, filter .18s ease; }
    .floating-star-btn:hover { transform: translateY(-1px); filter: brightness(1.06); box-shadow: 0 12px 28px rgba(4, 120, 87, 0.34), 0 3px 8px rgba(15, 23, 42, 0.14); }
    .floating-star-close { position: absolute; top: -7px; right: -7px; width: 20px; height: 20px; border-radius: 999px; border: 1.5px solid var(--pop-bg); background: var(--ink); color: var(--pop-bg); font-size: 13px; line-height: 1; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; opacity: 0; transform: scale(0.85); pointer-events: none; transition: opacity .16s ease, transform .16s ease, background .16s ease; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.22); }
    .floating-star-wrap:hover .floating-star-close, .floating-star-wrap:focus-within .floating-star-close { opacity: 1; transform: scale(1); pointer-events: auto; }
    .floating-star-close:hover { background: #ef4444; color: #ffffff; }
    .fb-textarea { width: 100%; min-height: 88px; resize: vertical; padding: 10px 12px; border: 0; border-radius: var(--r-md); font-size: 13px; color: var(--ink); background: var(--chip); font-family: inherit; line-height: 1.5; }
    .fb-textarea:focus { outline: none; box-shadow: 0 0 0 2px var(--accent); background: var(--pop-bg); }
    @media (max-width: 640px) { .more-products-grid { grid-template-columns: 1fr; } }
    .form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .form-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
    .form-field.full { grid-column: 1 / -1; }
    .form-label { font-size: 12px; font-weight: 500; color: var(--muted); display: flex; justify-content: space-between; }
    .form-hint { font-size: 11.5px; color: var(--text-3); font-weight: 400; }
    .input, select.input {
      width: 100%;
      padding: 9px 12px;
      border: 0;
      border-radius: var(--r-md);
      font-size: 13px;
      color: var(--ink);
      background: var(--chip);
      font-family: inherit;
      transition: box-shadow 0.15s ease, background-color 0.15s ease;
    }
    .input::placeholder { color: var(--text-3); }
    .input:focus, select.input:focus { outline: none; box-shadow: 0 0 0 2px var(--accent); background: var(--pop-bg); }
    .key-row { display: flex; gap: 8px; }
    .toggle-row { display: flex; align-items: center; justify-content: space-between; padding: 11px 0; border-bottom: 1px solid var(--line); gap: 12px; flex-wrap: wrap; }
    .toggle-row:last-child { border-bottom: 0; }
    .toggle-title { font-size: 13px; font-weight: 500; }
    .toggle-sub { font-size: 12px; color: var(--text-3); }
    .inline-confirm { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12.5px; color: var(--danger); }
    .switch { position: relative; display: inline-block; width: 38px; height: 22px; flex-shrink: 0; }
    .switch input { opacity: 0; width: 0; height: 0; }
    .slider { position: absolute; inset: 0; background: var(--track); border-radius: var(--r-pill); cursor: pointer; transition: 0.2s; }
    .slider::before { content: ""; position: absolute; width: 16px; height: 16px; left: 3px; top: 3px; background: #fff; border-radius: 50%; transition: 0.2s; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22); }
    .switch input:checked + .slider { background: var(--accent); }
    .switch input:checked + .slider::before { transform: translateX(16px); }
    .privacy-note { background: var(--inset-bg); box-shadow: inset 0 0 0 1px var(--hairline); border-radius: var(--r-md); padding: 9px 12px; font-size: 12px; color: var(--muted); margin-bottom: 12px; }
    .test-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
    details.accordion summary { cursor: pointer; font-weight: 650; font-size: 14px; list-style: none; display: flex; align-items: center; justify-content: space-between; }
    details.accordion summary::-webkit-details-marker { display: none; }
    .accordion-body { margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--line); }
    .sticky-bar {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      background: var(--glass);
      backdrop-filter: blur(28px) saturate(1.2);
      -webkit-backdrop-filter: blur(28px) saturate(1.2);
      border-top: 1px solid var(--hairline);
      z-index: 25;
    }
    .sticky-inner { max-width: 820px; margin: 0 auto; padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .inline-status { font-size: 12.5px; font-weight: 500; display: inline-flex; align-items: center; gap: 8px; }
    .inline-status.ok { color: var(--emerald-ink); }
    .inline-status.warn { color: var(--amber-ink); }
    .toast-stack { position: fixed; top: 72px; right: 24px; z-index: 50; display: flex; flex-direction: column; gap: 8px; max-width: 380px; }
    .toast { background: var(--pop-bg); color: var(--ink); padding: 10px 14px; border-radius: var(--r-md); font-size: 13px; display: flex; align-items: center; justify-content: space-between; gap: 10px; box-shadow: var(--shadow-pop), inset 0 0 0 1px var(--hairline); }
    .toast.warn { color: var(--amber-ink); }
    .toast.ok { color: var(--emerald-ink); }
    .toast-action { border: 0; background: var(--accent-soft); color: var(--accent); border-radius: var(--r-xs); padding: 4px 9px; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; }
    .hero-token-card {
      background-color: #0f172a;
      background-image:
        radial-gradient(circle at 85% 15%, rgba(251, 191, 36, 0.20), rgba(217, 119, 6, 0.07) 45%, transparent 75%),
        linear-gradient(135deg, rgba(15, 23, 42, 0.96) 0%, rgba(28, 25, 23, 0.98) 100%);
      box-shadow: 0 10px 34px rgba(15, 23, 42, 0.24), inset 0 0 0 1px rgba(251, 191, 36, 0.36);
      color: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
      overflow: hidden;
      transition: box-shadow 0.4s ease;
    }
    html[data-theme="dark"] .hero-token-card {
      background-color: #101218;
      background-image:
        radial-gradient(circle at 86% 14%, rgba(228, 199, 143, 0.28), rgba(214, 140, 100, 0.08) 46%, transparent 74%),
        linear-gradient(145deg, rgba(22, 24, 31, 0.96) 0%, rgba(12, 13, 18, 0.98) 100%);
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.56), inset 0 0 0 1px rgba(228, 199, 143, 0.44);
    }
    .hero-token-card.pulse-update {
      box-shadow: 0 0 0 2px rgba(70, 214, 160, 0.35), 0 12px 34px rgba(16, 185, 129, 0.28), inset 0 0 0 1px rgba(70, 214, 160, 0.78);
    }
    .hero-token-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 4px;
    }
    .hero-token-title {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 500;
      color: #cbd5e1;
      white-space: nowrap;
    }
    .hero-token-tag {
      font-family: var(--mono);
      font-size: 11px;
      color: rgba(203, 213, 225, 0.65);
      white-space: nowrap;
    }
    .hero-token-stage {
      width: 100%;
      margin: 10px 0 8px;
      min-height: 48px;
      display: flex;
      align-items: center;
      overflow: hidden;
    }
    .hero-token-num {
      display: inline-flex;
      align-items: baseline;
      font-family: var(--mono);
      font-weight: 700;
      font-size: 42px;
      line-height: 1.08;
      letter-spacing: -0.03em;
      color: #ffffff;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .odo-digit { display: inline-block; height: 1.08em; overflow: hidden; vertical-align: bottom; }
    .odo-reel { display: flex; flex-direction: column; transition: transform 0.78s cubic-bezier(0.22, 1, 0.36, 1); will-change: transform; }
    .hero-token-num.is-rolling .odo-reel { transition: transform 0.14s cubic-bezier(0.25, 1, 0.5, 1); }
    .odo-reel > span { display: block; height: 1.08em; line-height: 1.08em; text-align: center; }
    .odo-static { display: inline-block; height: 1.08em; line-height: 1.08em; vertical-align: bottom; }
    .odo-unit-k { color: #46d6a0; margin-left: 1px; }
    .hero-token-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 2px; }
    .hero-token-unit { font-family: var(--mono); font-size: 13px; font-weight: 600; color: #46d6a0; letter-spacing: 0.02em; }
    .hero-live-pill { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: rgba(203, 213, 225, 0.72); white-space: nowrap; }
    .hero-live-dot { width: 6px; height: 6px; border-radius: 50%; background: #46d6a0; box-shadow: 0 0 0 0 rgba(70, 214, 160, 0.65); animation: livePulse 2.4s infinite; }
    @keyframes livePulse {
      0% { box-shadow: 0 0 0 0 rgba(70, 214, 160, 0.6); }
      70% { box-shadow: 0 0 0 6px rgba(70, 214, 160, 0); }
      100% { box-shadow: 0 0 0 0 rgba(70, 214, 160, 0); }
    }
    .trend-distill-grid {
      display: grid;
      grid-template-columns: minmax(0, 3fr) minmax(0, 1fr);
      gap: 14px;
      margin-bottom: 14px;
      align-items: stretch;
    }
    .trend-distill-grid.full-width { grid-template-columns: 1fr; }
    .distill-side-card { display: flex; flex-direction: column; justify-content: space-between; }
    .kpi-payload-compact { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 2px 0 6px; }
    .decision-toggle-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 12px 14px;
      border-radius: var(--r-md);
      background: var(--inset-bg);
      box-shadow: inset 0 0 0 1px var(--hairline);
      margin-bottom: 14px;
    }
    .is-disabled-block { opacity: 0.45; pointer-events: none; filter: grayscale(0.25); transition: opacity 0.18s ease; }
    .funnel-card { margin-bottom: 14px; }
    .funnel-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 24px;
      margin-top: 8px;
    }
    .funnel-col { display: flex; flex-direction: column; }
    .funnel-col:first-child { padding-right: 24px; border-right: 1px solid var(--line); }
    .funnel-col-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 12px;
      font-size: 13px;
      font-weight: 600;
      color: var(--ink);
    }
    .funnel-col-tag { font-family: var(--mono); font-size: 11px; color: var(--text-3); font-weight: 500; }
    .funnel-bars { display: flex; flex-direction: column; gap: 4px; }
    .funnel-row { display: flex; flex-direction: column; gap: 6px; }
    .funnel-step-arrow {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 1px 0 2px;
    }
    .funnel-arrow-svg { flex-shrink: 0; display: block; }
    .funnel-arrow-note { font-size: 11.5px; color: var(--text-3); line-height: 1.35; }
    .funnel-hl-orange { color: #ea580c; font-weight: 700; font-family: var(--mono); }
    html[data-theme="dark"] .funnel-hl-orange { color: #fb923c; }
    .funnel-bar-line {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      min-height: 32px;
    }
    .funnel-bar-track {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .funnel-bar {
      height: 32px;
      border-radius: 9px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      overflow: hidden;
      transition: width 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .funnel-bar.has-inner { padding: 0 12px; gap: 10px; }
    .funnel-bar.align-right { justify-content: flex-end; }
    .funnel-bar.align-between { justify-content: space-between; }
    .funnel-bar.align-left { justify-content: flex-start; }
    .funnel-in-lbl { font-size: 12px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .funnel-in-val { font-family: var(--mono); font-size: 13.5px; font-weight: 700; letter-spacing: -0.02em; white-space: nowrap; flex-shrink: 0; }
    .funnel-bar.g-deep {
      background: linear-gradient(90deg, #047857, #059669);
      color: #ffffff;
      box-shadow: 0 2px 10px rgba(4, 120, 87, 0.24);
    }
    html[data-theme="dark"] .funnel-bar.g-deep {
      background: linear-gradient(90deg, #059669, #10b981);
      color: #ffffff;
    }
    .funnel-bar.g-mid {
      background: linear-gradient(90deg, #34d399, #6ee7b7);
      color: #064e3b;
      box-shadow: inset 0 0 0 1px rgba(5, 150, 105, 0.25);
    }
    html[data-theme="dark"] .funnel-bar.g-mid {
      background: linear-gradient(90deg, rgba(70, 214, 160, 0.62), rgba(70, 214, 160, 0.40));
      color: #ecfdf5;
      box-shadow: inset 0 0 0 1px rgba(70, 214, 160, 0.35);
    }
    .funnel-bar.g-light {
      background: linear-gradient(90deg, #a7f3d0, #d1fae5);
      color: #065f46;
      box-shadow: inset 0 0 0 1px rgba(16, 185, 129, 0.36);
    }
    html[data-theme="dark"] .funnel-bar.g-light {
      background: linear-gradient(90deg, rgba(70, 214, 160, 0.28), rgba(70, 214, 160, 0.16));
      color: #d1fae5;
      box-shadow: inset 0 0 0 1px rgba(70, 214, 160, 0.42);
    }
    .funnel-bar.a-deep {
      background: linear-gradient(90deg, #b45309, #d97706);
      color: #ffffff;
      box-shadow: 0 2px 10px rgba(180, 83, 9, 0.24);
    }
    html[data-theme="dark"] .funnel-bar.a-deep {
      background: linear-gradient(90deg, #b45309, #d97706);
      color: #ffffff;
    }
    .funnel-bar.a-mid {
      background: linear-gradient(90deg, #f59e0b, #fbbf24);
      color: #451a03;
      box-shadow: inset 0 0 0 1px rgba(217, 119, 6, 0.26);
    }
    html[data-theme="dark"] .funnel-bar.a-mid {
      background: linear-gradient(90deg, #c9a25e, #e4c78f);
      color: #1a1409;
    }
    .funnel-bar.a-light {
      background: linear-gradient(90deg, #fde68a, #fef3c7);
      color: #78350f;
      box-shadow: inset 0 0 0 1px rgba(217, 119, 6, 0.34);
    }
    html[data-theme="dark"] .funnel-bar.a-light {
      background: linear-gradient(90deg, rgba(228, 199, 143, 0.28), rgba(228, 199, 143, 0.16));
      color: #f8e5be;
      box-shadow: inset 0 0 0 1px rgba(228, 199, 143, 0.42);
    }
    .funnel-inline-meta {
      display: flex;
      align-items: baseline;
      gap: 7px;
      flex-wrap: wrap;
      min-width: 0;
    }
    .funnel-lbl { font-size: 12.5px; color: var(--muted); font-weight: 500; white-space: nowrap; }
    .funnel-val { font-family: var(--mono); font-size: 14.5px; font-weight: 700; color: var(--ink); letter-spacing: -0.02em; white-space: nowrap; }
    .funnel-pct {
      font-family: var(--mono);
      font-size: 11.5px;
      font-weight: 600;
      padding: 2px 7px;
      border-radius: var(--r-xs);
      background: var(--chip);
      color: var(--muted);
      white-space: nowrap;
    }
    .funnel-pct.good { background: var(--emerald-soft); color: var(--emerald-ink); }
    .funnel-sub-note { font-size: 11.5px; color: var(--text-3); white-space: nowrap; }
    @media (max-width: 900px) {
      .funnel-grid { grid-template-columns: 1fr; gap: 18px; }
      .funnel-col:first-child { padding-right: 0; padding-bottom: 16px; border-right: 0; border-bottom: 1px solid var(--line); }
    }
    .shutdown-wrap {
      min-height: calc(100vh - 150px);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 28px 16px;
    }
    .shutdown-card {
      width: 100%;
      max-width: 500px;
      text-align: center;
      padding: 40px 34px;
    }
    .shutdown-icon {
      width: 76px;
      height: 76px;
      border-radius: 50%;
      margin: 0 auto 22px;
      background: var(--inset-bg);
      box-shadow: inset 0 0 0 1px var(--hairline);
      color: var(--muted);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .shutdown-title { margin: 0 0 6px; font-size: 22px; font-weight: 650; letter-spacing: -0.015em; }
    .shutdown-sub { margin: 0 0 20px; font-family: var(--mono); font-size: 12px; color: var(--text-3); }
    .shutdown-body { margin: 0 0 26px; font-size: 13.5px; line-height: 1.65; color: var(--muted); }
    .shutdown-cmd-bar {
      background: var(--inset-bg);
      box-shadow: inset 0 0 0 1px var(--hairline);
      border-radius: var(--r-md);
      padding: 12px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      text-align: left;
    }
    .shutdown-cmd-label { display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; color: var(--muted); }
    .shutdown-foot { margin-top: 22px; font-size: 12px; color: var(--text-3); }
    .status-pill.offline { background: var(--chip); color: var(--text-3); }
    .status-pill.offline .dot { background: var(--text-3); }
    .agent-modal-overlay {
      position: fixed;
      inset: 0;
      z-index: 1000;
      background: rgba(15, 23, 42, 0.44);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      animation: modalFade 0.18s ease-out;
    }
    .agent-modal-card {
      width: 100%;
      max-width: 440px;
      background: var(--pop-bg);
      border-radius: 16px;
      padding: 28px 26px 24px;
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24), inset 0 0 0 1px var(--hairline);
      text-align: center;
      animation: modalPop 0.24s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .agent-modal-icon {
      width: 56px;
      height: 56px;
      margin: 0 auto 16px;
      border-radius: 999px;
      background: var(--emerald-soft);
      color: var(--emerald);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 0 6px color-mix(in srgb, var(--emerald-soft) 65%, transparent);
    }
    .agent-modal-title { margin: 0 0 8px; font-size: 19px; font-weight: 680; letter-spacing: -0.015em; color: var(--ink); }
    .agent-modal-restart {
      margin: 14px 0 16px;
      padding: 12px 14px;
      border-radius: var(--r-md);
      background: var(--emerald-soft);
      color: var(--emerald-dark, var(--emerald));
      font-size: 13.5px;
      font-weight: 600;
      line-height: 1.5;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    .agent-modal-paths {
      margin: 0 0 20px;
      padding: 10px 12px;
      border-radius: var(--r-md);
      background: var(--inset-bg);
      box-shadow: inset 0 0 0 1px var(--hairline);
      text-align: left;
      font-size: 11.5px;
      line-height: 1.65;
      color: var(--muted);
      word-break: break-all;
    }
    .agent-modal-paths div + div { margin-top: 4px; }
    .agent-modal-desc { margin: 0 0 18px; font-size: 13px; line-height: 1.6; color: var(--muted); text-align: left; }
    .agent-modal-icon.warn { background: var(--amber-soft, rgba(245, 158, 11, 0.14)); color: var(--amber, #d97706); box-shadow: 0 0 0 6px rgba(245, 158, 11, 0.08); }
    .agent-modal-actions { display: flex; justify-content: center; }
    .agent-modal-actions.stack { flex-direction: column; gap: 8px; align-items: stretch; }
    .agent-modal-actions .btn { width: 100%; justify-content: center; padding: 10px 18px; font-size: 14px; }
    @keyframes modalFade { from { opacity: 0; } to { opacity: 1; } }
    @keyframes modalPop { from { opacity: 0; transform: translateY(10px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; transition: none !important; }
    }
    @media (max-width: 1024px) { .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .trend-distill-grid, .two-col { grid-template-columns: 1fr; } .topbar-inner { grid-template-columns: auto 1fr auto; } }
    @media (max-width: 640px) { .kpi-grid, .provider-grid, .form-grid, .mcp-tool-grid { grid-template-columns: 1fr; } .topbar-inner { padding: 0 14px; grid-template-columns: 1fr auto; } .brand-sub { display: none; } .container { padding: 14px 14px 72px; } }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">
          <svg viewBox="52 52 408 408" fill="none">
            <defs>
              <path id="ab-pane" d="M 64.5 356.4 L 122.5 189.6 Q 131 165 154.8 154.6 L 357.2 66.4 Q 381 56 372.5 80.6 L 314.5 247.4 Q 306 272 282.2 282.4 L 79.8 370.6 Q 56 381 64.5 356.4 Z"/>
              <clipPath id="ab-cb"><use href="#ab-pane"/></clipPath>
              <clipPath id="ab-cf"><use href="#ab-pane" transform="translate(75 75)"/></clipPath>
              <linearGradient id="ab-bf" x1="60" y1="380" x2="380" y2="60" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#182233"/><stop offset="100%" stop-color="#384E70"/></linearGradient>
              <linearGradient id="ab-ff" x1="131" y1="456" x2="456" y2="131" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#059669" stop-opacity="0.94"/><stop offset="50%" stop-color="#10B981" stop-opacity="0.90"/><stop offset="100%" stop-color="#14D4A0" stop-opacity="0.92"/></linearGradient>
              <radialGradient id="ab-og" cx="250" cy="252" r="165" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#7AF7E8" stop-opacity="0.88"/><stop offset="38%" stop-color="#38BDF8" stop-opacity="0.56"/><stop offset="100%" stop-color="#059669" stop-opacity="0"/></radialGradient>
            </defs>
            <use href="#ab-pane" fill="url(#ab-bf)" stroke="#94A3B8" stroke-opacity="0.42" stroke-width="4"/>
            <use href="#ab-pane" transform="translate(75 75)" fill="url(#ab-ff)"/>
            <g clip-path="url(#ab-cf)">
              <g clip-path="url(#ab-cb)"><rect x="120" y="120" width="275" height="275" fill="url(#ab-og)"/></g>
              <use href="#ab-pane" fill="none" stroke="#E0F2FE" stroke-opacity="0.35" stroke-width="4"/>
            </g>
            <use href="#ab-pane" transform="translate(75 75)" fill="none" stroke="#CCFBF1" stroke-opacity="0.65" stroke-width="4"/>
          </svg>
        </div>
        <div>
          <div class="brand-title">AirBrowse <span class="brand-ver">v${safeVersion}</span></div>
          <div class="brand-sub">Low-Context Browser MCP</div>
        </div>
      </div>
      <nav class="nav-tabs" id="nav-tabs">
        <button class="nav-tab active" id="tab-dashboard" data-tab="dashboard"></button>
        <button class="nav-tab" id="tab-settings" data-tab="settings"></button>
        <button class="nav-tab" id="tab-mcp" data-tab="mcp"></button>
        <button class="nav-tab" id="tab-system" data-tab="system"></button>
      </nav>
      <div class="top-actions">
        <span class="status-pill" id="header-status"><span class="dot"></span><span id="header-status-text"></span></span>
        <button class="btn btn-pill" id="btn-theme" type="button"></button>
        <button class="btn btn-pill" id="btn-lang" type="button"></button>
      </div>
    </div>
  </header>

  <div class="toast-stack" id="toast-stack"></div>

  <main class="container">
    <section id="view-dashboard">
      <div id="update-banner" class="console-notice console-notice-update hidden">
        <div class="console-notice-body">
          <svg class="console-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          <div>
            <div class="console-notice-title" id="lbl-update-banner-title"></div>
            <div class="console-notice-desc" id="lbl-update-banner-desc"></div>
          </div>
        </div>
        <div class="console-notice-actions">
          <button class="btn btn-primary" type="button" id="btn-banner-upgrade"></button>
          <button class="btn" type="button" id="btn-dismiss-update-banner"></button>
        </div>
      </div>
      <div id="console-notice" class="console-notice hidden">
        <div class="console-notice-body">
          <svg class="console-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <div>
            <div class="console-notice-title" id="lbl-console-notice-title"></div>
            <div class="console-notice-desc" id="lbl-console-notice-desc"></div>
          </div>
        </div>
        <button class="btn" type="button" id="btn-dismiss-console-notice"></button>
      </div>
      <div class="toolbar">
        <div class="segmented" id="window-control">
          <button class="seg-btn" data-window="today"></button>
          <button class="seg-btn" data-window="7d"></button>
          <button class="seg-btn" data-window="15d"></button>
          <button class="seg-btn" data-window="30d"></button>
          <button class="seg-btn active" data-window="all"></button>
        </div>
        <div class="toolbar-right">
          <button class="btn" id="btn-refresh"></button>
          <button class="btn btn-primary" id="btn-export-png"></button>
        </div>
      </div>

      <div id="dashboard-empty" class="card empty-state hidden">
        <div style="margin-bottom:10px;"><span class="badge badge-green" id="empty-badge"></span></div>
        <h3 id="empty-title"></h3>
        <p id="empty-desc" style="max-width:520px;margin:0 auto 18px;"></p>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="btn-empty-setup"></button>
          <button class="btn hidden" id="btn-empty-refresh"></button>
        </div>
      </div>

      <div id="dashboard-content">
        <!-- Row 1: 4 KPI Cards (Hero Saved Tokens + Turns + Payload + Cost) -->
        <div class="kpi-grid">
          <div class="card hero-token-card" id="hero-token-card">
            <div class="hero-token-head">
              <span class="hero-token-title">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                <span id="lbl-kpi-tokens"></span>
              </span>
              <span class="hero-token-tag">Total Saved</span>
            </div>
            <div class="hero-token-stage" id="hero-token-stage">
              <div class="hero-token-num" id="val-saved-tokens-hero">0</div>
            </div>
            <div class="hero-token-foot">
              <span class="hero-token-unit">tokens</span>
              <span class="hero-live-pill"><span class="hero-live-dot"></span><span id="lbl-hero-live"></span></span>
            </div>
          </div>

          <div class="card">
            <div class="kpi-head">
              <span class="kpi-label" id="lbl-kpi-turns"></span>
              <span class="kpi-tag">TURNS</span>
            </div>
            <div class="kpi-main">
              <span class="kpi-value num" id="val-saved-turns">0</span>
              <span class="badge badge-green num" id="val-turns-pct">-0%</span>
            </div>
            <div id="spark-turns" style="height:26px;margin-bottom:6px;"></div>
            <div class="kpi-sub num" id="sub-kpi-turns"></div>
          </div>

          <div class="card" id="card-kpi-distill">
            <div class="kpi-head">
              <span class="kpi-label" id="lbl-kpi-distill"></span>
              <span class="kpi-tag" id="tag-kpi-distill">DISTILL</span>
            </div>
            <div class="kpi-main">
              <span class="kpi-value num" id="val-avg-distill" style="white-space:nowrap;">0 <span style="font-size:13px;font-weight:500;color:var(--muted);">tokens</span></span>
              <span class="badge badge-green" id="val-distill-badge"></span>
            </div>
            <div class="meter-track"><div class="meter-fill" id="bar-distill" style="width:0%"></div></div>
            <div class="meter-scale"><span>0</span><span id="scale-distill-mid">3.5k</span><span id="scale-distill-max">50k TPM</span></div>
            <div class="kpi-sub" id="sub-kpi-distill"></div>
          </div>

          <div class="card" id="card-kpi-calls">
            <div class="kpi-head">
              <span class="kpi-label" id="lbl-kpi-cost"></span>
              <span class="kpi-tag">CALLS</span>
            </div>
            <div class="kpi-main">
              <span class="kpi-value num" id="val-cost">0</span>
            </div>
            <div id="bars-quota" style="height:26px;display:flex;align-items:flex-end;gap:4px;margin-bottom:6px;"></div>
            <div class="kpi-sub num" id="sub-kpi-cost"></div>
          </div>

          <div class="card hidden" id="card-kpi-payload-top">
            <div class="kpi-head">
              <span class="kpi-label" id="lbl-kpi-payload-top"></span>
              <span class="kpi-tag">PAYLOAD</span>
            </div>
            <div class="kpi-payload-compact">
              <div>
                <div class="kpi-value num" id="val-reduction-pct-top">0%</div>
                <div class="kpi-sub num" id="sub-saved-bytes-top" style="margin-top:4px;font-weight:600;color:var(--emerald-ink);"></div>
              </div>
              <div id="ring-payload-top" style="width:66px;height:66px;flex-shrink:0;"></div>
            </div>
            <div class="kpi-sub num" id="sub-kpi-payload-top"></div>
          </div>
        </div>

        <!-- Row 2: Value Reduction Dual Funnel -->
        <div class="card funnel-card" id="funnel-card">
          <div class="chart-head" style="margin-bottom:6px;">
            <div>
              <h2 class="chart-title" id="funnel-title"></h2>
              <p class="chart-sub" id="funnel-sub"></p>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="badge badge-green num" id="funnel-badge-noise"></span>
              <span class="badge badge-green num" id="funnel-badge-turns"></span>
            </div>
          </div>
          <div class="funnel-grid">
            <div class="funnel-col">
              <div class="funnel-col-head">
                <span id="funnel-left-title"></span>
                <span class="funnel-col-tag">CONTEXT NOISE</span>
              </div>
              <div id="funnel-left-host"></div>
            </div>
            <div class="funnel-col">
              <div class="funnel-col-head">
                <span id="funnel-right-title"></span>
                <span class="funnel-col-tag">INTERACTION TURNS</span>
              </div>
              <div id="funnel-right-host"></div>
            </div>
          </div>
        </div>

        <!-- Row 3: 3/4 Wide Trend Chart + 1/4 Payload Card -->
        <div class="trend-distill-grid" id="row-trend-payload">
          <div class="card">
            <div class="chart-head">
              <div>
                <h2 class="chart-title" id="trend-chart-title"></h2>
                <p class="chart-sub num" id="trend-chart-sub"></p>
              </div>
              <div class="chart-controls">
                <div class="chart-legend" id="trend-legend"></div>
                <div class="segmented" id="trend-mode-control">
                  <button class="seg-btn active" data-mode="bytes"></button>
                  <button class="seg-btn" data-mode="rate"></button>
                </div>
                <div class="segmented" id="trend-days-control">
                  <button class="seg-btn active" data-days="15"></button>
                  <button class="seg-btn" data-days="30"></button>
                </div>
              </div>
            </div>
            <div class="chart-wrap">
              <div id="trend-svg-host"></div>
              <div class="chart-tooltip num" id="trend-tooltip"></div>
            </div>
          </div>

          <div class="card distill-side-card" id="card-payload-side">
            <div class="kpi-head">
              <span class="kpi-label" id="lbl-kpi-payload"></span>
              <span class="kpi-tag">PAYLOAD</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin:14px 0;">
              <div>
                <div class="kpi-value num" id="val-reduction-pct" style="font-size:32px;">0%</div>
                <div class="kpi-sub num" id="sub-saved-bytes" style="margin-top:6px;font-weight:600;color:var(--emerald-ink);"></div>
              </div>
              <div id="ring-payload" style="width:96px;height:96px;flex-shrink:0;"></div>
            </div>
            <div class="kpi-sub num" id="sub-kpi-payload" style="padding-top:10px;border-top:1px solid var(--line);"></div>
          </div>
        </div>

        <!-- Row 4: Recent 20 Distill Token Distribution + Turns Compare & Safety Status -->
        <div class="two-col" id="row-distill-turns">
          <div class="card" id="card-distill-chart">
            <div class="chart-head">
              <div>
                <h2 class="chart-title" id="distill-chart-title"></h2>
                <p class="chart-sub num" id="distill-chart-sub"></p>
              </div>
              <span class="badge badge-green" id="distill-chart-pill"></span>
            </div>
            <div class="chart-wrap">
              <div id="distill-svg-host"></div>
              <div class="chart-tooltip num" id="distill-tooltip"></div>
            </div>
          </div>

          <div class="card" id="card-turns-status">
            <div class="kpi-head">
              <span class="chart-title" id="turns-compare-title"></span>
              <span class="badge badge-green num" id="turns-compare-badge"></span>
            </div>
            <div class="compare-box">
              <div class="compare-row">
                <div class="compare-meta">
                  <span id="lbl-compare-base" style="color:var(--muted);"></span>
                  <span class="num" style="font-weight:600;" id="val-compare-base">0</span>
                </div>
                <div class="compare-track"><div class="compare-fill" style="width:100%;background:#a7f3d0;"></div></div>
              </div>
              <div class="compare-row">
                <div class="compare-meta">
                  <span style="font-weight:600;color:var(--emerald-ink);">AirBrowse</span>
                  <span class="num" style="font-weight:700;color:var(--emerald-ink);" id="val-compare-sb">0</span>
                </div>
                <div class="compare-track"><div class="compare-fill" id="bar-compare-sb" style="width:50%;background:var(--emerald);"></div></div>
              </div>
            </div>

            <div style="padding-top:12px;border-top:1px solid var(--line);">
              <div class="kpi-head" style="margin-bottom:4px;">
                <span class="kpi-label" id="lbl-status-title" style="font-weight:600;color:var(--ink);"></span>
                <span class="kpi-sub num" id="lbl-status-total"></span>
              </div>
              <div class="status-stack" id="status-stack-bar"></div>
              <div class="status-legend" id="status-legend"></div>
            </div>
          </div>
        </div>

        <!-- Row 5: Execution Split Donut + Active Environment -->
        <div class="two-col" id="row-split-env">
          <div class="card" id="card-split-donut">
            <div class="kpi-head">
              <span class="chart-title" id="lbl-split-title"></span>
              <span class="kpi-sub num" id="lbl-split-total"></span>
            </div>
            <div class="split-body">
              <div id="donut-split" style="width:112px;height:112px;flex-shrink:0;"></div>
              <div class="split-rows">
                <div class="split-row">
                  <span class="split-row-left"><span class="split-swatch" style="background:var(--emerald)"></span><span id="lbl-split-det"></span></span>
                  <span class="num" style="font-weight:600;" id="val-split-det">0%</span>
                </div>
                <div class="split-row">
                  <span class="split-row-left"><span class="split-swatch" style="background:#475569"></span><span id="lbl-split-ai"></span></span>
                  <span class="num" style="font-weight:600;" id="val-split-ai">0%</span>
                </div>
              </div>
            </div>
            <div class="card-footer-line">
              <span class="num" id="lbl-split-footer"></span>
              <span class="badge badge-green" id="lbl-split-badge"></span>
            </div>
          </div>

          <div class="card" id="card-env-summary">
            <div class="kpi-head">
              <span class="chart-title" id="lbl-env-title"></span>
              <span class="badge badge-slate mono">LOCAL</span>
            </div>
            <div class="env-list" id="env-summary-list"></div>
            <div class="card-footer-line">
              <span class="mono" style="font-size:11.5px;" id="lbl-env-rev"></span>
              <button class="link-btn" id="btn-goto-settings"></button>
            </div>
          </div>
        </div>

        <!-- Row 5: Breakdown Table -->
        <div class="card">
          <div class="table-head-bar">
            <h2 class="chart-title" id="lbl-table-title" style="margin:0;"></h2>
            <div class="segmented" id="breakdown-control">
              <button class="seg-btn active" data-dim="byTool"></button>
              <button class="seg-btn" data-dim="byProvider"></button>
              <button class="seg-btn" data-dim="byDomain"></button>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th id="th-name"></th>
                  <th class="right" id="th-calls"></th>
                  <th class="right" id="th-saved"></th>
                  <th id="th-ratio"></th>
                  <th class="right" id="th-time"></th>
                </tr>
              </thead>
              <tbody id="breakdown-tbody"></tbody>
            </table>
          </div>
        </div>
      </div>

    </section>

    <section id="view-settings" class="settings-wrap hidden">
      <div id="settings-notice" class="console-notice hidden">
        <div class="console-notice-body">
          <svg class="console-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <div>
            <div class="console-notice-title" id="lbl-settings-notice-title"></div>
            <div class="console-notice-desc" id="lbl-settings-notice-desc"></div>
          </div>
        </div>
        <button class="btn" type="button" id="btn-dismiss-settings-notice"></button>
      </div>

      <div class="settings-meta">
        <span class="mono" id="cfg-meta-path"></span>
        <span class="badge badge-amber hidden" id="cfg-dirty-badge"></span>
      </div>

      <div class="settings-anchor-bar">
        <div class="segmented" id="settings-anchor-control" style="width:100%;justify-content:space-between;">
          <button class="seg-btn active" id="anchor-provider" data-target="sec-provider-card" style="flex:1;"></button>
          <button class="seg-btn" id="anchor-browser" data-target="sec-browser-card" style="flex:1;"></button>
          <button class="seg-btn" id="anchor-tuning" data-target="sec-tuning-card" style="flex:1;"></button>
        </div>
      </div>

      <div class="card settings-card" id="sec-provider-card">
        <h3 id="sec-provider-title"></h3>
        <div class="decision-toggle-banner">
          <div>
            <div class="toggle-title" id="lbl-decision-enabled"></div>
            <div class="toggle-sub" id="sub-decision-enabled"></div>
          </div>
          <label class="switch"><input type="checkbox" id="inp-decision-enabled" checked /><span class="slider"></span></label>
        </div>
        <div id="provider-config-fields">
          <div class="provider-grid">
            <div class="provider-card" id="prov-google" data-provider="google">
              <div class="provider-card-title">Google Gemini Decision 1</div>
              <div class="provider-card-sub" id="prov-google-sub"></div>
            </div>
            <div class="provider-card" id="prov-system-one" data-provider="system-one">
              <div class="provider-card-title">TypeSafe JEV / System One</div>
              <div class="provider-card-sub" id="prov-system-one-sub"></div>
            </div>
          </div>
          <div class="form-grid">
            <div class="form-field full">
              <label class="form-label"><span id="lbl-api-key"></span><span class="form-hint" id="hint-api-key"></span></label>
              <div class="key-row">
                <input class="input mono" type="password" id="inp-api-key" autocomplete="off" />
                <button class="btn btn-primary hidden" type="button" id="btn-confirm-key"></button>
                <button class="btn hidden" type="button" id="btn-cancel-key"></button>
              </div>
            </div>
            <div class="form-field">
              <label class="form-label" id="lbl-model"></label>
              <input class="input mono" type="text" id="inp-model" />
            </div>
            <div class="form-field">
              <label class="form-label" id="lbl-base-url"></label>
              <input class="input mono" type="text" id="inp-base-url" />
            </div>
          </div>
          <div class="privacy-note">
            <div id="txt-privacy-note"></div>
            <div class="provider-key-links" id="provider-key-links"></div>
          </div>
          <div class="test-bar">
            <button class="btn" type="button" id="btn-test-conn"></button>
            <span class="badge hidden" id="test-conn-result"></span>
          </div>
        </div>
      </div>

      <div class="card settings-card" id="sec-browser-card">
        <h3 id="sec-browser-title"></h3>
        <p class="settings-desc" id="sec-browser-desc"></p>
        <div class="form-grid">
          <div class="form-field">
            <label class="form-label" id="lbl-browser-channel"></label>
            <select class="input" id="inp-channel">
              <option value="auto">Auto (Chrome / Edge)</option>
              <option value="chrome">Google Chrome</option>
              <option value="msedge">Microsoft Edge</option>
              <option value="chromium">Playwright Chromium</option>
            </select>
          </div>
          <div class="form-field">
            <label class="form-label"><span id="lbl-proxy"></span><span class="form-hint" id="hint-proxy"></span></label>
            <div class="key-row">
              <input class="input mono" type="text" id="inp-proxy" placeholder="http://localhost:7890" />
              <button class="btn hidden" type="button" id="btn-clear-proxy"></button>
            </div>
          </div>
          <div class="form-field full">
            <label class="form-label" id="lbl-profile-dir"></label>
            <input class="input mono" type="text" id="inp-profile-dir" />
          </div>
          <div class="form-field full">
            <label class="form-label" id="lbl-cdp-url"></label>
            <input class="input mono" type="text" id="inp-cdp-url" placeholder="http://localhost:9222" />
          </div>
        </div>
        <div class="toggle-row">
          <div>
            <div class="toggle-title" id="lbl-headed"></div>
            <div class="toggle-sub" id="sub-headed"></div>
          </div>
          <label class="switch"><input type="checkbox" id="inp-headed" /><span class="slider"></span></label>
        </div>
        <div class="toggle-row">
          <div>
            <div class="toggle-title" id="lbl-keep-open"></div>
            <div class="toggle-sub" id="sub-keep-open"></div>
          </div>
          <label class="switch"><input type="checkbox" id="inp-keep-open" /><span class="slider"></span></label>
        </div>
      </div>


      <div class="card settings-card" id="sec-tuning-card">
        <details class="accordion" id="tuning-details" open>
          <summary><span id="sec-tuning-title"></span><span class="badge badge-slate" id="sec-tuning-badge"></span></summary>
          <div class="accordion-body">
            <div class="form-grid">
              <div class="form-field">
                <label class="form-label"><span id="lbl-tune-maxDistillTokens"></span><span class="form-hint">1000 - 6000</span></label>
                <div class="tune-control-row">
                  <input class="tune-slider" type="range" id="rng-maxDistillTokens" min="1000" max="6000" step="100" />
                  <input class="input mono tune-num" type="number" id="inp-maxDistillTokens" min="1000" max="6000" step="100" />
                </div>
                <span class="form-hint" id="desc-tune-maxDistillTokens"></span>
              </div>
              <div class="form-field">
                <label class="form-label"><span id="lbl-tune-maxCandidates"></span><span class="form-hint">20 - 254</span></label>
                <div class="tune-control-row">
                  <input class="tune-slider" type="range" id="rng-maxCandidates" min="20" max="254" step="5" />
                  <input class="input mono tune-num" type="number" id="inp-maxCandidates" min="20" max="254" step="5" />
                </div>
                <span class="form-hint" id="desc-tune-maxCandidates"></span>
              </div>
              <div class="form-field" data-decision-only="1">
                <label class="form-label"><span id="lbl-tune-minConfidence"></span><span class="form-hint">0.40 - 0.95</span></label>
                <div class="tune-control-row">
                  <input class="tune-slider" type="range" id="rng-minConfidence" min="0.40" max="0.95" step="0.05" />
                  <input class="input mono tune-num" type="number" id="inp-minConfidence" min="0.40" max="0.95" step="0.05" />
                </div>
                <span class="form-hint" id="desc-tune-minConfidence"></span>
              </div>
              <div class="form-field" data-decision-only="1">
                <label class="form-label"><span id="lbl-tune-minMargin"></span><span class="form-hint">0.05 - 0.40</span></label>
                <div class="tune-control-row">
                  <input class="tune-slider" type="range" id="rng-minMargin" min="0.05" max="0.40" step="0.05" />
                  <input class="input mono tune-num" type="number" id="inp-minMargin" min="0.05" max="0.40" step="0.05" />
                </div>
                <span class="form-hint" id="desc-tune-minMargin"></span>
              </div>
              <div class="form-field">
                <label class="form-label"><span id="lbl-tune-defaultMaxSteps"></span><span class="form-hint">1 - 25</span></label>
                <div class="tune-control-row">
                  <input class="tune-slider" type="range" id="rng-defaultMaxSteps" min="1" max="25" step="1" />
                  <input class="input mono tune-num" type="number" id="inp-defaultMaxSteps" min="1" max="25" step="1" />
                </div>
                <span class="form-hint" id="desc-tune-defaultMaxSteps"></span>
              </div>
              <div class="form-field" data-decision-only="1">
                <label class="form-label"><span id="lbl-tune-decisionTimeoutMs"></span><span class="form-hint">3000 - 30000</span></label>
                <div class="tune-control-row">
                  <input class="tune-slider" type="range" id="rng-decisionTimeoutMs" min="3000" max="30000" step="1000" />
                  <input class="input mono tune-num" type="number" id="inp-decisionTimeoutMs" min="3000" max="30000" step="1000" />
                </div>
                <span class="form-hint" id="desc-tune-decisionTimeoutMs"></span>
              </div>
              <div class="form-field">
                <label class="form-label"><span id="lbl-tune-actionTimeoutMs"></span><span class="form-hint">3000 - 30000</span></label>
                <div class="tune-control-row">
                  <input class="tune-slider" type="range" id="rng-actionTimeoutMs" min="3000" max="30000" step="1000" />
                  <input class="input mono tune-num" type="number" id="inp-actionTimeoutMs" min="3000" max="30000" step="1000" />
                </div>
                <span class="form-hint" id="desc-tune-actionTimeoutMs"></span>
              </div>
            </div>
            <button class="btn" type="button" id="btn-reset-tuning"></button>
          </div>
        </details>
      </div>

      <div class="sticky-bar hidden" id="cfg-sticky-bar">
        <div class="sticky-inner">
          <span class="form-hint mono">~/.airbrowse/config.json</span>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span class="inline-status hidden" id="cfg-save-status"></span>
            <button class="btn" type="button" id="btn-discard"></button>
            <button class="btn btn-primary" type="button" id="btn-save-config"></button>
          </div>
        </div>
      </div>
    </section>

    <section id="view-mcp" class="settings-wrap hidden">
      <div id="mcp-key-notice" class="console-notice console-notice-warn hidden">
        <div class="console-notice-body">
          <svg class="console-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <div>
            <div class="console-notice-title" id="lbl-mcp-key-notice-title"></div>
            <div class="console-notice-desc" id="lbl-mcp-key-notice-desc"></div>
          </div>
        </div>
        <div class="console-notice-actions">
          <button class="btn btn-primary" type="button" id="btn-mcp-goto-key"></button>
          <button class="btn" type="button" id="btn-mcp-disable-decision"></button>
        </div>
      </div>

      <div class="card settings-card">
        <h3 id="mcp-oneclick-title"></h3>
        <p class="settings-desc" id="mcp-oneclick-desc"></p>
        <div class="agent-rules-toggle">
          <div>
            <div class="toggle-title" id="lbl-include-rules"></div>
            <div class="toggle-sub" id="sub-include-rules"></div>
          </div>
          <label class="switch"><input type="checkbox" id="inp-include-rules" checked /><span class="slider"></span></label>
        </div>
        <div class="agent-list" id="agent-install-list"></div>
        <div style="margin-top:6px;"><span class="badge badge-green hidden" id="agent-install-status"></span></div>
      </div>

      <div class="card settings-card">
        <h3 id="mcp-title"></h3>
        <p class="settings-desc" id="mcp-desc"></p>
        <div class="segmented" id="mcp-client-control" style="margin-bottom:14px;">
          <button class="seg-btn active" id="mcp-preset-claude" data-client="claude-code"></button>
          <button class="seg-btn" id="mcp-preset-codex" data-client="codex"></button>
          <button class="seg-btn" id="mcp-preset-json" data-client="json"></button>
        </div>
        <div class="form-hint" id="mcp-client-hint" style="margin-bottom:6px;"></div>
        <pre class="code-box" id="mcp-snippet-code"></pre>
        <div class="test-bar">
          <button class="btn btn-primary" type="button" id="btn-copy-mcp"></button>
        </div>
      </div>

      <div class="card settings-card">
        <h3 id="mcp-rules-title"></h3>
        <p class="settings-desc" id="mcp-rules-desc"></p>
        <pre class="code-box" id="mcp-rules-code"></pre>
        <div class="test-bar">
          <button class="btn" type="button" id="btn-copy-rules"></button>
        </div>
      </div>

      <div class="card settings-card">
        <h3 id="mcp-tools-title"></h3>
        <p class="settings-desc" id="mcp-tools-desc"></p>
        <div class="mcp-tool-grid">
          <div class="mcp-tool-item">
            <div class="mono" style="font-weight:600;margin-bottom:4px;">browser_open</div>
            <div class="form-hint">Open URL or reuse tab &amp; return compact page metadata</div>
          </div>
          <div class="mcp-tool-item">
            <div class="mono" style="font-weight:600;margin-bottom:4px;">browser_act</div>
            <div class="form-hint">Execute a single semantic action with verification guard</div>
          </div>
          <div class="mcp-tool-item">
            <div class="mono" style="font-weight:600;margin-bottom:4px;">browser_run_steps</div>
            <div class="form-hint">Chain multi-step browser flows in 1 main-LLM turn</div>
          </div>
          <div class="mcp-tool-item">
            <div class="mono" style="font-weight:600;margin-bottom:4px;">browser_read</div>
            <div class="form-hint">Read bounded text, structured data, or diagnostic elements on demand</div>
          </div>
          <div class="mcp-tool-item" style="grid-column:1 / -1;">
            <div class="mono" style="font-weight:600;margin-bottom:4px;">browser_session</div>
            <div class="form-hint">List, switch, inspect, or close active browser tabs</div>
          </div>
        </div>
      </div>

      <div class="card settings-card">
        <h3 id="mcp-cli-title"></h3>
        <pre class="code-box" style="margin-bottom:0;">airbrowse start       # Create desktop shortcut &amp; open local console
airbrowse doctor      # Verify API key, browser binary &amp; network
airbrowse stats       # Print terminal savings summary</pre>
      </div>
    </section>

    <section id="view-system" class="settings-wrap hidden">
      <div class="card settings-card" id="sec-ui-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;">
          <h3 id="sec-ui-title" style="margin:0;"></h3>
          <span class="badge badge-green hidden" id="system-save-status"></span>
        </div>
        <div class="toggle-row">
          <div>
            <div class="toggle-title" id="lbl-stats-enabled"></div>
            <div class="toggle-sub" id="sub-stats-enabled"></div>
          </div>
          <label class="switch"><input type="checkbox" id="inp-stats-enabled" /><span class="slider"></span></label>
        </div>
        <div class="toggle-row">
          <div>
            <div class="toggle-title" id="lbl-record-domain"></div>
            <div class="toggle-sub" id="sub-record-domain"></div>
          </div>
          <label class="switch"><input type="checkbox" id="inp-record-domain" /><span class="slider"></span></label>
        </div>
        <div class="toggle-row">
          <div>
            <div class="toggle-title" id="lbl-desktop-shortcut-title"></div>
            <div class="toggle-sub" id="sub-desktop-shortcut"></div>
            <div style="margin-top:6px;"><span class="badge badge-green hidden" id="desktop-install-result"></span></div>
          </div>
          <button class="btn" type="button" id="btn-install-desktop"></button>
        </div>
        <div class="toggle-row" style="align-items:flex-start;">
          <div style="flex:1;min-width:220px;">
            <div class="toggle-title" id="lbl-sync-stats-title"></div>
            <div class="toggle-sub" id="sub-sync-stats"></div>
            <div class="hidden" id="import-stats-panel" style="margin-top:10px;padding:12px;border-radius:var(--r-md);background:var(--inset-bg);box-shadow:inset 0 0 0 1px var(--hairline);">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                <span class="mono" style="font-size:12px;font-weight:600;" id="import-file-name"></span>
                <div class="segmented" id="import-mode-control">
                  <button class="seg-btn active" type="button" data-import-mode="append" id="btn-import-mode-append"></button>
                  <button class="seg-btn" type="button" data-import-mode="replace" id="btn-import-mode-replace"></button>
                </div>
              </div>
              <div class="form-hint hidden" id="import-replace-warn" style="color:var(--danger);margin-bottom:8px;"></div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-primary" type="button" id="btn-import-confirm"></button>
                <button class="btn" type="button" id="btn-import-cancel"></button>
              </div>
            </div>
            <div style="margin-top:8px;">
              <span class="badge badge-green hidden" id="sync-stats-result"></span>
            </div>
          </div>
          <div style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <input type="file" id="inp-import-stats-file" accept=".jsonl,.ndjson,.txt" class="hidden" />
            <button class="btn" type="button" id="btn-export-stats"></button>
            <button class="btn" type="button" id="btn-import-stats"></button>
          </div>
        </div>
        <div class="toggle-row">
          <div>
            <div class="toggle-title" id="lbl-reset-stats-title"></div>
            <div class="toggle-sub" id="sub-reset-stats"></div>
          </div>
          <div style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-green hidden" id="reset-stats-done"></span>
            <button class="btn btn-danger" type="button" id="btn-reset-stats"></button>
            <span class="inline-confirm hidden" id="reset-stats-confirm-box">
              <span id="lbl-reset-confirm"></span>
              <button class="btn btn-danger-solid" type="button" id="btn-reset-stats-confirm"></button>
              <button class="btn" type="button" id="btn-reset-stats-cancel"></button>
            </span>
          </div>
        </div>
      </div>

      <div class="card settings-card" id="sec-about-card">
        <div class="about-brand-head">
          <div class="about-brand-left">
            <svg class="about-brand-logo" viewBox="52 52 408 408" fill="none" aria-hidden="true">
              <use href="#ab-pane" fill="url(#ab-bf)" stroke="#94A3B8" stroke-opacity="0.42" stroke-width="4"/>
              <use href="#ab-pane" transform="translate(75 75)" fill="url(#ab-ff)"/>
              <g clip-path="url(#ab-cf)">
                <g clip-path="url(#ab-cb)"><rect x="120" y="120" width="275" height="275" fill="url(#ab-og)"/></g>
                <use href="#ab-pane" fill="none" stroke="#E0F2FE" stroke-opacity="0.35" stroke-width="4"/>
              </g>
              <use href="#ab-pane" transform="translate(75 75)" fill="none" stroke="#CCFBF1" stroke-opacity="0.65" stroke-width="4"/>
            </svg>
            <div>
              <div class="about-brand-title">AirBrowse <span class="brand-ver">v${safeVersion}</span></div>
              <div class="about-brand-slogan" id="about-slogan"></div>
            </div>
          </div>
          <div class="about-update-box">
            <span class="update-status-pill hidden" id="about-update-status"></span>
            <button class="btn" type="button" id="btn-about-upgrade"></button>
          </div>
        </div>
        <div class="about-info-list" id="about-info-list"></div>
        <div class="social-row" id="about-social-row"></div>
      </div>

      <div class="card settings-card" id="sec-feedback-card">
        <h3 id="fb-title"></h3>
        <p class="settings-desc" id="fb-desc"></p>
        <div id="fb-form-body">
          <div class="form-field hidden" id="fb-cat-wrap">
            <label class="form-label" id="fb-cat-label"></label>
            <select class="input" id="fb-category"></select>
          </div>
          <div class="form-field">
            <label class="form-label" id="fb-msg-label"></label>
            <textarea class="fb-textarea" id="fb-message"></textarea>
          </div>
          <div class="form-field hidden" id="fb-contact-wrap">
            <label class="form-label" id="fb-contact-label"></label>
            <input class="input" type="text" id="fb-contact" />
          </div>
          <div class="test-bar">
            <button class="btn btn-primary" type="button" id="btn-fb-submit"></button>
            <span class="badge hidden" id="fb-status"></span>
          </div>
        </div>
      </div>

      <div class="card settings-card" id="sec-more-products-card">
        <div class="more-products-head">
          <div>
            <h3 id="more-products-title" style="margin:0 0 2px;"></h3>
            <p class="settings-desc" id="more-products-desc" style="margin:0;"></p>
          </div>
          <a class="link-btn" id="more-products-all-link" target="_blank" rel="noopener noreferrer" style="text-decoration:none;"></a>
        </div>
        <div class="more-products-grid" id="more-products-grid"></div>
      </div>
    </section>

    <section id="view-shutdown" class="shutdown-wrap hidden">
      <div class="card shutdown-card">
        <div class="shutdown-icon" aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>
        </div>
        <h1 class="shutdown-title" id="shutdown-title"></h1>
        <p class="shutdown-sub" id="shutdown-sub"></p>
        <p class="shutdown-body" id="shutdown-body"></p>
        <div class="shutdown-cmd-bar">
          <span class="shutdown-cmd-label">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
            <span id="shutdown-cmd-hint"></span>
          </span>
          <button class="btn mono" type="button" id="btn-copy-reopen">airbrowse start</button>
        </div>
      </div>
      <div class="shutdown-foot">AirBrowse Local Console · Safe Shutdown Complete</div>
    </section>
  </main>

  <div id="agent-done-modal" class="agent-modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="agent-modal-title">
    <div class="agent-modal-card">
      <div class="agent-modal-icon" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <h3 class="agent-modal-title" id="agent-modal-title"></h3>
      <div class="agent-modal-restart">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
        <span id="agent-modal-restart-text"></span>
      </div>
      <div class="agent-modal-paths mono" id="agent-modal-paths"></div>
      <div class="agent-modal-actions">
        <button class="btn btn-primary" type="button" id="btn-close-agent-modal"></button>
      </div>
    </div>
  </div>

  <div id="mcp-key-check-modal" class="agent-modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="mcp-key-modal-title">
    <div class="agent-modal-card">
      <div class="agent-modal-icon warn" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
      </div>
      <h3 class="agent-modal-title" id="mcp-key-modal-title"></h3>
      <p class="agent-modal-desc" id="mcp-key-modal-desc"></p>
      <div class="agent-modal-actions stack">
        <button class="btn btn-primary" type="button" id="btn-mcp-modal-config"></button>
        <button class="btn" type="button" id="btn-mcp-modal-disable"></button>
        <button class="link-btn" type="button" id="btn-mcp-modal-cancel" style="margin-top:4px;"></button>
      </div>
    </div>
  </div>

  <div class="floating-star-wrap hidden" id="floating-star-wrap">
    <a class="floating-star-btn" id="about-star-btn" target="_blank" rel="noopener noreferrer"></a>
    <button class="floating-star-close" id="btn-close-star" type="button" aria-label="Close">×</button>
  </div>

  <script>
    const TOKEN = ${safeToken};
    let lang = ${safeLang};
    let theme = 'light';
    try {
      const savedTheme = localStorage.getItem('airbrowse_theme');
      if (savedTheme === 'dark' || savedTheme === 'light') {
        theme = savedTheme;
      } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        theme = 'dark';
      }
    } catch (_) {}
    document.documentElement.dataset.theme = theme;
    let isServerStopped = false;
    let activeTab = 'dashboard';
    let starDismissed = false;
    let currentWindow = 'all';
    let trendMode = 'bytes';
    let trendDays = 15;
    let breakdownDim = 'byTool';
    let mcpClientPreset = 'claude-code';
    let latestStats = null;
    let latestSeries = [];
    let latestRecentDistill = [];
    let latestEnv = null;
    let lastStatsFingerprint = '';
    let lastHeroTokenText = '';
    let lastHeroTokenValue = null;
    let serverConfig = null;
    let observedRevision = 0;
    let dirty = false;
    let latestAgents = [];

    const DICT = {
      'zh-CN': {
        tabDashboard: '收益看板',
        tabSettings: '参数配置',
        tabMcp: 'MCP 接入',
        tabSystem: '系统设置',
        langSwitch: 'EN',
        closeServer: '关闭面板',
        statusReady: (p) => p + ' · 已启用',
        statusMissing: '未配置密钥',
        winToday: '今日',
        win7d: '近 7 天',
        win15d: '近 15 天',
        win30d: '近 30 天',
        winAll: '全部',
        refresh: '刷新',
        exportPng: '导出分享图',
        resetStats: '清空统计',
        themeToDark: '暗黑',
        themeToLight: '浅色',
        copiedInline: '已复制',
        exportedInline: '已导出 PNG',
        resetStatsTitle: '清空本地统计数据',
        resetStatsSub: '清除 ~/.airbrowse/metrics/events.jsonl 中的全部历史收益记录（不影响配置与密钥）',
        confirmReset: '确定要清空全部本地统计记录吗',
        confirmResetOk: '确定清空',
        confirmResetCancel: '取消',
        toastResetOk: '已清空本地统计记录',
        emptyMissingBadge: '还差一步',
        emptyTitle: '尚未配置判断模型密钥',
        emptyDesc: '在参数配置填写 1 个免费 Gemini API 密钥，即可开启低上下文浏览器自动化并记录本地收益',
        emptySetup: '前往配置密钥',
        emptyReadyBadge: '环境已就绪',
        emptyReadyTitle: '配置已生效，等待首次浏览器任务',
        emptyReadyDesc: '你的判断模型密钥已启用；在 Codex / Claude Code 中用 AirBrowse 完成 1 次网页任务后，刷新即可查看压缩率与收益图表',
        emptyReadyBtn: '查看 MCP 接入指南',
        emptyRefreshBtn: '刷新数据',
        kpiTokens: '累计节省 Tokens',
        heroLive: '实时同步',
        kpiTurns: '多步轮次压缩',
        kpiTurnsUnit: '轮',
        kpiTurnsSub: (steps, calls, base) => '多步任务 ' + calls + ' 次调用（原需 ' + base + ' 轮）· 累计 ' + steps + ' 步',
        kpiPayload: '拦截页面载荷',
        kpiSavedBytes: (b) => b + ' 已拦截',
        kpiPayloadSub: (raw, ret, tok) => raw + ' → ' + ret + '（估算拦截 ~' + tok + ' tokens）',
        kpiDistill: '单次平均蒸馏',
        distillHealthy: '健康 ≤ 3,500',
        distillWarn: '偏高 > 3,500',
        kpiDistillSub: '稳守 Google 50k TPM 免费层安全线',
        kpiCost: '判断模型调用',
        kpiCostVal: (n) => n + ' 次',
        kpiCostSub: (tok) => '累计输入 ' + tok + ' tokens',
        kpiCallsBarTip: (label, n) => label + ' · ' + n + ' 次',
        trendModeBytes: '载荷与调用',
        trendModeRate: '每日压缩率',
        rateTitle: (d) => '近 ' + d + ' 天每日平均压缩率',
        rateSub: (avg) => '周期均值 ' + avg + '% · 虚线为 90% 基准线',
        bytesTitle: (d) => '近 ' + d + ' 天载荷拦截与调用趋势',
        bytesSub: (saved, tok, calls) => '周期累计拦截 ' + saved + '（~' + tok + ' tokens）· 共 ' + calls + ' 次',
        days15: '15 天',
        days30: '30 天',
        legendRate: '平均压缩率',
        legendBytes: '拦截载荷',
        legendCalls: '调用次数',
        distillChartTitle: '近期判断调用 Token 分布',
        distillChartSub: (n) => '最近 ' + n + ' 次调用（虚线为 3,500 tokens 免费层安全线）',
        distillChartPill: (okCount, total) => okCount + '/' + total + ' 稳守红线',
        distillNoCalls: '当前窗口暂无判断模型调用（全部走确定性零成本直通）',
        turnsCompareTitle: '多步轮次压缩对比',
        turnsCompareBase: '多步任务逐轮基线（单步原子）',
        turnsCompareUnit: '轮',
        statusTitle: '执行结果与安全防护分布',
        statusCompleted: '一次完成',
        statusEarlyStop: '安全早停（防误点）',
        statusVerifyFail: '预期未达拦截',
        statusOther: '其他异常',
        splitTitle: '执行分流占比',
        splitTotal: (s) => '共 ' + s + ' 步',
        splitDet: '确定性零成本直通',
        splitAi: '判断型 AI 语义选择',
        splitCenter: '零成本直通',
        splitFooter: (ms, ok) => '平均耗时 ' + ms + 'ms · 一次完成率 ' + ok + '%',
        splitBadge: '高确定性',
        envTitle: '当前生效环境摘要',
        envProvider: '判断提供方',
        envKey: '密钥状态',
        envKeyOk: (m) => '已配置（' + m + '）',
        envKeyNo: '未配置',
        envBrowser: '浏览器引擎',
        envProxy: '网络代理',
        envProxyDirect: '直连',
        envProxyOn: '已配置代理',
        gotoSettings: '前往修改配置 →',
        tableTitle: '多维下钻排行',
        dimTool: '按工具',
        dimProvider: '按判断模型',
        dimDomain: '按脱敏域名',
        thName: '名称',
        thCalls: '调用次数',
        thSaved: '拦截载荷',
        thRatio: '压缩率',
        thTime: '平均耗时',
        dirtyBadge: '有未保存修改',
        anchorProvider: '模型与密钥',
        anchorBrowser: '浏览器与登录态',
        anchorUi: '界面与统计隐私',
        anchorTuning: '进阶调优',
        settingsNoticeTitle: '参数配置说明',
        settingsNoticeDesc: '非专业用户仅需填写 1 个 API 密钥即可开箱即用，其余参数均已内置最优默认值。',
        settingsNoticeBtn: '知道了，不再提示',
        secProviderTitle: '判断模型与 API 密钥',
        provGoogleSub: '免费层每天 10,000 次请求 · 0 输出 Token（推荐）',
        provSystemOneSub: '支持 TypeSafe JEV、OpenRouter 与本地 LM Studio',
        lblApiKey: 'API 密钥',
        hintKeySaved: (m) => '已保存：' + m + '（留空保持不变）',
        hintKeyEmpty: '未配置，请粘贴密钥',
        confirmKey: '确定',
        cancelKey: '取消',
        savingKey: '保存中...',
        keySavedInline: '密钥已保存并生效',
        lblModel: '模型名称',
        lblBaseUrl: '接口地址（Base URL）',
        privacyNote: '提示：Google AI Studio 免费层默认可能将输入用于其产品改进；操作敏感内部系统时建议切换付费层或本地 System One 模型。',
        testConn: '测试连通性',
        testingConn: '测试中...',
        testOk: (ms, tok) => '连通成功 · ' + ms + 'ms · ' + tok + ' tokens',
        secBrowserTitle: '浏览器与登录态',
        secBrowserDesc: '优先复用本机 Chrome / Edge，默认开启持久 Profile 登录一次长期免登。',
        lblChannel: '浏览器引擎',
        consoleNoticeTitle: '控制台仅用于查看数据与修改配置，平时可直接关闭',
        consoleNoticeDesc: '使用 AirBrowse MCP 时无需保持此窗口打开。关闭控制台不会影响 AI 调用浏览器，也不会停止本地省 Token 数据统计；需要看数据或调配置时再从桌面图标打开即可。',
        consoleNoticeBtn: '知道了，不再提示',
        updateBannerTitle: '发现 AirBrowse 新版本 v{latest}',
        updateBannerDesc: '当前版本 v{current}，点击更新将自动升级本地控制台与 MCP 服务（升级完成后，请重启控制台及已接入的 AI 客户端以生效）。',
        updateBtnNow: '立即更新',
        updateBtnUpgradeTo: '升级',
        updateBtnCheck: '检查更新',
        updateBtnChecking: '检查中...',
        updateBtnUpgrading: '正在升级...',
        updateBtnDismiss: '关闭',
        updateStatusLatest: '已是最新',
        updateStatusNew: '有新版本 v{latest}',
        updateStatusDone: '已升级至 v{latest}，请重启控制台与 AI 客户端',
        updateToastLatest: '当前 v{current} 已是最新版本',
        updateToastUnavailable: '暂未检测到线上新版本（离线或尚未发布）',
        updateToastSuccess: '已更新到最新版本，请重启控制台与 AI 客户端中的 MCP 服务',
        updateToastFail: '自动升级失败，请手动执行：{cmd}',
        lblProxy: '网络代理（可选）',
        clearProxy: '清除代理',
        hintProxySaved: '已配置（留空保持不变）',
        hintProxyEmpty: '直连',
        lblProfile: '持久 Profile 目录',
        lblCdp: '显式 CDP 调试地址（可选，留空走持久 Profile）',
        lblHeaded: '显示浏览器窗口（有头模式）',
        subHeaded: '建议开启，方便观察 AI 操作并在需要时手动扫码登录',
        lblKeepOpen: '关闭 AI 客户端后保留浏览器窗口',
        subKeepOpen: '开启后独立运行浏览器，退出 Claude / Codex 时不关闭网页，下次可秒连复用',
        secUiTitle: '界面与统计隐私',
        lblUiLang: '默认语言',
        lblStatsOn: '启用本地收益统计',
        subStatsOn: '仅记录纯数值统计到 ~/.airbrowse/metrics/events.jsonl',
        lblRecordDomain: '记录脱敏域名',
        subRecordDomain: '仅保存主机名，绝不保存页面正文、Cookie 或完整带参 URL',
        secTuningTitle: '进阶调优参数（默认已校准）',
        secTuningBadge: '专业用户',
        resetTuning: '恢复默认调优参数',
        tuneLabels: {
          maxDistillTokens: '单次最大蒸馏 Token',
          maxCandidates: '单次最大候选元素数',
          minConfidence: '最低置信度阈值',
          minMargin: '候选最小概率分差',
          defaultMaxSteps: '短链默认最大步数',
          decisionTimeoutMs: '判断接口超时（毫秒）',
          actionTimeoutMs: '浏览器操作超时（毫秒）',
        },
        tuneDescs: {
          maxDistillTokens: '控制发给判断模型的页面上下文上限；复杂页面漏元素可调大，若遇 429 限流请调小。',
          maxCandidates: '限制每次筛选的交互控件总数；控件极多的后台可调大，调小可进一步省判断 Token。',
          minConfidence: '模型有多把握才自动执行；怕误点重要按钮可调高，频繁“歧义早停”可适当调低。',
          minMargin: '要求第一名与第二名概率拉开差距；同名按钮多时调高防点错，太保守时可调低。',
          defaultMaxSteps: '限制单次连续执行（browser_run_steps）的步数；长表单可调大，需频繁接手可调小。',
          decisionTimeoutMs: '等待判断模型响应的最长时间；走代理或网络慢时可调大，想快速交回主模型可调小。',
          actionTimeoutMs: '等待元素可见、可点击及结果验证生效的超时；加载较慢的重型后台可适当调大。',
        },
        providerKeyLinksHtml: '<div>获取密钥：<a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio（免费，无需绑卡）</a> · 免费层每天 10,000 次请求 / 50,000 TPM / 0 输出 Token（部分地区需配置下方代理）</div><div>备用 / 本地：<a href="https://console.typesafe.ai" target="_blank" rel="noopener noreferrer">TypeSafe Console（System One / JEV）</a> · 约 $0.042/M 输入 Token，亦支持 OpenRouter 与本地 LM Studio 离线运行</div>',
        mcpOneclickTitle: '一键安装到本地 AI 客户端',
        mcpOneclickDesc: '自动写入本地客户端 MCP 配置（修改前自动留存 .airbrowse.bak 备份），并可选同时写入全局引导规则，让 AI 优先调用 AirBrowse',
        lblIncludeRules: '同时写入全局引导规则（CLAUDE.md / AGENTS.md）',
        subIncludeRules: '使用幂等标记块安全追加，不覆盖你现有的全局规则；Claude Code 写入 ~/.claude/CLAUDE.md，Codex 写入 ~/.codex/AGENTS.md',
        agentStatusInstalled: '已接入 MCP',
        agentStatusNotInstalled: '未接入',
        agentStatusRulesOn: '规则已写入',
        agentBtnInstall: '一键安装',
        agentBtnUpdate: '更新配置',
        agentBtnInstalling: '写入中...',
        mcpKeyNoticeTitle: '接入前请先配置判断模型 API 密钥',
        mcpKeyNoticeDesc: 'AirBrowse 依赖判断模型 API 密钥执行页面蒸馏与元素定位。建议先在「参数配置」填写 1 个免费 Gemini API 密钥，再完成客户端接入（已接入后补填也无需重新配置）。',
        mcpKeyNoticeBtn: '前往配置密钥',
        agentInstallDone: (name, cfg, rules) => '已完成 ' + name + ' 接入：' + cfg + (rules ? (' · 已写入全局规则 ' + rules) : ''),
        agentModalTitle: (name) => name + ' 安装完成',
        agentModalRestart: (name) => '请重启 ' + name + ' 客户端后即可开始使用 AirBrowse',
        agentModalConfigLbl: 'MCP 配置：',
        agentModalRulesLbl: '全局规则：',
        agentModalBtn: '知道了，去重启客户端',
        mcpTitle: '手动配置片段（复制使用）',
        mcpDesc: 'AirBrowse 会自动读取本地 ~/.airbrowse/config.json 中的密钥与浏览器设置，客户端配置中无需写入明文 API Key',
        mcpPresetClaude: 'Claude Code',
        mcpPresetCodex: 'Codex',
        mcpPresetJson: '通用 JSON（Cursor / Windsurf）',
        mcpHintClaudeCode: '在终端执行以下命令即可将 AirBrowse 注册为 Claude Code 的全局浏览器 MCP',
        mcpHintCodex: '可通过 CLI 注册，或将 TOML 片段追加到 ~/.codex/config.toml',
        mcpHintJson: '将以下片段添加到对应 IDE / 客户端的 mcpServers 配置中',
        mcpRulesTitle: '全局 / 项目引导规则（手动添加）',
        mcpRulesDesc: '如果你采用手动安装、源码构建或使用 Cursor / Windsurf，建议将下面几行添加到全局规则文件（~/.claude/CLAUDE.md、~/.codex/AGENTS.md）或项目根目录的 CLAUDE.md / AGENTS.md 中',
        copyRules: '复制引导规则',
        mcpToolsTitle: '暴露的 5 个核心 MCP 工具',
        mcpToolsDesc: '主模型只需调用这 5 个精简工具即可完成浏览、读取、单步、多步连续自动化与会话管理',
        mcpCliTitle: '常用本地命令行指令',
        copyMcp: '复制配置片段',
        discard: '放弃修改',
        saveConfig: '保存配置',
        toastSaved: '配置已保存并立即生效',
        toastCopied: '已复制 MCP 配置片段（不含明文密钥）',
        toastExternalChange: '检测到外部修改了配置文件',
        toastSyncBtn: '同步最新',
        toastExportedPng: '已下载 PNG 收益分享图（无密钥脱敏）',
        toastShutdown: '控制台面板已关闭',
        shutdownTitle: '控制台面板已关闭',
        shutdownSub: 'Local Console Stopped',
        shutdownBody: '仅停止了当前网页控制台，不影响 Codex、Claude Code 等客户端中的 AirBrowse MCP 正常运行，现在可以直接关闭此标签页',
        shutdownCmdHint: '如需再次打开，在终端运行',
        statusOffline: '已关闭',
        syncStatsTitle: '多设备统计导出与合并',
        syncStatsSub: '导出本机 JSONL 或导入其他设备的统计文件，支持自动去重追加合并与覆盖替换',
        btnExportStats: '导出数据',
        btnImportStats: '导入合并',
        exportedStatsInline: '已导出 JSONL',
        importModeAppend: '追加合并（自动去重）',
        importModeReplace: '覆盖替换',
        importReplaceWarn: '将用该文件完整替换本机现有统计记录，原文件会自动备份为 events.jsonl.bak',
        importConfirm: '确定导入',
        importCancel: '取消',
        importResultAppend: (add, dup, total) => '已合并：新增 ' + add + ' 条 · 跳过重复 ' + dup + ' 条（当前共 ' + total + ' 条）',
        importResultReplace: (count, dup) => '已覆盖导入 ' + count + ' 条记录（跳过重复 ' + dup + ' 条，已自动留存备份）',
        desktopShortcutTitle: '桌面独立窗口快捷方式',
        desktopShortcutSub: '在桌面创建双击图标，无需打开终端即可用无地址栏独立窗口启动控制台',
        btnInstallDesktop: '创建桌面图标',
        desktopInstalled: (label) => '已在桌面创建：' + label,
        funnelTitle: '成本压缩双漏斗',
        funnelSub: '从原始网页到昂贵主模型的逐层噪音过滤与轮次压缩',
        funnelBadgeNoise: (pct) => '拦截噪音 ' + pct + '%',
        funnelBadgeTurns: (pct) => '多步轮次压缩 ' + pct + '%',
        funnelLeftTitle: '上下文噪音过滤',
        funnelRightTitle: '多步轮次压缩',
        funnelRawLbl: '原始网页完整载荷',
        funnelDistillLbl: '蒸馏送入判断模型',
        funnelFinalLbl: '最终进入主模型',
        funnelStepsLbl: '底层浏览器动作',
        funnelCallsLbl: '多步实际调用',
        funnelDecLbl: '判断模型兜底',
        funnelArrowDistill: (pct) => '本地 DOM 蒸馏，过滤 <strong class="funnel-hl-orange">' + pct + '%</strong> 无关节点',
        funnelArrowReturn: (pct) => pct ? ('零输出语义决策 + 精简结果回执，再过滤 <strong class="funnel-hl-orange">' + pct + '%</strong>') : '零输出语义决策 + 精简结果回执',
        funnelDistillLblTwoLayer: '本地 DOM 蒸馏后载荷',
        funnelFinalLblTwoLayer: '最终进入你的 Agent',
        funnelDecLblTwoLayer: '交回你的 Agent 处理',
        funnelArrowReturnTwoLayer: (pct) => pct ? ('本地规则定位 + 精简结果回执，再过滤 <strong class="funnel-hl-orange">' + pct + '%</strong>') : '本地规则定位 + 精简结果回执',
        funnelArrowBatch: (saved) => '多步批量编排，省下 <strong class="funnel-hl-orange">' + saved + ' 次</strong>主模型往返',
        funnelArrowDet: (det, pct) => '其中 ' + det + ' 次（<strong class="funnel-hl-orange">' + pct + '%</strong>）全程走零 AI 确定性直通',
        funnelHandoffZeroNote: '100% 本地直通',
        statusTwoLayer: '双层模式 · 已启用',
        emptyTwoLayerBadge: '双层模式已就绪（免密钥）',
        emptyTwoLayerTitle: '噪音过滤与轮次压缩已就绪，接入你的 AI 助手即可开始',
        emptyTwoLayerDesc: '当前已关闭第三层判断型 AI，无需配置 API Key 即可直接享受本地 DOM 噪音过滤与多步轮次压缩；遇到复杂歧义元素时会自动交回你的主 Agent 处理。',
        kpiReceipt: '单次平均精简回执',
        kpiReceiptSub: '相比原始网页大幅瘦身，持续保护主 Agent 上下文',
        receiptHealthy: '精简达标',
        receiptWarn: '略高',
        envDecisionDisabled: '已关闭（双层免密钥模式）',
        lblDecisionEnabled: '启用第三层判断型 AI（推荐）',
        subDecisionEnabled: '开启后可在复杂模糊页面自动兜底定位；关闭后仍保留本地 DOM 噪音过滤与多步轮次压缩，遇歧义元素交回你的主 Agent 处理',
        mcpKeyNoticeDisableBtn: '关闭判断型 AI',
        mcpModalTitle: '当前已启用判断型 AI，但尚未配置 API Key',
        mcpModalDesc: '建议先配置免费或自有判断模型 API Key，以便在复杂页面自动兜底；如果你暂时不想配置密钥，也可以直接关闭判断型 AI（切换为双层免密钥模式）后继续一键安装。',
        mcpModalBtnConfig: '去配置 API Key（推荐）',
        mcpModalBtnDisable: '暂不配置，关闭判断型 AI 并继续安装',
        mcpModalBtnCancel: '取消',
        toastDecisionDisabled: '已关闭第三层判断型 AI，切换为双层免密钥模式',
      },
      en: {
        tabDashboard: 'Dashboard',
        tabSettings: 'Parameters',
        tabMcp: 'MCP Setup',
        tabSystem: 'System',
        langSwitch: '中文',
        closeServer: 'Stop UI',
        statusReady: (p) => p + ' · Active',
        statusMissing: 'Key Missing',
        winToday: 'Today',
        win7d: '7D',
        win15d: '15D',
        win30d: '30D',
        winAll: 'All',
        refresh: 'Refresh',
        exportPng: 'Export Share Image',
        themeToDark: 'Dark',
        themeToLight: 'Light',
        copiedInline: 'Copied',
        exportedInline: 'Exported',
        resetStats: 'Reset Stats',
        resetStatsTitle: 'Clear Local Telemetry',
        resetStatsSub: 'Deletes all usage records in ~/.airbrowse/metrics/events.jsonl (keeps config & API keys)',
        confirmReset: 'Clear all local usage metrics?',
        confirmResetOk: 'Confirm Clear',
        confirmResetCancel: 'Cancel',
        toastResetOk: 'Local usage metrics cleared',
        emptyMissingBadge: 'Setup Required',
        emptyTitle: 'API Key Not Configured Yet',
        emptyDesc: 'Add 1 free Gemini API key in Settings to enable low-context browser automation and local savings telemetry',
        emptySetup: 'Configure API Key',
        emptyReadyBadge: 'Ready to Run',
        emptyReadyTitle: 'Environment Ready — Waiting for First Task',
        emptyReadyDesc: 'Your decision API key is active; run your first browser task via Codex / Claude Code, then refresh to see live compression and savings charts',
        emptyReadyBtn: 'Open MCP Setup Guide',
        emptyRefreshBtn: 'Refresh Data',
        kpiTokens: 'Total Saved Tokens',
        heroLive: 'Live',
        kpiTurns: 'Multi-Step Turn Reduction',
        kpiTurnsUnit: '',
        kpiTurnsSub: (steps, calls, base) => 'Multi-step: ' + calls + ' calls (vs ' + base + ' baseline) · ' + steps + ' total steps',
        kpiPayload: 'Context Payload Saved',
        kpiSavedBytes: (b) => b + ' filtered',
        kpiPayloadSub: (raw, ret, tok) => raw + ' → ' + ret + ' (~' + tok + ' est. tokens)',
        kpiDistill: 'Avg Distill Input',
        distillHealthy: 'Healthy <= 3,500',
        distillWarn: 'High > 3,500',
        kpiDistillSub: 'Safe for Google 50k TPM free tier',
        kpiCost: 'Decision Model Calls',
        kpiCostVal: (n) => String(n),
        kpiCostSub: (tok) => 'Input ' + tok + ' tokens',
        kpiCallsBarTip: (label, n) => label + ' · ' + n + ' calls',
        trendModeBytes: 'Payload & Calls',
        trendModeRate: 'Compression %',
        rateTitle: (d) => d + '-Day Avg Compression Rate',
        rateSub: (avg) => 'Average ' + avg + '% · Dashed line = 90% target',
        bytesTitle: (d) => d + '-Day Payload Filtered & Calls',
        bytesSub: (saved, tok, calls) => 'Period saved ' + saved + ' (~' + tok + ' tokens) · ' + calls + ' calls',
        days15: '15D',
        days30: '30D',
        legendRate: 'Avg Compression',
        legendBytes: 'Saved Payload',
        legendCalls: 'Calls',
        distillChartTitle: 'Recent Decision Call Token Distribution',
        distillChartSub: (n) => 'Last ' + n + ' decision calls (dashed = 3,500 free-tier guard)',
        distillChartPill: (okCount, total) => okCount + '/' + total + ' Under 3.5k',
        distillNoCalls: 'No decision API calls in this window (100% deterministic fast-path)',
        turnsCompareTitle: 'Multi-Step Turn Reduction',
        turnsCompareBase: 'Multi-Step Baseline (1 Action / Turn)',
        turnsCompareUnit: 'turns',
        statusTitle: 'Execution & Safety Guard Outcomes',
        statusCompleted: 'Completed',
        statusEarlyStop: 'Safe Early-Stop',
        statusVerifyFail: 'Verify Guard',
        statusOther: 'Other',
        splitTitle: 'Execution Split',
        splitTotal: (s) => s + ' steps total',
        splitDet: 'Deterministic Fast-Path',
        splitAi: 'Decision AI Selection',
        splitCenter: 'Fast-Path',
        splitFooter: (ms, ok) => 'Avg latency ' + ms + 'ms · Completion ' + ok + '%',
        splitBadge: 'High Determinism',
        envTitle: 'Active Environment',
        envProvider: 'Provider',
        envKey: 'API Key',
        envKeyOk: (m) => 'Configured (' + m + ')',
        envKeyNo: 'Not configured',
        envBrowser: 'Browser',
        envProxy: 'Proxy',
        envProxyDirect: 'Direct',
        envProxyOn: 'Configured',
        gotoSettings: 'Edit Settings →',
        tableTitle: 'Breakdown Ranking',
        dimTool: 'By Tool',
        dimProvider: 'By Model',
        dimDomain: 'By Domain',
        thName: 'Name',
        thCalls: 'Calls',
        thSaved: 'Saved',
        thRatio: 'Reduction',
        thTime: 'Avg Time',
        dirtyBadge: 'Unsaved Changes',
        anchorProvider: 'Provider & Key',
        anchorBrowser: 'Browser & Session',
        anchorUi: 'Interface & Privacy',
        anchorTuning: 'Advanced Tuning',
        settingsNoticeTitle: 'Quick Start Note',
        settingsNoticeDesc: 'Only 1 API key is required to start. All other parameters come with calibrated defaults.',
        settingsNoticeBtn: "Got it, don't show again",
        secProviderTitle: 'Decision Provider & API Key',
        provGoogleSub: 'Free 10,000 RPD · 0 output tokens (Recommended)',
        provSystemOneSub: 'Supports TypeSafe JEV, OpenRouter & local LM Studio',
        lblApiKey: 'API Key',
        hintKeySaved: (m) => 'Saved: ' + m + ' (leave blank to keep)',
        hintKeyEmpty: 'Not configured yet',
        confirmKey: 'Confirm',
        cancelKey: 'Cancel',
        savingKey: 'Saving...',
        keySavedInline: 'API key saved and active',
        lblModel: 'Model',
        lblBaseUrl: 'Base URL',
        privacyNote: "Note: Google AI Studio's free tier may use inputs to improve Google's products. Use a paid tier or local System One model for sensitive internal apps.",
        testConn: 'Test Connection',
        testingConn: 'Testing...',
        testOk: (ms, tok) => 'Connected · ' + ms + 'ms · ' + tok + ' tokens',
        secBrowserTitle: 'Browser & Session',
        secBrowserDesc: 'Auto-detects local Chrome/Edge with persistent login profiles by default.',
        lblChannel: 'Browser Channel',
        consoleNoticeTitle: 'Console is optional — feel free to close it anytime',
        consoleNoticeDesc: 'AirBrowse MCP runs independently in the background. Closing this window will not affect browser automation or stop local token-savings tracking—reopen it from your desktop shortcut whenever you want to view stats or change settings.',
        consoleNoticeBtn: "Got it, don't show again",
        updateBannerTitle: 'AirBrowse v{latest} is available',
        updateBannerDesc: 'You are on v{current}. Click Update to upgrade both the local Console and MCP server (restart the Console and your AI clients afterward to apply).',
        updateBtnNow: 'Update Now',
        updateBtnUpgradeTo: 'Upgrade',
        updateBtnCheck: 'Check Updates',
        updateBtnChecking: 'Checking...',
        updateBtnUpgrading: 'Upgrading...',
        updateBtnDismiss: 'Dismiss',
        updateStatusLatest: 'Up to date',
        updateStatusNew: 'v{latest} available',
        updateStatusDone: 'Upgraded to v{latest} — restart Console & AI clients',
        updateToastLatest: 'v{current} is already up to date',
        updateToastUnavailable: 'Could not reach npm registry (offline or not yet published)',
        updateToastSuccess: 'Upgrade complete — restart the Console and MCP server to use the new version',
        updateToastFail: 'Auto-upgrade failed. Run manually: {cmd}',
        lblProxy: 'HTTP Proxy (Optional)',
        clearProxy: 'Clear',
        hintProxySaved: 'Configured (leave blank to keep)',
        hintProxyEmpty: 'Direct',
        lblProfile: 'Persistent Profile Directory',
        lblCdp: 'Explicit CDP URL (Optional, leave blank for persistent profile)',
        lblHeaded: 'Show Browser Window (Headed Mode)',
        subHeaded: 'Recommended so you can observe actions and handle manual login/2FA',
        lblKeepOpen: 'Keep Browser Open After AI Client Exits',
        subKeepOpen: 'Runs Chrome/Edge independently so tabs stay open when Claude/Codex closes and reconnect instantly next time',
        secUiTitle: 'Interface & Privacy',
        lblUiLang: 'Default Language',
        lblStatsOn: 'Enable Local Telemetry',
        subStatsOn: 'Stores numeric counters only in ~/.airbrowse/metrics/events.jsonl',
        lblRecordDomain: 'Record Hostname Only',
        subRecordDomain: 'Stores hostname without page content, cookies, or query parameters',
        secTuningTitle: 'Advanced Tuning (Pre-calibrated)',
        secTuningBadge: 'Pro',
        resetTuning: 'Reset Tuning Defaults',
        tuneLabels: {
          maxDistillTokens: 'Max Distill Tokens',
          maxCandidates: 'Max Candidate Elements',
          minConfidence: 'Min Confidence Threshold',
          minMargin: 'Min Top-2 Margin',
          defaultMaxSteps: 'Default Max Chain Steps',
          decisionTimeoutMs: 'Decision API Timeout (ms)',
          actionTimeoutMs: 'Browser Action Timeout (ms)',
        },
        tuneDescs: {
          maxDistillTokens: 'Caps page context sent to the decision model; raise if complex pages miss elements, lower if hitting 429 limits.',
          maxCandidates: 'Limits interactive controls evaluated per call; raise for dense dashboards, lower to save decision tokens.',
          minConfidence: 'Minimum confidence required to act; raise to prevent risky clicks, lower if it stops too often.',
          minMargin: 'Required probability gap between top 2 choices; raise on pages with duplicate buttons, lower if overly cautious.',
          defaultMaxSteps: 'Max steps allowed per browser_run_steps call; raise for long forms, lower for tighter step control.',
          decisionTimeoutMs: 'Max wait for decision API response; raise on slower proxies, lower to fail fast back to main LLM.',
          actionTimeoutMs: 'Max wait for elements to appear, become clickable, or pass checks; raise for slower web apps.',
        },
        providerKeyLinksHtml: '<div>Get API Key: <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio (Free, no card required)</a> · 10,000 RPD / 50,000 TPM / 0 output tokens</div><div>Alternative / Offline: <a href="https://console.typesafe.ai" target="_blank" rel="noopener noreferrer">TypeSafe Console (System One / JEV)</a> · ~$0.042/M input tokens, or run offline via OpenRouter / LM Studio</div>',
        mcpOneclickTitle: 'One-Click Local Agent Setup',
        mcpOneclickDesc: 'Automatically registers AirBrowse in your local AI client (saves a .airbrowse.bak backup first) and optionally appends global guidance rules',
        lblIncludeRules: 'Also append global guidance rules (CLAUDE.md / AGENTS.md)',
        subIncludeRules: 'Safely upserts a marked block without overwriting existing rules: ~/.claude/CLAUDE.md for Claude Code and ~/.codex/AGENTS.md for Codex',
        agentStatusInstalled: 'MCP Active',
        agentStatusNotInstalled: 'Not Configured',
        agentStatusRulesOn: 'Rules Active',
        agentBtnInstall: 'One-Click Install',
        agentBtnUpdate: 'Update Config',
        agentBtnInstalling: 'Installing...',
        mcpKeyNoticeTitle: 'Configure a Decision Model API Key First',
        mcpKeyNoticeDesc: 'AirBrowse requires a decision-model API key for page distillation and element targeting. Add 1 free Gemini API key in Settings before using MCP (you can also add it right after connecting).',
        mcpKeyNoticeBtn: 'Go to Settings',
        agentInstallDone: (name, cfg, rules) => name + ' configured: ' + cfg + (rules ? (' · Rules written to ' + rules) : ''),
        agentModalTitle: (name) => name + ' Configured',
        agentModalRestart: (name) => 'Restart ' + name + ' to activate AirBrowse MCP',
        agentModalConfigLbl: 'MCP Config: ',
        agentModalRulesLbl: 'Global Rules: ',
        agentModalBtn: 'Got it, ready to restart',
        mcpTitle: 'Manual Setup Snippets',
        mcpDesc: 'AirBrowse reads keys and browser preferences directly from ~/.airbrowse/config.json — no plaintext API key needed in client configs',
        mcpPresetClaude: 'Claude Code',
        mcpPresetCodex: 'Codex',
        mcpPresetJson: 'Generic JSON (Cursor / Windsurf)',
        mcpHintClaudeCode: 'Run this command in your terminal to register AirBrowse globally in Claude Code',
        mcpHintCodex: 'Register via Codex CLI or append the TOML block to ~/.codex/config.toml',
        mcpHintJson: 'Add this block to your IDE or MCP client mcpServers config',
        mcpRulesTitle: 'Global / Project Guidance Rules (Manual)',
        mcpRulesDesc: 'If you install manually, build from source, or use Cursor / Windsurf, paste these lines into ~/.claude/CLAUDE.md, ~/.codex/AGENTS.md, or your project CLAUDE.md / AGENTS.md',
        copyRules: 'Copy Rules',
        mcpToolsTitle: '5 Compact MCP Tools Exposed',
        mcpToolsDesc: 'Your main LLM only needs these 5 tools for navigation, reading, single-step, chained automation, and session management',
        mcpCliTitle: 'Common Local CLI Commands',
        copyMcp: 'Copy Snippet',
        discard: 'Discard',
        saveConfig: 'Save Config',
        toastSaved: 'Configuration saved and active',
        toastCopied: 'Copied MCP snippet (no plaintext key included)',
        toastExternalChange: 'External config update detected',
        toastSyncBtn: 'Sync Now',
        toastExportedPng: 'Downloaded shareable PNG savings card',
        toastShutdown: 'Console Panel Closed',
        shutdownTitle: 'Console Panel Closed',
        shutdownSub: 'Local Console Stopped',
        shutdownBody: 'Only this web console has stopped; your AirBrowse MCP in Codex or Claude Code keeps running normally, and you may close this tab now',
        shutdownCmdHint: 'Reopen anytime from terminal',
        statusOffline: 'Offline',
        syncStatsTitle: 'Multi-Device Export & Merge',
        syncStatsSub: 'Export local JSONL or merge telemetry from another device via append (dedup) or replace',
        btnExportStats: 'Export JSONL',
        btnImportStats: 'Import / Merge',
        exportedStatsInline: 'Exported',
        importModeAppend: 'Append (Auto-Dedup)',
        importModeReplace: 'Replace All',
        importReplaceWarn: 'Replaces current local metrics with this file; existing data is backed up to events.jsonl.bak',
        importConfirm: 'Confirm Import',
        importCancel: 'Cancel',
        importResultAppend: (add, dup, total) => 'Merged: +' + add + ' new · ' + dup + ' duplicates skipped (' + total + ' total)',
        importResultReplace: (count, dup) => 'Replaced with ' + count + ' events (' + dup + ' duplicates skipped, backup saved)',
        desktopShortcutTitle: 'Desktop App Shortcut',
        desktopShortcutSub: 'Create a double-click desktop icon to launch the console in a standalone app window',
        btnInstallDesktop: 'Create Desktop Icon',
        desktopInstalled: (label) => 'Created on Desktop: ' + label,
        funnelTitle: 'Cost Compression Funnels',
        funnelSub: 'Layer-by-layer context noise filtering and interaction turn reduction',
        funnelBadgeNoise: (pct) => pct + '% noise blocked',
        funnelBadgeTurns: (pct) => 'Multi-step -' + pct + '% turns',
        funnelLeftTitle: 'Context Noise Filtering',
        funnelRightTitle: 'Multi-Step Turn Reduction',
        funnelRawLbl: 'Raw Page Payload',
        funnelDistillLbl: 'Distilled to Decision AI',
        funnelFinalLbl: 'Returned to Main LLM',
        funnelStepsLbl: 'Browser Actions Executed',
        funnelCallsLbl: 'Multi-Step Tool Calls',
        funnelDecLbl: 'Decision AI Fallback',
        funnelArrowDistill: (pct) => 'Local DOM distiller strips <strong class="funnel-hl-orange">' + pct + '%</strong> noise',
        funnelArrowReturn: (pct) => pct ? ('Zero-output selection + compact receipt, cuts <strong class="funnel-hl-orange">' + pct + '%</strong>') : 'Zero-output selection + compact receipt',
        funnelDistillLblTwoLayer: 'Local DOM Distilled Payload',
        funnelFinalLblTwoLayer: 'Returned to Your Agent',
        funnelDecLblTwoLayer: 'Handed Off to Your Agent',
        funnelArrowReturnTwoLayer: (pct) => pct ? ('Local fast-path + compact receipt, cuts <strong class="funnel-hl-orange">' + pct + '%</strong>') : 'Local fast-path + compact receipt',
        funnelArrowBatch: (saved) => 'Multi-step batching saves <strong class="funnel-hl-orange">' + saved + '</strong> LLM calls',
        funnelArrowDet: (det, pct) => det + ' calls (<strong class="funnel-hl-orange">' + pct + '%</strong>) run via 0-AI fast-path',
        funnelHandoffZeroNote: '100% local fast-path',
        statusTwoLayer: '2-Layer Mode · Active',
        emptyTwoLayerBadge: '2-Layer Mode Ready (Zero-Key)',
        emptyTwoLayerTitle: 'Noise Filtering & Turn Compression Ready — Connect Your Agent',
        emptyTwoLayerDesc: 'Layer-3 Decision AI is currently disabled. No API key is needed to enjoy local DOM noise filtering and multi-step turn compression; ambiguous elements will hand off cleanly to your main agent.',
        kpiReceipt: 'Avg Compact Receipt',
        kpiReceiptSub: 'Compact receipts keep your main agent context lean',
        receiptHealthy: 'Compact',
        receiptWarn: 'High',
        envDecisionDisabled: 'Disabled (2-Layer Zero-Key Mode)',
        lblDecisionEnabled: 'Enable Layer-3 Decision AI (Recommended)',
        subDecisionEnabled: 'Auto-resolves ambiguous pages when on. When off, local DOM filtering and multi-step turn compression remain active and ambiguous steps hand off to your main agent.',
        mcpKeyNoticeDisableBtn: 'Disable Decision AI',
        mcpModalTitle: 'Decision AI Is Enabled, but No API Key Is Configured',
        mcpModalDesc: 'We recommend adding an API key for automatic fallback on complex pages. If you prefer not to configure one right now, you can disable Decision AI (2-layer zero-key mode) and continue installing.',
        mcpModalBtnConfig: 'Configure API Key (Recommended)',
        mcpModalBtnDisable: 'Skip — Disable Decision AI & Install',
        mcpModalBtnCancel: 'Cancel',
        toastDecisionDisabled: 'Disabled Layer-3 Decision AI (switched to 2-layer zero-key mode)',
      },
    };

    function t() { return DICT[lang] || DICT.en; }
    function fmtBytes(bytes) {
      if (bytes >= 1048576) return (bytes / 1048576).toFixed(2) + ' MB';
      if (bytes >= 1024) return (bytes / 1024).toFixed(1) + ' KB';
      return bytes + ' B';
    }
    function fmtK(n) {
      if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
      if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
      return String(n);
    }
    function esc(s) {
      return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    async function api(url, opts = {}) {
      const headers = Object.assign(
        { 'X-AirBrowse-Token': TOKEN, 'Content-Type': 'application/json' },
        opts.headers || {}
      );
      let res;
      try {
        res = await fetch(url, Object.assign({}, opts, { headers }));
      } catch (_) {
        throw new Error(
          lang === 'zh-CN'
            ? '无法连接本地控制台服务（窗口可能已过期），请重新打开 AirBrowse 控制台'
            : 'Lost connection to local console server. Please reopen AirBrowse Console.'
        );
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error(data.error || ('HTTP ' + res.status));
        err.status = res.status;
        err.data = data;
        throw err;
      }
      return data;
    }

    function showToast(message, tone = 'info', actionLabel, onAction) {
      const stack = document.getElementById('toast-stack');
      const el = document.createElement('div');
      el.className = 'toast ' + tone;
      const span = document.createElement('span');
      span.textContent = message;
      el.appendChild(span);
      if (actionLabel && onAction) {
        const btn = document.createElement('button');
        btn.className = 'toast-action';
        btn.textContent = actionLabel;
        btn.onclick = () => { onAction(); el.remove(); };
        el.appendChild(btn);
      }
      stack.appendChild(el);
      setTimeout(() => { if (el.parentNode) el.remove(); }, actionLabel ? 9000 : 3500);
    }

    function applyStaticLabels() {
      const L = t();
      document.documentElement.lang = lang;
      document.getElementById('tab-dashboard').textContent = L.tabDashboard;
      document.getElementById('tab-settings').textContent = L.tabSettings;
      document.getElementById('tab-mcp').textContent = L.tabMcp;
      document.getElementById('tab-system').textContent = L.tabSystem;
      updateThemeButton();
      document.getElementById('btn-lang').textContent = L.langSwitch;
      document.getElementById('shutdown-title').textContent = L.shutdownTitle;
      document.getElementById('shutdown-sub').textContent = L.shutdownSub;
      document.getElementById('shutdown-body').textContent = L.shutdownBody;
      document.getElementById('shutdown-cmd-hint').textContent = L.shutdownCmdHint;
      if (isServerStopped) {
        document.getElementById('header-status-text').textContent = L.statusOffline;
      }
      const winLabels = { today: L.winToday, '7d': L.win7d, '15d': L.win15d, '30d': L.win30d, all: L.winAll };
      document.querySelectorAll('#window-control .seg-btn').forEach((b) => { b.textContent = winLabels[b.dataset.window]; });
      document.getElementById('btn-refresh').textContent = L.refresh;
      document.getElementById('btn-export-png').textContent = L.exportPng;
      document.getElementById('lbl-desktop-shortcut-title').textContent = L.desktopShortcutTitle;
      document.getElementById('sub-desktop-shortcut').textContent = L.desktopShortcutSub;
      document.getElementById('btn-install-desktop').textContent = L.btnInstallDesktop;
      document.getElementById('lbl-console-notice-title').textContent = L.consoleNoticeTitle;
      document.getElementById('lbl-console-notice-desc').textContent = L.consoleNoticeDesc;
      document.getElementById('btn-dismiss-console-notice').textContent = L.consoleNoticeBtn;
      if (typeof renderUpdateUi === 'function') renderUpdateUi();
      document.getElementById('lbl-sync-stats-title').textContent = L.syncStatsTitle;
      document.getElementById('sub-sync-stats').textContent = L.syncStatsSub;
      document.getElementById('btn-export-stats').textContent = L.btnExportStats;
      document.getElementById('btn-import-stats').textContent = L.btnImportStats;
      document.getElementById('btn-import-mode-append').textContent = L.importModeAppend;
      document.getElementById('btn-import-mode-replace').textContent = L.importModeReplace;
      document.getElementById('import-replace-warn').textContent = L.importReplaceWarn;
      document.getElementById('btn-import-confirm').textContent = L.importConfirm;
      document.getElementById('btn-import-cancel').textContent = L.importCancel;
      document.getElementById('btn-reset-stats').textContent = L.resetStats;
      document.getElementById('lbl-reset-confirm').textContent = L.confirmReset;
      document.getElementById('btn-reset-stats-confirm').textContent = L.confirmResetOk;
      document.getElementById('btn-reset-stats-cancel').textContent = L.confirmResetCancel;
      document.getElementById('lbl-reset-stats-title').textContent = L.resetStatsTitle;
      document.getElementById('sub-reset-stats').textContent = L.resetStatsSub;
      document.getElementById('empty-title').textContent = L.emptyTitle;
      document.getElementById('empty-desc').textContent = L.emptyDesc;
      document.getElementById('btn-empty-setup').textContent = L.emptySetup;
      document.getElementById('lbl-kpi-tokens').textContent = L.kpiTokens;
      document.getElementById('lbl-hero-live').textContent = L.heroLive;
      document.getElementById('lbl-kpi-turns').textContent = L.kpiTurns;
      document.getElementById('lbl-kpi-payload').textContent = L.kpiPayload;
      const lblPayloadTop = document.getElementById('lbl-kpi-payload-top');
      if (lblPayloadTop) lblPayloadTop.textContent = L.kpiPayload;
      document.getElementById('lbl-kpi-distill').textContent = L.kpiDistill;
      document.getElementById('sub-kpi-distill').textContent = L.kpiDistillSub;
      document.getElementById('lbl-kpi-cost').textContent = L.kpiCost;
      document.querySelector('[data-mode="bytes"]').textContent = L.trendModeBytes;
      document.querySelector('[data-mode="rate"]').textContent = L.trendModeRate;
      document.querySelectorAll('[data-days="15"]').forEach((b) => { b.textContent = L.days15; });
      document.querySelectorAll('[data-days="30"]').forEach((b) => { b.textContent = L.days30; });
      document.getElementById('turns-compare-title').textContent = L.turnsCompareTitle;
      document.getElementById('lbl-compare-base').textContent = L.turnsCompareBase;
      document.getElementById('lbl-status-title').textContent = L.statusTitle;
      document.getElementById('lbl-split-title').textContent = L.splitTitle;
      document.getElementById('lbl-split-det').textContent = L.splitDet;
      document.getElementById('lbl-split-ai').textContent = L.splitAi;
      document.getElementById('lbl-split-badge').textContent = L.splitBadge;
      document.getElementById('lbl-env-title').textContent = L.envTitle;
      document.getElementById('btn-goto-settings').textContent = L.gotoSettings;
      document.getElementById('lbl-table-title').textContent = L.tableTitle;
      document.querySelector('[data-dim="byTool"]').textContent = L.dimTool;
      document.querySelector('[data-dim="byProvider"]').textContent = L.dimProvider;
      document.querySelector('[data-dim="byDomain"]').textContent = L.dimDomain;
      document.getElementById('th-name').textContent = L.thName;
      document.getElementById('th-calls').textContent = L.thCalls;
      document.getElementById('th-saved').textContent = L.thSaved;
      document.getElementById('th-ratio').textContent = L.thRatio;
      document.getElementById('th-time').textContent = L.thTime;

      document.getElementById('anchor-provider').textContent = L.anchorProvider;
      document.getElementById('anchor-browser').textContent = L.anchorBrowser;
      document.getElementById('anchor-tuning').textContent = L.anchorTuning;

      document.getElementById('cfg-dirty-badge').textContent = L.dirtyBadge;
      document.getElementById('lbl-settings-notice-title').textContent = L.settingsNoticeTitle;
      document.getElementById('lbl-settings-notice-desc').textContent = L.settingsNoticeDesc;
      document.getElementById('btn-dismiss-settings-notice').textContent = L.settingsNoticeBtn;
      document.getElementById('lbl-mcp-key-notice-title').textContent = L.mcpKeyNoticeTitle;
      document.getElementById('lbl-mcp-key-notice-desc').textContent = L.mcpKeyNoticeDesc;
      document.getElementById('btn-mcp-goto-key').textContent = L.mcpKeyNoticeBtn;
      const btnMcpDisable = document.getElementById('btn-mcp-disable-decision');
      if (btnMcpDisable) btnMcpDisable.textContent = L.mcpKeyNoticeDisableBtn;
      document.getElementById('sec-provider-title').textContent = L.secProviderTitle;
      const lblDecEn = document.getElementById('lbl-decision-enabled');
      if (lblDecEn) lblDecEn.textContent = L.lblDecisionEnabled;
      const subDecEn = document.getElementById('sub-decision-enabled');
      if (subDecEn) subDecEn.textContent = L.subDecisionEnabled;
      document.getElementById('prov-google-sub').textContent = L.provGoogleSub;
      document.getElementById('prov-system-one-sub').textContent = L.provSystemOneSub;
      document.getElementById('lbl-api-key').textContent = L.lblApiKey;
      document.getElementById('btn-confirm-key').textContent = L.confirmKey;
      document.getElementById('btn-cancel-key').textContent = L.cancelKey;
      document.getElementById('lbl-model').textContent = L.lblModel;
      document.getElementById('lbl-base-url').textContent = L.lblBaseUrl;
      document.getElementById('txt-privacy-note').textContent = L.privacyNote;
      document.getElementById('provider-key-links').innerHTML = L.providerKeyLinksHtml;
      document.getElementById('btn-test-conn').textContent = L.testConn;
      document.getElementById('sec-browser-title').textContent = L.secBrowserTitle;
      document.getElementById('sec-browser-desc').textContent = L.secBrowserDesc;
      document.getElementById('lbl-browser-channel').textContent = L.lblChannel;
      document.getElementById('lbl-proxy').textContent = L.lblProxy;
      document.getElementById('btn-clear-proxy').textContent = L.clearProxy;
      if (serverConfig) {
        const hasProxy = Boolean(serverConfig.network && serverConfig.network.proxyConfigured);
        document.getElementById('hint-proxy').textContent = hasProxy ? L.hintProxySaved : L.hintProxyEmpty;
      }
      document.getElementById('lbl-profile-dir').textContent = L.lblProfile;
      document.getElementById('lbl-cdp-url').textContent = L.lblCdp;
      document.getElementById('lbl-headed').textContent = L.lblHeaded;
      document.getElementById('sub-headed').textContent = L.subHeaded;
      document.getElementById('lbl-keep-open').textContent = L.lblKeepOpen;
      document.getElementById('sub-keep-open').textContent = L.subKeepOpen;
      document.getElementById('sec-ui-title').textContent = L.secUiTitle;
      document.getElementById('lbl-stats-enabled').textContent = L.lblStatsOn;
      document.getElementById('sub-stats-enabled').textContent = L.subStatsOn;
      document.getElementById('lbl-record-domain').textContent = L.lblRecordDomain;
      document.getElementById('sub-record-domain').textContent = L.subRecordDomain;
      document.getElementById('sec-tuning-title').textContent = L.secTuningTitle;
      document.getElementById('sec-tuning-badge').textContent = L.secTuningBadge;
      document.getElementById('btn-reset-tuning').textContent = L.resetTuning;
      Object.keys(L.tuneLabels).forEach((k) => {
        document.getElementById('lbl-tune-' + k).textContent = L.tuneLabels[k];
        document.getElementById('desc-tune-' + k).textContent = L.tuneDescs[k];
      });
      document.getElementById('mcp-oneclick-title').textContent = L.mcpOneclickTitle;
      document.getElementById('mcp-oneclick-desc').textContent = L.mcpOneclickDesc;
      document.getElementById('lbl-include-rules').textContent = L.lblIncludeRules;
      document.getElementById('sub-include-rules').textContent = L.subIncludeRules;
      document.getElementById('mcp-title').textContent = L.mcpTitle;
      document.getElementById('mcp-desc').textContent = L.mcpDesc;
      document.getElementById('mcp-preset-claude').textContent = L.mcpPresetClaude;
      document.getElementById('mcp-preset-codex').textContent = L.mcpPresetCodex;
      document.getElementById('mcp-preset-json').textContent = L.mcpPresetJson;
      document.getElementById('mcp-rules-title').textContent = L.mcpRulesTitle;
      document.getElementById('mcp-rules-desc').textContent = L.mcpRulesDesc;
      document.getElementById('btn-copy-rules').textContent = L.copyRules;
      document.getElementById('mcp-tools-title').textContent = L.mcpToolsTitle;
      document.getElementById('mcp-tools-desc').textContent = L.mcpToolsDesc;
      document.getElementById('mcp-cli-title').textContent = L.mcpCliTitle;
      document.getElementById('btn-copy-mcp').textContent = L.copyMcp;
      document.getElementById('btn-discard').textContent = L.discard;
      document.getElementById('btn-save-config').textContent = L.saveConfig;
    }

    function getChartPalette() {
      const isDark = theme === 'dark';
      return {
        grid: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(27,35,51,0.07)',
        tick: isDark ? '#7f7c73' : '#7d8ba3',
        tickActive: isDark ? '#f1ede4' : '#16202f',
        ringTrack: isDark ? 'rgba(255,255,255,0.10)' : 'rgba(27,35,51,0.09)',
        ringStroke: isDark ? '#46d6a0' : '#10b981',
        ringText: isDark ? '#f1ede4' : '#16202f',
        ringSub: isDark ? '#b6b2a7' : '#4e5b73',
        emptyBar: isDark ? 'rgba(255,255,255,0.10)' : 'rgba(27,35,51,0.09)',
        callBar: isDark ? '#818cf8' : '#6366f1',
        lineGreen: isDark ? '#46d6a0' : '#059669',
        dotFill: isDark ? '#16181d' : '#ffffff',
        guard: isDark ? '#e4c78f' : '#059669',
      };
    }

    function updateThemeButton() {
      const btn = document.getElementById('btn-theme');
      if (!btn) return;
      const L = t();
      const isDark = theme === 'dark';
      const icon = isDark
        ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
        : '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
      btn.innerHTML = icon + '<span>' + (isDark ? L.themeToLight : L.themeToDark) + '</span>';
    }

    function setInlineSaveStatus(text, tone, actionLabel, onAction) {
      const el = document.getElementById('cfg-save-status');
      if (!el) return;
      el.className = 'inline-status ' + (tone || 'ok');
      el.innerHTML = '';
      const span = document.createElement('span');
      span.textContent = text;
      el.appendChild(span);
      if (actionLabel && onAction) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'toast-action';
        btn.textContent = actionLabel;
        btn.onclick = () => { onAction(); el.classList.add('hidden'); };
        el.appendChild(btn);
      }
      el.classList.remove('hidden');
      if (!actionLabel) {
        setTimeout(() => el.classList.add('hidden'), 3200);
      }
    }

    function renderRingSvg(pct, size, strokeWidth, centerText, subText) {
      const P = getChartPalette();
      const r = (size - strokeWidth) / 2;
      const c = 2 * Math.PI * r;
      const clamped = Math.max(0, Math.min(100, pct));
      const dash = (clamped / 100) * c;
      const mainFontSize = subText ? '16' : (size >= 80 ? '20' : '11.5');
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">' +
        '<circle cx="' + (size/2) + '" cy="' + (size/2) + '" r="' + r + '" fill="none" stroke="' + P.ringTrack + '" stroke-width="' + strokeWidth + '"/>' +
        '<circle cx="' + (size/2) + '" cy="' + (size/2) + '" r="' + r + '" fill="none" stroke="' + P.ringStroke + '" stroke-width="' + strokeWidth + '" stroke-linecap="round" stroke-dasharray="' + dash.toFixed(2) + ' ' + c.toFixed(2) + '" transform="rotate(-90 ' + (size/2) + ' ' + (size/2) + ')"/>' +
        '<text x="50%" y="' + (subText ? '47%' : '55%') + '" text-anchor="middle" font-size="' + mainFontSize + '" font-weight="700" fill="' + P.ringText + '" font-family="ui-monospace,monospace">' + centerText + '</text>' +
        (subText ? '<text x="50%" y="64%" text-anchor="middle" font-size="10" fill="' + P.ringSub + '">' + subText + '</text>' : '') +
        '</svg>';
    }

    function attachChartHover(host, tooltip, count, renderTipHtml) {
      host.querySelectorAll('.hover-col').forEach((rect) => {
        rect.addEventListener('mouseenter', (ev) => {
          const idx = Number(rect.dataset.idx);
          const html = renderTipHtml(idx);
          if (!html) return;
          tooltip.innerHTML = html;
          tooltip.style.opacity = '1';
          const box = host.getBoundingClientRect();
          const left = Math.min(box.width - 175, Math.max(8, ev.clientX - box.left + 12));
          tooltip.style.left = left + 'px';
          tooltip.style.top = '10px';
        });
        rect.addEventListener('mouseleave', () => { tooltip.style.opacity = '0'; });
      });
    }

    function fmtHeroTokens(n) {
      const val = Math.max(0, Math.round(Number(n) || 0));
      if (val < 100000) return val.toLocaleString('en-US');
      return (val / 1000).toFixed(2) + 'K';
    }

    function fitHeroTokenSize() {
      const stage = document.getElementById('hero-token-stage');
      const numEl = document.getElementById('val-saved-tokens-hero');
      if (!stage || !numEl) return;
      const maxW = stage.clientWidth;
      if (maxW <= 0) return;
      let size = 48;
      numEl.style.fontSize = size + 'px';
      while (numEl.scrollWidth > maxW && size > 20) {
        size -= 1;
        numEl.style.fontSize = size + 'px';
      }
    }

    let heroAnimRaf = null;
    let heroDisplayNumeric = null;
    let heroPulseTimer = null;

    function applyHeroOdometerText(el, nextText, isStreaming) {
      const prevText = lastHeroTokenText;
      if (prevText === nextText && el.children.length > 0) {
        fitHeroTokenSize();
        return;
      }
      lastHeroTokenText = nextText;
      const sameStructure = prevText.length === nextText.length && prevText.split('').every((ch, i) => {
        const a = ch >= '0' && ch <= '9';
        const b = nextText[i] >= '0' && nextText[i] <= '9';
        return a === b && (a || ch === nextText[i]);
      });

      if (sameStructure && el.children.length === nextText.length) {
        for (let i = 0; i < nextText.length; i++) {
          const ch = nextText[i];
          if (ch >= '0' && ch <= '9') {
            const reel = el.children[i].querySelector('.odo-reel');
            if (reel) {
              reel.style.transitionDelay = isStreaming ? '0ms' : ((i * 35) + 'ms');
              reel.style.transform = 'translateY(-' + (Number(ch) * 10) + '%)';
            }
          }
        }
      } else {
        const digitsHtml = '<span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span>';
        el.innerHTML = nextText.split('').map((ch) => {
          if (ch >= '0' && ch <= '9') {
            const initY = isStreaming ? (Number(ch) * 10) : 0;
            return '<span class="odo-digit"><span class="odo-reel" style="transform:translateY(-' + initY + '%)">' + digitsHtml + '</span></span>';
          }
          const cls = ch === 'K' ? 'odo-static odo-unit-k' : 'odo-static';
          return '<span class="' + cls + '">' + ch + '</span>';
        }).join('');
        if (!isStreaming) {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              for (let i = 0; i < nextText.length; i++) {
                const ch = nextText[i];
                if (ch >= '0' && ch <= '9' && el.children[i]) {
                  const reel = el.children[i].querySelector('.odo-reel');
                  if (reel) {
                    reel.style.transitionDelay = (i * 35) + 'ms';
                    reel.style.transform = 'translateY(-' + (Number(ch) * 10) + '%)';
                  }
                }
              }
            });
          });
        }
      }
      fitHeroTokenSize();
    }

    function renderHeroTokensOdometer(rawTokens, pulseOnChange) {
      const el = document.getElementById('val-saved-tokens-hero');
      const card = document.getElementById('hero-token-card');
      if (!el) return;
      const target = Math.max(0, Math.round(Number(rawTokens) || 0));
      const prevNumeric = lastHeroTokenValue;
      lastHeroTokenValue = target;

      const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const shouldStreamRoll = Boolean(pulseOnChange && !reducedMotion && prevNumeric !== null && target > prevNumeric);

      if (heroAnimRaf) {
        cancelAnimationFrame(heroAnimRaf);
        heroAnimRaf = null;
      }

      if (shouldStreamRoll) {
        const startVal = heroDisplayNumeric !== null ? heroDisplayNumeric : prevNumeric;
        const delta = target - startVal;
        if (delta > 0) {
          const durationMs = 3400;
          const startTime = performance.now();
          el.classList.add('is-rolling');
          if (card) {
            card.classList.remove('pulse-update');
            void card.offsetWidth;
            card.classList.add('pulse-update');
            if (heroPulseTimer) clearTimeout(heroPulseTimer);
            heroPulseTimer = setTimeout(() => card.classList.remove('pulse-update'), 3500);
          }
          const tick = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(1, elapsed / durationMs);
            const eased = 1 - Math.pow(1 - progress, 1.8);
            const currentVal = progress >= 1 ? target : Math.round(startVal + delta * eased);
            heroDisplayNumeric = currentVal;
            applyHeroOdometerText(el, fmtHeroTokens(currentVal), true);
            if (progress < 1) {
              heroAnimRaf = requestAnimationFrame(tick);
            } else {
              heroAnimRaf = null;
              el.classList.remove('is-rolling');
            }
          };
          heroAnimRaf = requestAnimationFrame(tick);
          return;
        }
      }

      el.classList.remove('is-rolling');
      heroDisplayNumeric = target;
      applyHeroOdometerText(el, fmtHeroTokens(target), false);
    }

    const kpiAnimMap = {};
    function animateKpiValue(key, targetRaw, durationMs, renderFn, allowAnimate = true) {
      const target = Number(targetRaw) || 0;
      const state = kpiAnimMap[key];
      const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!state) {
        kpiAnimMap[key] = { target, display: target, raf: null };
        renderFn(target);
        return;
      }
      if (state.target === target) {
        if (!state.raf) renderFn(target);
        return;
      }
      if (state.raf) {
        cancelAnimationFrame(state.raf);
        state.raf = null;
      }
      const startVal = state.display;
      state.target = target;
      const delta = target - startVal;
      if (!allowAnimate || reducedMotion || Math.abs(delta) < 1e-6) {
        state.display = target;
        renderFn(target);
        return;
      }
      const startTime = performance.now();
      const dur = durationMs || 2600;
      const tick = (now) => {
        const progress = Math.min(1, (now - startTime) / dur);
        const eased = 1 - Math.pow(1 - progress, 1.8);
        const cur = progress >= 1 ? target : (startVal + delta * eased);
        state.display = cur;
        renderFn(cur);
        if (progress < 1) {
          state.raf = requestAnimationFrame(tick);
        } else {
          state.raf = null;
          state.display = target;
          renderFn(target);
        }
      };
      state.raf = requestAnimationFrame(tick);
    }

    function renderTrendChart() {
      const L = t();
      const P = getChartPalette();
      const series = (latestSeries || []).slice(-trendDays);
      const host = document.getElementById('trend-svg-host');
      const tooltip = document.getElementById('trend-tooltip');
      const legendEl = document.getElementById('trend-legend');
      const W = 840, H = 205, padL = 56, padR = 38, padT = 16, padB = 26;
      const plotW = W - padL - padR, plotH = H - padT - padB;
      const n = Math.max(series.length, 1);
      const stepX = plotW / n;
      const barW = Math.max(10, Math.min(24, stepX * 0.48));

      if (trendMode === 'rate') {
        const activeDays = series.filter((p) => p.reductionPct !== null);
        const avgPct = activeDays.length > 0
          ? (activeDays.reduce((s, p) => s + p.reductionPct, 0) / activeDays.length).toFixed(1)
          : '0.0';
        document.getElementById('trend-chart-title').textContent = L.rateTitle(trendDays);
        document.getElementById('trend-chart-sub').textContent = L.rateSub(avgPct);
        legendEl.innerHTML =
          '<span class="legend-item"><span class="legend-dot" style="background:' + P.lineGreen + ';"></span>' + L.legendRate + '</span>' +
          '<span class="legend-item"><span class="legend-dash" style="border-color:' + P.guard + ';"></span>90%</span>';

        const yFor = (v) => padT + plotH - (Math.max(0, Math.min(100, v)) / 100) * plotH;
        let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block;">';
        svg += '<defs><linearGradient id="rateArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + P.ringStroke + '" stop-opacity="0.24"/><stop offset="100%" stop-color="' + P.ringStroke + '" stop-opacity="0.01"/></linearGradient></defs>';
        [0, 50, 75, 100].forEach((tv) => {
          const y = yFor(tv);
          svg += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="' + P.grid + '" stroke-width="1"/>';
          svg += '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10.5" fill="' + P.tick + '" font-family="ui-monospace,monospace">' + tv + '%</text>';
        });
        const y90 = yFor(90);
        svg += '<line x1="' + padL + '" y1="' + y90 + '" x2="' + (W - padR) + '" y2="' + y90 + '" stroke="' + P.guard + '" stroke-width="1.2" stroke-dasharray="5 4" opacity="0.8"/>';
        svg += '<text x="' + (W - padR + 6) + '" y="' + (y90 + 4) + '" font-size="10.5" font-weight="600" fill="' + P.guard + '" font-family="ui-monospace,monospace">90%</text>';

        const pts = [];
        series.forEach((p, idx) => {
          const cx = padL + stepX * idx + stepX / 2;
          if (p.reductionPct !== null) {
            const y = yFor(p.reductionPct);
            pts.push({ x: cx, y });
            const isLast = idx === n - 1;
            svg += '<rect x="' + (cx - barW / 2) + '" y="' + y + '" width="' + barW + '" height="' + (padT + plotH - y) + '" rx="3" fill="' + (isLast ? P.lineGreen : P.ringStroke) + '" opacity="' + (isLast ? '0.45' : '0.28') + '"/>';
          } else {
            svg += '<rect x="' + (cx - barW / 2) + '" y="' + (padT + plotH - 4) + '" width="' + barW + '" height="4" rx="2" fill="' + P.emptyBar + '"/>';
          }
          const showLabel = n <= 15 ? (idx % 2 === 0 || idx === n - 1) : (idx % 5 === 0 || idx === n - 1);
          if (showLabel) {
            svg += '<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10.5" fill="' + (idx === n - 1 ? P.tickActive : P.tick) + '" font-family="ui-monospace,monospace">' + p.label + '</text>';
          }
        });
        if (pts.length > 1) {
          const d = pts.map((pt, i) => (i === 0 ? 'M' : 'L') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1)).join(' ');
          const area = d + ' L' + pts[pts.length - 1].x.toFixed(1) + ' ' + (padT + plotH) + ' L' + pts[0].x.toFixed(1) + ' ' + (padT + plotH) + ' Z';
          svg += '<path d="' + area + '" fill="url(#rateArea)"/>';
          svg += '<path d="' + d + '" fill="none" stroke="' + P.lineGreen + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
        }
        pts.forEach((pt) => {
          svg += '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="3.8" fill="' + P.dotFill + '" stroke="' + P.lineGreen + '" stroke-width="2"/>';
        });
        series.forEach((_, idx) => {
          svg += '<rect class="hover-col" data-idx="' + idx + '" x="' + (padL + stepX * idx) + '" y="' + padT + '" width="' + stepX + '" height="' + plotH + '" fill="transparent" style="cursor:pointer"/>';
        });
        svg += '</svg>';
        host.innerHTML = svg;

        attachChartHover(host, tooltip, series.length, (idx) => {
          const p = series[idx];
          if (!p) return '';
          return '<div style="font-weight:600;margin-bottom:2px;">' + p.date + '</div>' +
            '<div>' + L.legendRate + ': <b>' + (p.reductionPct === null ? '-' : p.reductionPct + '%') + '</b></div>' +
            '<div>' + L.legendCalls + ': <b>' + p.calls + '</b></div>';
        });
        return;
      }

      const totalSaved = series.reduce((s, p) => s + p.savedBytes, 0);
      const totalCalls = series.reduce((s, p) => s + p.calls, 0);
      document.getElementById('trend-chart-title').textContent = L.bytesTitle(trendDays);
      document.getElementById('trend-chart-sub').textContent = L.bytesSub(fmtBytes(totalSaved), fmtK(Math.round(totalSaved / 4)), totalCalls);
      legendEl.innerHTML =
        '<span class="legend-item"><span class="legend-dot" style="background:' + P.ringStroke + ';"></span>' + L.legendBytes + '</span>' +
        '<span class="legend-item"><span class="legend-bar" style="background:' + P.callBar + ';"></span>' + L.legendCalls + '</span>';

      const maxKB = Math.max(20, ...series.map((p) => p.savedBytes / 1024));
      const yMax = Math.ceil(maxKB / 20) * 20;
      const maxCalls = Math.max(4, ...series.map((p) => p.calls));
      const yForKB = (kb) => padT + plotH - (Math.max(0, Math.min(yMax, kb)) / yMax) * plotH;
      const yForCalls = (c) => padT + plotH - (c / maxCalls) * plotH * 0.72;

      let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block;">';
      svg += '<defs><linearGradient id="bytesArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + P.ringStroke + '" stop-opacity="0.22"/><stop offset="100%" stop-color="' + P.ringStroke + '" stop-opacity="0.01"/></linearGradient></defs>';
      const fmtAxisKB = (kb) => {
        if (kb <= 0) return '0';
        if (kb >= 1024) return (kb / 1024).toFixed(1) + 'MB';
        return Math.round(kb) + 'KB';
      };
      [0, yMax * 0.5, yMax].forEach((tv) => {
        const y = yForKB(tv);
        svg += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="' + P.grid + '" stroke-width="1"/>';
        svg += '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10.5" fill="' + P.tick + '" font-family="ui-monospace,monospace">' + fmtAxisKB(tv) + '</text>';
      });

      const pts = [];
      series.forEach((p, idx) => {
        const cx = padL + stepX * idx + stepX / 2;
        const barTop = yForCalls(p.calls);
        const barH = Math.max(p.calls > 0 ? 6 : 3, padT + plotH - barTop);
        svg += '<rect x="' + (cx - barW / 2) + '" y="' + (padT + plotH - barH) + '" width="' + barW + '" height="' + barH + '" rx="3" fill="' + (p.calls > 0 ? P.callBar : P.emptyBar) + '" opacity="' + (p.calls > 0 ? '0.72' : '0.65') + '"/>';
        if (p.calls > 0) {
          pts.push({ x: cx, y: yForKB(p.savedBytes / 1024) });
        }
        const showLabel = n <= 15 ? (idx % 2 === 0 || idx === n - 1) : (idx % 5 === 0 || idx === n - 1);
        if (showLabel) {
          svg += '<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10.5" fill="' + (idx === n - 1 ? P.tickActive : P.tick) + '" font-family="ui-monospace,monospace">' + p.label + '</text>';
        }
      });
      if (pts.length > 1) {
        const d = pts.map((pt, i) => (i === 0 ? 'M' : 'L') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1)).join(' ');
        const area = d + ' L' + pts[pts.length - 1].x.toFixed(1) + ' ' + (padT + plotH) + ' L' + pts[0].x.toFixed(1) + ' ' + (padT + plotH) + ' Z';
        svg += '<path d="' + area + '" fill="url(#bytesArea)"/>';
        svg += '<path d="' + d + '" fill="none" stroke="' + P.ringStroke + '" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>';
      }
      pts.forEach((pt, i) => {
        const isLast = i === pts.length - 1;
        svg += '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + (isLast ? '4.4' : '3.6') + '" fill="' + (isLast ? P.lineGreen : P.dotFill) + '" stroke="' + (isLast ? P.dotFill : P.ringStroke) + '" stroke-width="2"/>';
      });
      series.forEach((_, idx) => {
        svg += '<rect class="hover-col" data-idx="' + idx + '" x="' + (padL + stepX * idx) + '" y="' + padT + '" width="' + stepX + '" height="' + plotH + '" fill="transparent" style="cursor:pointer"/>';
      });
      svg += '</svg>';
      host.innerHTML = svg;

      attachChartHover(host, tooltip, series.length, (idx) => {
        const p = series[idx];
        if (!p) return '';
        return '<div style="font-weight:600;margin-bottom:2px;">' + p.date + '</div>' +
          '<div>' + L.legendBytes + ': <b>' + fmtBytes(p.savedBytes) + '</b></div>' +
          '<div>' + L.legendCalls + ': <b>' + p.calls + '</b> (' + p.steps + ' steps)</div>';
      });
    }

    function renderValueFunnels(s) {
      const L = t();
      const isZh = lang === 'zh-CN';
      document.getElementById('funnel-title').textContent = L.funnelTitle;
      document.getElementById('funnel-sub').textContent = L.funnelSub;
      document.getElementById('funnel-badge-noise').textContent = L.funnelBadgeNoise(s.payloadReductionPct.toFixed(1));
      document.getElementById('funnel-badge-turns').textContent = L.funnelBadgeTurns(s.turnsReductionPct);
      document.getElementById('funnel-left-title').textContent = L.funnelLeftTitle;
      document.getElementById('funnel-right-title').textContent = L.funnelRightTitle;

      const decisionOn = !latestEnv || latestEnv.decisionEnabled !== false;
      const MAX_BAR = 84;
      const hasData = (s.totalCalls || 0) > 0;
      const rawTokRaw = Math.round((s.totalRawSnapshotBytes || 0) / 4);
      const rawTokDenom = Math.max(1, rawTokRaw);
      const distillTok = decisionOn
        ? Math.max(0, s.totalDecisionInputTokens || s.totalDistilledTokens || 0)
        : Math.max(0, s.totalDistilledTokens || s.totalDecisionInputTokens || 0);
      const retTok = Math.max(0, Math.round((s.totalReturnedBytes || 0) / 4));
      const useM = rawTokRaw >= 1000000;
      const fmtUnifiedTok = (n) => n === 0 ? '0' : (useM ? (n / 1000000).toFixed(2) + 'M' : (n / 1000).toFixed(1) + 'K');
      const pctDistill = hasData ? Math.min(100, (distillTok / rawTokDenom) * 100) : 0;
      const pctRet = hasData ? Math.min(100, (retTok / rawTokDenom) * 100) : 0;
      const filteredPct = hasData ? Math.max(0, 100 - pctDistill).toFixed(1) : '0.0';
      const stage2CutPct = (distillTok > retTok && distillTok > 0)
        ? ((1 - retTok / distillTok) * 100).toFixed(1)
        : null;

      const renderBarLine = (barClass, widthPct, minW, innerHtml, outerHtml) =>
        '<div class="funnel-row">' +
          '<div class="funnel-bar-line">' +
            '<div class="funnel-bar-track">' +
              '<div class="funnel-bar ' + barClass + '" style="width:' + widthPct.toFixed(1) + '%;min-width:' + minW + 'px;">' + innerHtml + '</div>' +
              '<div class="funnel-inline-meta">' + outerHtml + '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      const isDark = theme === 'dark';
      const renderTaperedArrow = (gradId, colorHex, noteHtml) =>
        '<div class="funnel-step-arrow">' +
          '<svg class="funnel-arrow-svg" width="48" height="26" viewBox="0 0 48 26" aria-hidden="true">' +
            '<defs>' +
              '<linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1">' +
                '<stop offset="0%" stop-color="' + colorHex + '" stop-opacity="0.04"/>' +
                '<stop offset="42%" stop-color="' + colorHex + '" stop-opacity="0.26"/>' +
                '<stop offset="76%" stop-color="' + colorHex + '" stop-opacity="0.70"/>' +
                '<stop offset="100%" stop-color="' + colorHex + '" stop-opacity="0.98"/>' +
              '</linearGradient>' +
            '</defs>' +
            '<path d="M 2 1 C 10 8, 17 11, 18 16 L 13.5 16 L 24 25 L 34.5 16 L 30 16 C 31 11, 38 8, 46 1 Z" fill="url(#' + gradId + ')"/>' +
          '</svg>' +
          '<span class="funnel-arrow-note num">' + noteHtml + '</span>' +
        '</div>';

      const colG1 = isDark ? '#10b981' : '#059669';
      const colG2 = isDark ? '#46d6a0' : '#34d399';
      const colA1 = isDark ? '#d97706' : '#d97706';
      const colA2 = isDark ? '#e4c78f' : '#f59e0b';

      document.getElementById('funnel-left-host').innerHTML =
        '<div class="funnel-bars">' +
          renderBarLine(
            'g-deep has-inner align-right',
            hasData ? MAX_BAR : 24,
            160,
            '<span class="funnel-in-lbl">' + L.funnelRawLbl + '</span><span class="funnel-in-val num">' + fmtUnifiedTok(rawTokRaw) + ' tokens</span>',
            '<span class="funnel-pct num">' + (hasData ? '100%' : '0%') + '</span>'
          ) +
          renderTaperedArrow('fgrad-l1', colG1, L.funnelArrowDistill(filteredPct)) +
          renderBarLine(
            'g-mid',
            Math.max(1.5, (pctDistill / 100) * MAX_BAR),
            10,
            '',
            '<span class="funnel-lbl">' + (decisionOn ? L.funnelDistillLbl : L.funnelDistillLblTwoLayer) + '</span><span class="funnel-val num">' + fmtUnifiedTok(distillTok) + ' tokens</span><span class="funnel-pct num good">' + pctDistill.toFixed(1) + '%</span>'
          ) +
          renderTaperedArrow('fgrad-l2', colG2, decisionOn ? L.funnelArrowReturn(stage2CutPct) : L.funnelArrowReturnTwoLayer(stage2CutPct)) +
          renderBarLine(
            'g-light',
            Math.max(1.2, (pctRet / 100) * MAX_BAR),
            8,
            '',
            '<span class="funnel-lbl">' + (decisionOn ? L.funnelFinalLbl : L.funnelFinalLblTwoLayer) + '</span><span class="funnel-val num">' + fmtUnifiedTok(retTok) + ' tokens</span><span class="funnel-pct num good">' + pctRet.toFixed(1) + '%</span>'
          ) +
        '</div>';

      const baseCallsRaw = s.baselineTurns || 0;
      const hasMultiData = baseCallsRaw > 0;
      const baseCallsDenom = Math.max(1, baseCallsRaw);
      const actualCalls = s.multiStepCalls || 0;
      const stage3Calls = decisionOn
        ? Math.min(actualCalls, s.multiStepAiCalls || 0)
        : Math.min(actualCalls, s.multiStepAgentHandoffCalls || 0);
      const detCalls = decisionOn
        ? (s.multiStepDeterministicCalls ?? Math.max(0, actualCalls - stage3Calls))
        : Math.max(0, actualCalls - stage3Calls);
      const detCallPct = actualCalls > 0 ? Number(((detCalls / actualCalls) * 100).toFixed(1)) : 0;
      const multiDecisionTok = s.multiStepDecisionInputTokens ?? s.totalDecisionInputTokens;
      const pctCalls = hasMultiData ? Math.min(100, (actualCalls / baseCallsDenom) * 100) : 0;
      const pctStage3 = hasMultiData ? Math.min(100, (stage3Calls / baseCallsDenom) * 100) : 0;
      const unitCall = isZh ? ' 次' : ' calls';
      const barWCalls = Math.max(12, (pctCalls / 100) * MAX_BAR);
      const barWStage3 = Math.min(barWCalls, Math.max(10, (pctStage3 / 100) * MAX_BAR));
      const row2FitLabelInside = barWCalls >= 30;
      const stage3Note = decisionOn
        ? ('<span class="funnel-sub-note num">' + fmtK(multiDecisionTok) + ' tok</span>')
        : (stage3Calls === 0 ? ('<span class="funnel-sub-note">' + L.funnelHandoffZeroNote + '</span>') : '');

      document.getElementById('funnel-right-host').innerHTML =
        '<div class="funnel-bars">' +
          renderBarLine(
            'g-deep has-inner align-between',
            hasMultiData ? MAX_BAR : 24,
            180,
            '<span class="funnel-in-val num">' + baseCallsRaw + unitCall + '</span><span class="funnel-in-lbl">' + L.turnsCompareBase + '</span>',
            '<span class="funnel-pct num">' + (hasMultiData ? '100%' : '0%') + '</span>'
          ) +
          renderTaperedArrow('fgrad-r1', colG1, L.funnelArrowBatch(s.savedMainModelTurns)) +
          renderBarLine(
            row2FitLabelInside ? 'g-mid has-inner align-between' : 'g-mid has-inner align-left',
            barWCalls,
            row2FitLabelInside ? 140 : 62,
            row2FitLabelInside
              ? ('<span class="funnel-in-val num">' + actualCalls + unitCall + '</span><span class="funnel-in-lbl">' + L.funnelCallsLbl + '</span>')
              : ('<span class="funnel-in-val num">' + actualCalls + unitCall + '</span>'),
            (row2FitLabelInside ? '' : ('<span class="funnel-lbl">' + L.funnelCallsLbl + '</span>')) +
              '<span class="funnel-pct num good">' + pctCalls.toFixed(1) + '%</span>'
          ) +
          renderTaperedArrow('fgrad-r2', colG2, L.funnelArrowDet(detCalls, detCallPct.toFixed(1))) +
          renderBarLine(
            'g-light has-inner align-left',
            barWStage3,
            56,
            '<span class="funnel-in-val num">' + stage3Calls + unitCall + '</span>',
            '<span class="funnel-lbl">' + (decisionOn ? L.funnelDecLbl : L.funnelDecLblTwoLayer) + '</span><span class="funnel-pct num good">' + pctStage3.toFixed(1) + '%</span>' + stage3Note
          ) +
        '</div>';
    }

    function renderDistillDistributionChart() {
      const L = t();
      const items = latestRecentDistill || [];
      const host = document.getElementById('distill-svg-host');
      const tooltip = document.getElementById('distill-tooltip');
      const pill = document.getElementById('distill-chart-pill');

      document.getElementById('distill-chart-title').textContent = L.distillChartTitle;
      document.getElementById('distill-chart-sub').textContent = L.distillChartSub(items.length);

      if (items.length === 0) {
        pill.className = 'badge badge-green';
        pill.textContent = L.splitBadge;
        host.innerHTML = '<div style="padding:54px 12px;text-align:center;color:var(--muted);font-size:12.5px;">' + L.distillNoCalls + '</div>';
        return;
      }

      const okCount = items.filter((d) => d.tokensPerCall <= 3500).length;
      pill.className = 'badge ' + (okCount === items.length ? 'badge-green' : 'badge-amber');
      pill.textContent = L.distillChartPill(okCount, items.length);

      const W = 560, H = 185, padL = 44, padR = 38, padT = 16, padB = 24;
      const plotW = W - padL - padR, plotH = H - padT - padB;
      const maxVal = Math.max(4200, ...items.map((d) => d.tokensPerCall));
      const yMax = Math.ceil(maxVal / 1000) * 1000;
      const yFor = (v) => padT + plotH - (Math.max(0, Math.min(yMax, v)) / yMax) * plotH;

      const P = getChartPalette();
      let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block;">';
      [0, Math.round(yMax / 2), yMax].forEach((tv) => {
        const y = yFor(tv);
        svg += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="' + P.grid + '" stroke-width="1"/>';
        svg += '<text x="' + (padL - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10.5" fill="' + P.tick + '" font-family="ui-monospace,monospace">' + (tv === 0 ? '0' : (tv / 1000).toFixed(1) + 'k') + '</text>';
      });

      const yGuard = yFor(3500);
      svg += '<line x1="' + padL + '" y1="' + yGuard + '" x2="' + (W - padR) + '" y2="' + yGuard + '" stroke="' + P.guard + '" stroke-width="1.3" stroke-dasharray="5 4"/>';
      svg += '<text x="' + (W - padR + 4) + '" y="' + (yGuard + 4) + '" font-size="10" font-weight="600" fill="' + P.guard + '" font-family="ui-monospace,monospace">3.5k</text>';

      const slotW = plotW / items.length;
      const barW = Math.max(8, Math.min(24, slotW * 0.62));
      items.forEach((d, idx) => {
        const cx = padL + slotW * idx + slotW / 2;
        const y = yFor(d.tokensPerCall);
        const h = Math.max(4, padT + plotH - y);
        const color = d.tokensPerCall <= 3500 ? '#10b981' : '#f59e0b';
        svg += '<rect class="hover-col" data-idx="' + idx + '" x="' + (cx - barW / 2) + '" y="' + y + '" width="' + barW + '" height="' + h + '" rx="3.5" fill="' + color + '" opacity="0.88" style="cursor:pointer"/>';
        if (items.length <= 12 || idx === 0 || idx === items.length - 1 || idx % 4 === 0) {
          svg += '<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10" fill="#94a3b8" font-family="ui-monospace,monospace">#' + d.index + '</text>';
        }
      });
      svg += '</svg>';
      host.innerHTML = svg;

      attachChartHover(host, tooltip, items.length, (idx) => {
        const d = items[idx];
        if (!d) return '';
        return '<div style="font-weight:600;margin-bottom:2px;">#' + d.index + ' · ' + esc(d.tool) + '</div>' +
          '<div>Tokens: <b>' + d.tokensPerCall.toLocaleString() + '</b></div>' +
          '<div>Model: <b>' + esc(d.provider) + '/' + esc(d.model) + '</b></div>';
      });
    }

    function renderTurnsAndStatusCard(s) {
      const L = t();
      const multiCalls = (s.multiStepCalls ?? s.totalCalls) || 0;
      document.getElementById('val-compare-base').textContent = s.baselineTurns + ' ' + L.turnsCompareUnit;
      document.getElementById('val-compare-sb').textContent = multiCalls + ' ' + L.turnsCompareUnit;
      document.getElementById('turns-compare-badge').textContent = '-' + s.turnsReductionPct + '%';
      const ratio = s.baselineTurns > 0 ? Math.max(8, Math.round((multiCalls / s.baselineTurns) * 100)) : 100;
      document.getElementById('bar-compare-sb').style.width = ratio + '%';

      const b = s.statusBuckets || { completed: s.totalCalls, earlyStop: 0, verificationFailed: 0, otherError: 0 };
      const total = Math.max(1, s.totalCalls);
      document.getElementById('lbl-status-total').textContent = s.totalCalls + ' calls';
      const segs = [
        { key: 'completed', label: L.statusCompleted, count: b.completed, color: '#10b981' },
        { key: 'earlyStop', label: L.statusEarlyStop, count: b.earlyStop, color: '#3b82f6' },
        { key: 'verifyFail', label: L.statusVerifyFail, count: b.verificationFailed, color: '#f59e0b' },
        { key: 'other', label: L.statusOther, count: b.otherError, color: '#94a3b8' },
      ];
      document.getElementById('status-stack-bar').innerHTML = segs
        .filter((x) => x.count > 0)
        .map((x) => '<div class="status-seg" style="width:' + ((x.count / total) * 100).toFixed(1) + '%;background:' + x.color + ';"></div>')
        .join('');
      document.getElementById('status-legend').innerHTML = segs
        .filter((x) => x.count > 0 || x.key === 'completed' || x.key === 'earlyStop')
        .map((x) => '<span class="legend-item"><span class="legend-dot" style="background:' + x.color + ';"></span>' + x.label + ': <b class="num">' + x.count + '</b></span>')
        .join('');
    }

    function renderDashboard(animateNumbers = false) {
      const L = t();
      const s = latestStats;
      const env = latestEnv;

      const decisionOn = !env || env.decisionEnabled !== false;
      const pill = document.getElementById('header-status');
      const pillText = document.getElementById('header-status-text');
      if (!decisionOn) {
        pill.classList.remove('warn');
        pillText.textContent = L.statusTwoLayer;
      } else if (env && env.hasProviderKey) {
        pill.classList.remove('warn');
        pillText.textContent = L.statusReady(env.provider === 'google' ? 'Gemini Decision 1' : env.model);
      } else {
        pill.classList.add('warn');
        pillText.textContent = L.statusMissing;
      }

      if (!s || (s.totalCalls === 0 && currentWindow === 'all')) {
        const hasKey = Boolean(env && env.hasProviderKey);
        const eBadge = document.getElementById('empty-badge');
        const eTitle = document.getElementById('empty-title');
        const eDesc = document.getElementById('empty-desc');
        const ePrimary = document.getElementById('btn-empty-setup');
        const eRefresh = document.getElementById('btn-empty-refresh');
        if (!decisionOn) {
          eBadge.className = 'badge badge-green';
          eBadge.textContent = L.emptyTwoLayerBadge;
          eTitle.textContent = L.emptyTwoLayerTitle;
          eDesc.textContent = L.emptyTwoLayerDesc;
          ePrimary.textContent = L.emptyReadyBtn;
          ePrimary.dataset.target = 'mcp';
          eRefresh.textContent = L.emptyRefreshBtn;
          eRefresh.classList.remove('hidden');
        } else if (hasKey) {
          eBadge.className = 'badge badge-green';
          eBadge.textContent = L.emptyReadyBadge;
          eTitle.textContent = L.emptyReadyTitle;
          eDesc.textContent = L.emptyReadyDesc;
          ePrimary.textContent = L.emptyReadyBtn;
          ePrimary.dataset.target = 'mcp';
          eRefresh.textContent = L.emptyRefreshBtn;
          eRefresh.classList.remove('hidden');
        } else {
          eBadge.className = 'badge badge-amber';
          eBadge.textContent = L.emptyMissingBadge;
          eTitle.textContent = L.emptyTitle;
          eDesc.textContent = L.emptyDesc;
          ePrimary.textContent = L.emptySetup;
          ePrimary.dataset.target = 'settings';
          eRefresh.classList.add('hidden');
        }
        document.getElementById('dashboard-empty').classList.remove('hidden');
        document.getElementById('dashboard-content').classList.add('hidden');
        return;
      }
      document.getElementById('dashboard-empty').classList.add('hidden');
      document.getElementById('dashboard-content').classList.remove('hidden');

      renderHeroTokensOdometer(s.estimatedSavedMainTokens, animateNumbers);

      animateKpiValue('saved-turns', s.savedMainModelTurns, 2600, (v) => {
        document.getElementById('val-saved-turns').textContent = Math.round(v) + (L.kpiTurnsUnit ? ' ' + L.kpiTurnsUnit : '');
      }, animateNumbers);
      animateKpiValue('turns-pct', s.turnsReductionPct, 2600, (v) => {
        document.getElementById('val-turns-pct').textContent = '-' + Math.round(v) + '%';
      }, animateNumbers);
      document.getElementById('sub-kpi-turns').textContent = L.kpiTurnsSub(s.totalSteps, (s.multiStepCalls ?? s.totalCalls) || 0, s.baselineTurns);
      document.getElementById('spark-turns').innerHTML =
        '<svg viewBox="0 0 220 26" width="100%" height="26"><path d="M2 22 L44 19 L88 18 L132 13 L176 9 L218 4" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round"/><circle cx="218" cy="4" r="3" fill="#10b981"/></svg>';

      // Adaptive 2-layer vs 3-layer layout (Option A)
      document.getElementById('card-kpi-calls').classList.toggle('hidden', !decisionOn);
      document.getElementById('card-kpi-payload-top').classList.toggle('hidden', decisionOn);
      document.getElementById('card-payload-side').classList.toggle('hidden', !decisionOn);
      document.getElementById('row-trend-payload').classList.toggle('full-width', !decisionOn);

      const cardDistillChart = document.getElementById('card-distill-chart');
      const cardSplitDonut = document.getElementById('card-split-donut');
      const cardEnvSummary = document.getElementById('card-env-summary');
      const rowDistillTurns = document.getElementById('row-distill-turns');
      const rowSplitEnv = document.getElementById('row-split-env');
      if (!decisionOn) {
        cardDistillChart.classList.add('hidden');
        cardSplitDonut.classList.add('hidden');
        rowSplitEnv.classList.add('hidden');
        if (cardEnvSummary.parentNode !== rowDistillTurns) {
          rowDistillTurns.appendChild(cardEnvSummary);
        }
      } else {
        cardDistillChart.classList.remove('hidden');
        cardSplitDonut.classList.remove('hidden');
        rowSplitEnv.classList.remove('hidden');
        if (cardEnvSummary.parentNode !== rowSplitEnv) {
          rowSplitEnv.appendChild(cardEnvSummary);
        }
      }

      const payloadSubStr = L.kpiPayloadSub(fmtBytes(s.totalRawSnapshotBytes), fmtBytes(s.totalReturnedBytes), fmtK(s.estimatedSavedMainTokens));
      animateKpiValue('payload-pct', s.payloadReductionPct, 2600, (v) => {
        document.getElementById('val-reduction-pct').textContent = v.toFixed(1) + '%';
        document.getElementById('ring-payload').innerHTML = renderRingSvg(v, 96, 9, Math.round(v) + '%', '');
        document.getElementById('val-reduction-pct-top').textContent = v.toFixed(1) + '%';
        document.getElementById('ring-payload-top').innerHTML = renderRingSvg(v, 66, 7, Math.round(v) + '%', '');
      }, animateNumbers);
      animateKpiValue('saved-bytes', s.totalSavedBytes, 2600, (v) => {
        const txt = L.kpiSavedBytes(fmtBytes(Math.round(v)));
        document.getElementById('sub-saved-bytes').textContent = txt;
        document.getElementById('sub-saved-bytes-top').textContent = txt;
      }, animateNumbers);
      document.getElementById('sub-kpi-payload').textContent = payloadSubStr;
      document.getElementById('sub-kpi-payload-top').textContent = payloadSubStr;

      if (decisionOn) {
        document.getElementById('lbl-kpi-distill').textContent = L.kpiDistill;
        document.getElementById('tag-kpi-distill').textContent = 'DISTILL';
        document.getElementById('scale-distill-mid').textContent = '3.5k';
        document.getElementById('scale-distill-max').textContent = '50k TPM';
        document.getElementById('sub-kpi-distill').textContent = L.kpiDistillSub;
        animateKpiValue('avg-distill', s.avgDistillTokens, 2600, (v) => {
          document.getElementById('val-avg-distill').innerHTML = Math.round(v).toLocaleString() + ' <span style="font-size:13px;font-weight:500;color:var(--muted);">tokens</span>';
        }, animateNumbers);
        const dBadge = document.getElementById('val-distill-badge');
        dBadge.textContent = s.distillHealthy ? L.distillHealthy : L.distillWarn;
        dBadge.className = 'badge ' + (s.distillHealthy ? 'badge-green' : 'badge-amber');
        const dBar = document.getElementById('bar-distill');
        dBar.style.width = Math.min(100, Math.max(4, (s.avgDistillTokens / 5000) * 100)) + '%';
        dBar.className = 'meter-fill' + (s.distillHealthy ? '' : ' warn');
      } else {
        const avgRet = s.avgReturnedTokens ?? Math.round((s.totalReturnedBytes || 0) / 4 / Math.max(1, s.totalCalls || 1));
        const retHealthy = avgRet <= 1500;
        document.getElementById('lbl-kpi-distill').textContent = L.kpiReceipt;
        document.getElementById('tag-kpi-distill').textContent = 'RECEIPT';
        document.getElementById('scale-distill-mid').textContent = '1k';
        document.getElementById('scale-distill-max').textContent = '4k tok';
        document.getElementById('sub-kpi-distill').textContent = L.kpiReceiptSub;
        animateKpiValue('avg-distill', avgRet, 2600, (v) => {
          document.getElementById('val-avg-distill').innerHTML = Math.round(v).toLocaleString() + ' <span style="font-size:13px;font-weight:500;color:var(--muted);">tokens</span>';
        }, animateNumbers);
        const dBadge = document.getElementById('val-distill-badge');
        dBadge.textContent = retHealthy ? L.receiptHealthy : L.receiptWarn;
        dBadge.className = 'badge ' + (retHealthy ? 'badge-green' : 'badge-amber');
        const dBar = document.getElementById('bar-distill');
        dBar.style.width = Math.min(100, Math.max(4, (avgRet / 4000) * 100)) + '%';
        dBar.className = 'meter-fill' + (retHealthy ? '' : ' warn');
      }

      if (decisionOn) {
        animateKpiValue('decision-calls', s.totalDecisionCalls, 2600, (v) => {
          document.getElementById('val-cost').textContent = L.kpiCostVal(Math.round(v).toLocaleString());
        }, animateNumbers);
        const tokStr = fmtK(s.totalDecisionInputTokens);
        document.getElementById('sub-kpi-cost').textContent = L.kpiCostSub(tokStr);
        const Pq = getChartPalette();
        const rawLast7 = (latestSeries || []).slice(-7);
        const last7 = rawLast7.length < 7
          ? Array.from({ length: 7 - rawLast7.length }, () => ({ label: '', decisionCalls: 0 })).concat(rawLast7)
          : rawLast7;
        const maxDecisionCalls7d = Math.max(0, ...last7.map((d) => Number(d && d.decisionCalls || 0)));
        document.getElementById('bars-quota').innerHTML = last7.map((d) => {
          const calls = Number(d && d.decisionCalls || 0);
          const hasCalls = calls > 0 && maxDecisionCalls7d > 0;
          const h = hasCalls ? Math.max(5, Math.round((calls / maxDecisionCalls7d) * 22)) : 3;
          const bg = hasCalls ? Pq.ringStroke : Pq.emptyBar;
          const tip = d && d.label ? (' title="' + esc(L.kpiCallsBarTip(d.label, calls.toLocaleString())) + '"') : '';
          return '<div' + tip + ' style="flex:1;height:' + h + 'px;border-radius:3px;background:' + bg + ';"></div>';
        }).join('');
      }

      renderTrendChart();
      renderValueFunnels(s);
      if (decisionOn) {
        renderDistillDistributionChart();
      }
      renderTurnsAndStatusCard(s);

      if (decisionOn) {
        document.getElementById('lbl-split-total').textContent = L.splitTotal(s.totalSteps);
        const aiSteps = Math.max(0, s.totalSteps - s.deterministicSteps);
        const aiPct = Number((100 - s.deterministicRatePct).toFixed(1));
        document.getElementById('donut-split').innerHTML = renderRingSvg(s.deterministicRatePct, 112, 11, s.deterministicRatePct.toFixed(1) + '%', L.splitCenter);
        document.getElementById('val-split-det').textContent = s.deterministicRatePct.toFixed(1) + '% (' + s.deterministicSteps + ')';
        document.getElementById('val-split-ai').textContent = aiPct.toFixed(1) + '% (' + aiSteps + ')';
        document.getElementById('lbl-split-footer').textContent = L.splitFooter(s.avgLatencyMs, s.successRatePct);
      }

      if (env) {
        const keyMask = env.provider === 'google' ? env.keys.geminiApiKey : env.keys.jevApiKey;
        const providerHtml = decisionOn
          ? ('<div class="env-row"><span class="env-k">' + L.envProvider + '</span><span class="env-v mono">' + esc(env.provider) + ' / ' + esc(env.model) + '</span></div>' +
             '<div class="env-row"><span class="env-k">' + L.envKey + '</span><span class="env-v">' + (env.hasProviderKey ? ('<span style="color:#059669;">● </span>' + L.envKeyOk(esc(keyMask || '****'))) : L.envKeyNo) + '</span></div>')
          : ('<div class="env-row"><span class="env-k">' + L.envProvider + '</span><span class="env-v"><span style="color:#059669;">● </span>' + L.envDecisionDisabled + '</span></div>');
        document.getElementById('env-summary-list').innerHTML =
          providerHtml +
          '<div class="env-row"><span class="env-k">' + L.envBrowser + '</span><span class="env-v">' + esc(env.browserLabel) + '</span></div>' +
          '<div class="env-row"><span class="env-k">' + L.envProxy + '</span><span class="env-v">' + (env.network.proxyConfigured ? L.envProxyOn : L.envProxyDirect) + '</span></div>';
        document.getElementById('lbl-env-rev').textContent = 'Revision #' + env.revision;
      }

      const byProviderBtn = document.querySelector('#breakdown-control [data-dim="byProvider"]');
      if (byProviderBtn) {
        const hideProvTab = !decisionOn && (s.totalDecisionCalls || 0) === 0;
        byProviderBtn.classList.toggle('hidden', hideProvTab);
        if (hideProvTab && breakdownDim === 'byProvider') {
          breakdownDim = 'byTool';
          document.querySelectorAll('#breakdown-control .seg-btn').forEach((b) => {
            b.classList.toggle('active', b.dataset.dim === 'byTool');
          });
        }
      }

      renderBreakdownTable();
    }

    function renderBreakdownTable() {
      const s = latestStats;
      const tbody = document.getElementById('breakdown-tbody');
      if (!s) return;
      const rows = s[breakdownDim] || [];
      if (rows.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text-3);padding:20px 12px;">' + (lang === 'zh-CN' ? '当前时间范围暂无记录' : 'No records in this window') + '</td></tr>';
        return;
      }
      tbody.innerHTML = rows.map((r) =>
        '<tr>' +
          '<td class="mono" style="font-weight:500;">' + esc(r.name) + '</td>' +
          '<td class="right num">' + r.calls + '</td>' +
          '<td class="right num">' + fmtBytes(r.savedBytes) + '</td>' +
          '<td><span class="impact-cell"><span class="impact-track"><span class="impact-fill" style="width:' + Math.min(100, r.reductionPct) + '%"></span></span><span class="num" style="font-weight:600;min-width:46px;">' + r.reductionPct.toFixed(1) + '%</span></span></td>' +
          '<td class="right num" style="color:var(--muted);">' + r.avgLatencyMs + 'ms</td>' +
        '</tr>'
      ).join('');
    }

    const MORE_PRODUCTS = ${safeProductsJson};
    const ABOUT_LINKS = ${safeLinksJson};
    let fbConfig = null;
    let fbConfigLocale = '';
    let fbRequestId = '';
    function newClientUuid() {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
      }
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
      });
    }
    async function loadFeedbackConfig(force = false) {
      const isZh = lang === 'zh-CN';
      const locale = isZh ? 'zh-CN' : 'en-US';
      document.getElementById('fb-title').textContent = isZh ? '问题反馈与建议' : 'Feedback & Suggestions';
      document.getElementById('fb-desc').textContent = isZh
        ? '遇到 Bug、页面兼容问题或有功能建议？直接在这里提交，无需跳转网页'
        : 'Spotted a bug, site compatibility issue, or feature idea? Send it directly here';
      document.getElementById('fb-cat-label').textContent = isZh ? '反馈分类' : 'Category';
      document.getElementById('fb-msg-label').textContent = isZh ? '留言内容' : 'Message';
      document.getElementById('fb-message').placeholder = isZh
        ? '请描述你遇到的问题、站点或改进建议...'
        : 'Describe the issue, website, or suggestion...';
      document.getElementById('fb-contact-label').textContent = isZh ? '联系方式（可选）' : 'Contact (Optional)';
      document.getElementById('btn-fb-submit').textContent = isZh ? '提交反馈' : 'Send Feedback';
      if (!force && fbConfig && fbConfigLocale === locale) return;
      try {
        const cfg = await api('/api/feedback/config?locale=' + locale);
        fbConfig = cfg;
        fbConfigLocale = locale;
        const cats = Array.isArray(cfg.categories) ? cfg.categories : [];
        const catWrap = document.getElementById('fb-cat-wrap');
        const catSel = document.getElementById('fb-category');
        if (cats.length > 0) {
          catSel.innerHTML = cats.map((c) => '<option value="' + esc(c.id) + '">' + esc(c.label || c.name || c.id) + '</option>').join('');
          catWrap.classList.remove('hidden');
        } else {
          catWrap.classList.add('hidden');
        }
        const fields = Array.isArray(cfg.fields) ? cfg.fields : [];
        const contactField = fields.find((f) => f && f.enabled !== false && (f.key === 'contact' || f.key === 'email'));
        const contactWrap = document.getElementById('fb-contact-wrap');
        if (contactField) {
          contactWrap.dataset.fieldKey = contactField.key;
          document.getElementById('fb-contact-label').textContent = contactField.label || (isZh ? '联系方式（可选）' : 'Contact (Optional)');
          contactWrap.classList.remove('hidden');
        } else {
          contactWrap.classList.add('hidden');
        }
      } catch (_) {
        fbConfig = null;
      }
    }
    async function submitFeedback() {
      const isZh = lang === 'zh-CN';
      const locale = isZh ? 'zh-CN' : 'en-US';
      const msgEl = document.getElementById('fb-message');
      const statusEl = document.getElementById('fb-status');
      const btn = document.getElementById('btn-fb-submit');
      const message = (msgEl.value || '').trim();
      if (!message) {
        statusEl.className = 'badge badge-amber';
        statusEl.textContent = isZh ? '请先填写留言内容' : 'Please enter your message first';
        statusEl.classList.remove('hidden');
        return;
      }
      if (!fbConfig) await loadFeedbackConfig(true);
      if (!fbConfig) {
        statusEl.className = 'badge badge-amber';
        statusEl.textContent = isZh ? '暂时无法连接反馈服务，请检查网络后重试' : 'Unable to reach feedback service; please retry';
        statusEl.classList.remove('hidden');
        return;
      }
      if (!fbRequestId) fbRequestId = newClientUuid();
      const fieldsPayload = { message };
      const catWrap = document.getElementById('fb-cat-wrap');
      if (!catWrap.classList.contains('hidden')) {
        const catVal = document.getElementById('fb-category').value;
        if (catVal) fieldsPayload.category_id = catVal;
      }
      const contactWrap = document.getElementById('fb-contact-wrap');
      const contactKey = contactWrap.dataset.fieldKey;
      const contactVal = (document.getElementById('fb-contact').value || '').trim();
      if (!contactWrap.classList.contains('hidden') && contactKey && contactVal) {
        fieldsPayload[contactKey] = contactVal;
      }
      btn.disabled = true;
      btn.textContent = isZh ? '提交中...' : 'Sending...';
      statusEl.classList.add('hidden');
      try {
        const res = await fetch('/api/feedback/submit', {
          method: 'POST',
          headers: { 'X-AirBrowse-Token': TOKEN, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            schema_version: fbConfig.schema_version,
            security_revision: fbConfig.security && fbConfig.security.security_revision,
            client_request_id: fbRequestId,
            fields: fieldsPayload,
            locale,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 201 || (res.status === 200 && data && data.replayed)) {
          msgEl.value = '';
          document.getElementById('fb-contact').value = '';
          fbRequestId = '';
          statusEl.className = 'badge badge-green';
          statusEl.textContent = isZh ? '提交成功，感谢你的反馈' : 'Feedback submitted — thank you';
          statusEl.classList.remove('hidden');
        } else if (res.status === 409) {
          const code = String(data.code || data.error || '');
          if (code.includes('IDEMPOTENCY_CONFLICT')) {
            fbRequestId = newClientUuid();
            statusEl.textContent = isZh ? '请求标识已刷新，请再次点击提交' : 'Request ID refreshed; please click Send again';
          } else {
            await loadFeedbackConfig(true);
            statusEl.textContent = isZh ? '表单配置已更新，请核对分类后重新提交' : 'Form updated; please check category and retry';
          }
          statusEl.className = 'badge badge-amber';
          statusEl.classList.remove('hidden');
        } else if (res.status === 429) {
          const waitSec = data.retryAfter ? (' (' + data.retryAfter + 's)') : '';
          statusEl.className = 'badge badge-amber';
          statusEl.textContent = isZh ? ('提交过于频繁，请稍后再试' + waitSec) : ('Too many requests; please retry later' + waitSec);
          statusEl.classList.remove('hidden');
        } else {
          statusEl.className = 'badge badge-amber';
          statusEl.textContent = data.message || data.error || (isZh ? '提交失败，请稍后重试' : 'Submission failed; please retry');
          statusEl.classList.remove('hidden');
        }
      } catch (_) {
        statusEl.className = 'badge badge-amber';
        statusEl.textContent = isZh ? '网络异常，已保留你的输入，请重试' : 'Network error; your input was kept, please retry';
        statusEl.classList.remove('hidden');
      } finally {
        btn.disabled = false;
        btn.textContent = isZh ? '提交反馈' : 'Send Feedback';
      }
    }
    function renderAboutAndProducts() {
      const isZh = lang === 'zh-CN';
      const sloganEl = document.getElementById('about-slogan');
      const infoEl = document.getElementById('about-info-list');
      const socialEl = document.getElementById('about-social-row');
      const starBtn = document.getElementById('about-star-btn');
      const closeStarBtn = document.getElementById('btn-close-star');
      const mpTitle = document.getElementById('more-products-title');
      const mpDesc = document.getElementById('more-products-desc');
      const mpAll = document.getElementById('more-products-all-link');
      const mpGrid = document.getElementById('more-products-grid');
      if (!infoEl || !mpGrid) return;
      sloganEl.textContent = isZh
        ? '让更多人愿意尝试、能够驾驭并持续受益于AI'
        : 'Helping more people try AI, learn to harness it, and get lasting value from it.';
      if (starBtn) {
        starBtn.textContent = isZh ? '⭐ 前往 GitHub 点 Star' : '⭐ Star on GitHub';
        starBtn.href = ABOUT_LINKS.githubRepo || 'https://github.com/aquelity/AirBrowse';
      }
      if (closeStarBtn) {
        closeStarBtn.title = isZh ? '关闭' : 'Dismiss';
        closeStarBtn.setAttribute('aria-label', isZh ? '关闭' : 'Dismiss');
      }
      syncFloatingStarVisibility();
      const siteUrl = isZh ? ABOUT_LINKS.zhSite : ABOUT_LINKS.enSite;
      const siteLabel = isZh ? '淡泊湖科技 ↗' : 'Aquelity ↗';
      const infoRows = [];
      if (siteUrl) infoRows.push([isZh ? '企业官网' : 'Website', '<a href="' + siteUrl + '" target="_blank" rel="noopener noreferrer">' + siteLabel + '</a>']);
      if (ABOUT_LINKS.githubOrg) infoRows.push([isZh ? 'GitHub 组织' : 'GitHub Organization', '<a href="' + ABOUT_LINKS.githubOrg + '" target="_blank" rel="noopener noreferrer" class="mono">' + ABOUT_LINKS.githubOrg.replace('https://', '') + ' ↗</a>']);
      if (ABOUT_LINKS.githubRepo) infoRows.push([isZh ? '项目仓库' : 'Project Repository', '<a href="' + ABOUT_LINKS.githubRepo + '" target="_blank" rel="noopener noreferrer" class="mono">' + ABOUT_LINKS.githubRepo.replace('https://', '') + ' ↗</a>']);
      infoRows.push(
        [isZh ? '可视化控制台版本' : 'Console Version', '<span class="mono">v${safeVersion}</span>'],
        [isZh ? 'AirBrowse 服务版本' : 'AirBrowse Server Version', '<span class="mono">v${safeVersion}</span>'],
        [isZh ? 'Node.js 运行时' : 'Node.js Runtime', '<span class="mono">${safeNodeVersion}</span>'],
        [isZh ? 'License 许可证' : 'License', ABOUT_LINKS.githubRepo ? ('<a href="' + ABOUT_LINKS.githubRepo + '/blob/main/LICENSE" target="_blank" rel="noopener noreferrer" class="mono">Apache-2.0 ↗</a>') : '<span class="mono">Apache-2.0</span>']
      );
      infoEl.innerHTML = infoRows.map((r) =>
        '<div class="about-info-row"><span class="about-info-k">' + r[0] + '</span><span class="about-info-v">' + r[1] + '</span></div>'
      ).join('');
      let socialHtml = '';
      if (ABOUT_LINKS.xUrl) {
        socialHtml +=
          '<a class="social-pill" href="' + ABOUT_LINKS.xUrl + '" target="_blank" rel="noopener noreferrer">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2H21.7l-7.55 8.63L23 22h-6.93l-5.43-7.1L4.43 22H.97l7.91-9.04L.39 2h7.1l4.91 6.49L18.244 2Zm-1.21 18h1.91L6.45 3.9H4.4L17.034 20Z"/></svg>' +
            '<span>X · @AquelityTech ↗</span>' +
          '</a>';
      }
      if (isZh) {
        socialHtml +=
          '<details class="social-qr">' +
            '<summary class="social-pill">微信公众号 · 淡泊湖科技</summary>' +
            '<div class="social-qr-card">' +
              '<img src="/assets/social/wechat-service-danbohu.jpg" alt="淡泊湖科技微信公众号" />' +
              '<strong>淡泊湖科技</strong>' +
              '<span>微信服务号</span>' +
            '</div>' +
          '</details>' +
          '<details class="social-qr">' +
            '<summary class="social-pill">微博 · 淡泊湖科技</summary>' +
            '<div class="social-qr-card">' +
              '<img src="/assets/social/weibo-danbohu.png" alt="淡泊湖科技微博" />' +
              '<strong>淡泊湖科技</strong>' +
              '<span>官方微博</span>' +
            '</div>' +
          '</details>';
      }
      socialEl.innerHTML = socialHtml;
      mpTitle.textContent = isZh ? '更多产品' : 'More Products';
      mpDesc.textContent = isZh
        ? '淡泊湖科技 / Aquelity 旗下核心产品与开源方法论'
        : 'Core products and open-source methodologies from Aquelity';
      mpAll.textContent = isZh ? '访问官网查看全部 ↗' : 'Explore all ↗';
      if (siteUrl) mpAll.href = siteUrl;
      const products = (remoteProductsByLang[lang] && remoteProductsByLang[lang].length > 0)
        ? remoteProductsByLang[lang]
        : (MORE_PRODUCTS[lang] || MORE_PRODUCTS.en);
      mpGrid.innerHTML = products.map((p) => {
        const safeName = esc(p.name || '');
        const initial = esc(String(p.name || '?').trim().charAt(0).toUpperCase() || '?');
        const safeUrl = (typeof p.url === 'string' && (p.url.startsWith('https://') || p.url.startsWith('http://'))) ? esc(p.url) : '#';
        const rawTags = Array.isArray(p.tags) ? p.tags : (p.tag ? [p.tag] : []);
        const safeTagsHtml = rawTags.length > 0
          ? ('<div class="more-product-tags">' + rawTags.map((tg) => '<span class="more-product-tag">' + esc(tg) + '</span>').join('') + '</div>')
          : '';
        const safeDesc = p.desc ? ('<p class="more-product-desc" style="margin-top:6px;">' + esc(p.desc) + '</p>') : '';
        const cta = esc(p.ctaText || (isZh ? '立即体验' : 'Try Now'));
        const logoHtml = p.logoUrl
          ? ('<img class="more-product-logo" src="' + esc(p.logoUrl) + '" alt="' + safeName + '" referrerpolicy="no-referrer" onerror="window.__abLogoErr(this)" /><span class="more-product-logo-fallback" style="display:none;">' + initial + '</span>')
          : ('<span class="more-product-logo-fallback">' + initial + '</span>');
        return '<a class="more-product-card" href="' + safeUrl + '" target="_blank" rel="noopener noreferrer">' +
          '<div>' +
            '<div class="more-product-top"><div class="more-product-head-left">' + logoHtml + '<span class="more-product-name">' + safeName + '</span></div>' + safeTagsHtml + '</div>' +
            safeDesc +
          '</div>' +
          '<span class="more-product-link">' + cta + ' ↗</span>' +
        '</a>';
      }).join('');
    }

    window.__abLogoErr = function(img) {
      img.style.display = 'none';
      if (img.nextElementSibling) img.nextElementSibling.style.display = 'inline-flex';
    };
    const remoteProductsByLang = {};
    async function loadMoreProducts(targetLang) {
      const reqLang = targetLang || lang;
      try {
        const res = await api('/api/more-products?lang=' + encodeURIComponent(reqLang));
        if (res && Array.isArray(res.items) && res.items.length > 0) {
          remoteProductsByLang[reqLang] = res.items;
          if (reqLang === lang) renderAboutAndProducts();
        }
      } catch (_) {
        // Silent fallback to built-in product list
      }
    }

    const TUNE_KEYS = ['maxDistillTokens', 'maxCandidates', 'minConfidence', 'minMargin', 'defaultMaxSteps', 'decisionTimeoutMs', 'actionTimeoutMs'];

    function syncSliderTrack(rngEl) {
      const min = Number(rngEl.min);
      const max = Number(rngEl.max);
      const val = Number(rngEl.value);
      const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
      rngEl.style.setProperty('--pct', Math.max(0, Math.min(100, pct)).toFixed(1) + '%');
    }

    function populateSettingsForm(cfg) {
      serverConfig = cfg;
      observedRevision = cfg.revision;
      dirty = false;
      document.getElementById('cfg-dirty-badge').classList.add('hidden');
      const stickyBar = document.getElementById('cfg-sticky-bar');
      if (stickyBar) stickyBar.classList.add('hidden');
      document.getElementById('cfg-meta-path').textContent = '~/.airbrowse/config.json · Revision #' + cfg.revision;

      const decToggle = document.getElementById('inp-decision-enabled');
      if (decToggle) decToggle.checked = cfg.decisionEnabled !== false;
      selectProviderCard(cfg.provider, false);
      document.getElementById('inp-api-key').value = '';
      syncKeyActionButtons();
      syncDecisionUiState();
      document.getElementById('inp-model').value = cfg.model || '';
      document.getElementById('inp-base-url').value = cfg.baseUrl || '';
      document.getElementById('inp-channel').value = cfg.browser.channel || 'auto';
      document.getElementById('inp-profile-dir').value = cfg.browser.profileDir || '';
      document.getElementById('inp-cdp-url').value = cfg.browser.cdpUrl || '';
      document.getElementById('inp-proxy').value = '';
      const hasProxy = Boolean(cfg.network && cfg.network.proxyConfigured);
      document.getElementById('hint-proxy').textContent = hasProxy ? t().hintProxySaved : t().hintProxyEmpty;
      document.getElementById('btn-clear-proxy').classList.toggle('hidden', !hasProxy);
      document.getElementById('inp-headed').checked = !cfg.browser.headless;
      document.getElementById('inp-keep-open').checked = cfg.browser.keepOpenOnExit !== false;
      document.getElementById('inp-stats-enabled').checked = Boolean(cfg.ui.statsEnabled);
      document.getElementById('inp-record-domain').checked = Boolean(cfg.ui.recordDomain);
      if (cfg.ui && (cfg.ui.theme === 'dark' || cfg.ui.theme === 'light') && cfg.ui.theme !== theme) {
        theme = cfg.ui.theme;
        document.documentElement.dataset.theme = theme;
        try { localStorage.setItem('airbrowse_theme', theme); } catch (_) {}
        updateThemeButton();
      }
      const noticeEl = document.getElementById('console-notice');
      if (noticeEl) {
        let localDismissed = false;
        try { localDismissed = localStorage.getItem('airbrowse_console_notice_dismissed') === '1'; } catch (_) {}
        const dismissed = Boolean(cfg.ui && cfg.ui.dismissedConsoleNotice) || localDismissed;
        noticeEl.classList.toggle('hidden', dismissed);
      }
      const settingsNoticeEl = document.getElementById('settings-notice');
      if (settingsNoticeEl) {
        let localSettingsDismissed = false;
        try { localSettingsDismissed = localStorage.getItem('airbrowse_settings_notice_dismissed') === '1'; } catch (_) {}
        const dismissedSettings = Boolean(cfg.ui && cfg.ui.dismissedSettingsNotice) || localSettingsDismissed;
        settingsNoticeEl.classList.toggle('hidden', dismissedSettings);
      }
      const mcpKeyNoticeEl = document.getElementById('mcp-key-notice');
      if (mcpKeyNoticeEl) {
        const needKey = cfg.decisionEnabled !== false && !cfg.hasProviderKey;
        mcpKeyNoticeEl.classList.toggle('hidden', !needKey);
      }

      TUNE_KEYS.forEach((k) => {
        const val = cfg.tuning[k];
        document.getElementById('inp-' + k).value = val;
        const rng = document.getElementById('rng-' + k);
        if (rng) {
          rng.value = val;
          syncSliderTrack(rng);
        }
      });
      updateKeyHint();
    }

    function updateKeyHint() {
      if (!serverConfig) return;
      const L = t();
      const prov = getSelectedProvider();
      const mask = prov === 'google' ? serverConfig.keys.geminiApiKey : serverConfig.keys.jevApiKey;
      document.getElementById('hint-api-key').textContent = mask ? L.hintKeySaved(mask) : L.hintKeyEmpty;
      const inp = document.getElementById('inp-api-key');
      if (inp) {
        inp.placeholder = mask
          ? (lang === 'zh-CN' ? mask + '（已保存，留空保持不变）' : mask + ' (saved, leave blank to keep)')
          : (lang === 'zh-CN' ? '粘贴新的 API 密钥...' : 'Paste your API key...');
      }
    }

    function syncDecisionUiState() {
      const decToggle = document.getElementById('inp-decision-enabled');
      const enabled = !decToggle || decToggle.checked;
      const fieldsWrap = document.getElementById('provider-config-fields');
      if (fieldsWrap) {
        fieldsWrap.classList.toggle('is-disabled-block', !enabled);
        fieldsWrap.querySelectorAll('input, button').forEach((el) => { el.disabled = !enabled; });
      }
      document.querySelectorAll('[data-decision-only="1"]').forEach((field) => {
        field.classList.toggle('is-disabled-block', !enabled);
        field.querySelectorAll('input').forEach((el) => { el.disabled = !enabled; });
      });
    }

    function getSelectedProvider() {
      return document.getElementById('prov-system-one').classList.contains('selected') ? 'system-one' : 'google';
    }

    function selectProviderCard(prov, markDirty = true) {
      document.getElementById('prov-google').classList.toggle('selected', prov === 'google');
      document.getElementById('prov-system-one').classList.toggle('selected', prov === 'system-one');
      if (markDirty) {
        if (prov === 'google' && document.getElementById('inp-model').value === 'jev-latest') {
          document.getElementById('inp-model').value = 'gemini-decision-1';
          document.getElementById('inp-base-url').value = 'https://generativelanguage.googleapis.com';
        }
        if (prov === 'system-one' && document.getElementById('inp-model').value === 'gemini-decision-1') {
          document.getElementById('inp-model').value = 'jev-latest';
          document.getElementById('inp-base-url').value = 'https://api.typesafe.ai';
        }
        setDirty(true);
      }
      updateKeyHint();
    }

    function setDirty(flag) {
      dirty = flag;
      document.getElementById('cfg-dirty-badge').classList.toggle('hidden', !dirty);
      const stickyBar = document.getElementById('cfg-sticky-bar');
      if (stickyBar) stickyBar.classList.toggle('hidden', !dirty);
    }

    let lastLoadedWindow = null;
    let lastLoadedDecisionOn = null;
    async function loadStatsData(isAutoPoll = false) {
      const reqWindow = currentWindow;
      const data = await api('/api/stats?window=' + reqWindow + '&trendDays=30');
      if (reqWindow !== currentWindow) return;
      const s = data.summary;
      const decisionOn = !data.env || data.env.decisionEnabled !== false;
      const fp = [
        reqWindow,
        s ? s.totalCalls : 0,
        s ? s.totalSteps : 0,
        s ? s.totalSavedBytes : 0,
        s ? s.estimatedSavedMainTokens : 0,
        s ? s.avgDistillTokens : 0,
        decisionOn,
        data.env ? data.env.revision : 0,
      ].join(':');
      if (isAutoPoll && fp === lastStatsFingerprint) return;
      const shouldAnimate = lastLoadedWindow !== null && lastLoadedWindow === reqWindow && lastLoadedDecisionOn === decisionOn;
      lastLoadedWindow = reqWindow;
      lastLoadedDecisionOn = decisionOn;
      lastStatsFingerprint = fp;
      latestStats = s;
      latestSeries = data.dailySeries;
      latestRecentDistill = data.recentDistill || [];
      latestEnv = data.env;
      renderDashboard(shouldAnimate);
    }

    async function loadConfigData(forcePopulate = false) {
      const data = await api('/api/config');
      if (!serverConfig || forcePopulate) {
        populateSettingsForm(data);
        return;
      }
      if (data.revision !== observedRevision) {
        observedRevision = data.revision;
        if (dirty) {
          showToast(t().toastExternalChange, 'warn', t().toastSyncBtn, () => populateSettingsForm(data));
        } else {
          populateSettingsForm(data);
        }
      }
    }

    function getRulesSnippetText() {
      if (lang === 'zh-CN') {
        return [
          '## Browser Automation Rules (AirBrowse)',
          '- 优先使用 AirBrowse MCP（\`browser_open\` / \`browser_run_steps\` / \`browser_read\`）执行网页操作与联调。',
          '- 多步表单填写或连续点击优先使用单次 \`browser_run_steps\` 批量编排，减少主模型往返轮次。',
          '- 仅在需要检查表单当前值或页面正文时按需调用 \`browser_read\`，不要反复拉取整页信息。',
        ].join('\\n');
      }
      return [
        '## Browser Automation Rules (AirBrowse)',
        '- Prefer AirBrowse MCP (\`browser_open\` / \`browser_run_steps\` / \`browser_read\`) for web automation and UI verification.',
        '- Batch multi-step form fills and clicks into a single \`browser_run_steps\` call to minimize LLM round-trips.',
        '- Call \`browser_read\` only when you need to inspect specific form values or page text.',
      ].join('\\n');
    }

    function renderRulesSnippet() {
      const el = document.getElementById('mcp-rules-code');
      if (el) el.textContent = getRulesSnippetText();
    }

    function renderAgentsList() {
      const host = document.getElementById('agent-install-list');
      if (!host) return;
      const L = t();
      host.innerHTML = (latestAgents || []).map((a) => {
        const mcpBadge = a.mcpInstalled
          ? '<span class="badge badge-green">' + L.agentStatusInstalled + '</span>'
          : '<span class="badge badge-slate">' + L.agentStatusNotInstalled + '</span>';
        const rulesBadge = a.rulesSupported && a.rulesInstalled
          ? '<span class="badge badge-green">' + L.agentStatusRulesOn + '</span>'
          : '';
        const pathText = a.rulesSupported && a.rulesPath
          ? (a.configPath + ' · ' + a.rulesPath)
          : a.configPath;
        const btnLabel = a.mcpInstalled ? L.agentBtnUpdate : L.agentBtnInstall;
        const btnClass = a.mcpInstalled ? 'btn' : 'btn btn-primary';
        return '<div class="agent-row">' +
          '<div class="agent-info">' +
            '<div class="agent-name-row"><span>' + esc(a.name) + '</span>' + mcpBadge + rulesBadge + '</div>' +
            '<div class="agent-path">' + esc(pathText) + '</div>' +
          '</div>' +
          '<div class="agent-actions">' +
            '<button class="' + btnClass + '" type="button" data-install-agent="' + esc(a.id) + '">' + btnLabel + '</button>' +
          '</div>' +
        '</div>';
      }).join('');
      host.querySelectorAll('[data-install-agent]').forEach((btn) => {
        btn.onclick = () => installAgent(btn.dataset.installAgent, btn);
      });
    }

    async function loadAgentsStatus() {
      try {
        const data = await api('/api/agents/status');
        latestAgents = data.agents || [];
        renderAgentsList();
      } catch (_) {}
    }

    let pendingInstallRequest = null;

    function showMcpKeyCheckModal(agentId, btnEl) {
      const modal = document.getElementById('mcp-key-check-modal');
      if (!modal) return;
      const L = t();
      pendingInstallRequest = { agentId, btnEl };
      document.getElementById('mcp-key-modal-title').textContent = L.mcpModalTitle;
      document.getElementById('mcp-key-modal-desc').textContent = L.mcpModalDesc;
      document.getElementById('btn-mcp-modal-config').textContent = L.mcpModalBtnConfig;
      document.getElementById('btn-mcp-modal-disable').textContent = L.mcpModalBtnDisable;
      document.getElementById('btn-mcp-modal-cancel').textContent = L.mcpModalBtnCancel;
      modal.classList.remove('hidden');
    }

    function hideMcpKeyCheckModal() {
      const modal = document.getElementById('mcp-key-check-modal');
      if (modal) modal.classList.add('hidden');
      pendingInstallRequest = null;
    }

    async function disableDecisionAndRefresh() {
      const updated = await api('/api/config', {
        method: 'POST',
        body: JSON.stringify({
          expectedRevision: observedRevision,
          patch: { decisionEnabled: false },
        }),
      });
      populateSettingsForm(updated);
      await loadStatsData(false);
      showToast(t().toastDecisionDisabled, 'ok');
      return updated;
    }

    async function installAgent(agentId, btnEl, skipKeyCheck = false) {
      if (!skipKeyCheck && serverConfig && serverConfig.decisionEnabled !== false && !serverConfig.hasProviderKey) {
        showMcpKeyCheckModal(agentId, btnEl);
        return;
      }
      const L = t();
      const statusEl = document.getElementById('agent-install-status');
      const includeRules = Boolean(document.getElementById('inp-include-rules') && document.getElementById('inp-include-rules').checked);
      const origLabel = btnEl.textContent;
      btnEl.disabled = true;
      btnEl.textContent = L.agentBtnInstalling;
      try {
        const data = await api('/api/agents/install', {
          method: 'POST',
          body: JSON.stringify({ agent: agentId, includeRules, lang }),
        });
        latestAgents = data.agents || latestAgents;
        renderAgentsList();
        const target = latestAgents.find((x) => x.id === agentId);
        const agentName = target ? target.name : agentId;
        const r = data.result;
        statusEl.className = 'badge badge-green';
        statusEl.textContent = L.agentInstallDone(agentName, r.configPath, r.rulesInstalled ? r.rulesPath : '');
        statusEl.classList.remove('hidden');
        showAgentDoneModal(agentName, r.configPath, r.rulesInstalled ? r.rulesPath : '');
      } catch (err) {
        statusEl.className = 'badge badge-amber';
        statusEl.textContent = err.message;
        statusEl.classList.remove('hidden');
        btnEl.disabled = false;
        btnEl.textContent = origLabel;
      }
    }

    function showAgentDoneModal(agentName, configPath, rulesPath) {
      const modal = document.getElementById('agent-done-modal');
      if (!modal) return;
      const L = t();
      document.getElementById('agent-modal-title').textContent = L.agentModalTitle(agentName);
      document.getElementById('agent-modal-restart-text').textContent = L.agentModalRestart(agentName);
      document.getElementById('btn-close-agent-modal').textContent = L.agentModalBtn;
      const pathsEl = document.getElementById('agent-modal-paths');
      pathsEl.innerHTML = '<div>' + esc(L.agentModalConfigLbl + configPath) + '</div>' +
        (rulesPath ? ('<div>' + esc(L.agentModalRulesLbl + rulesPath) + '</div>') : '');
      modal.classList.remove('hidden');
    }

    function hideAgentDoneModal() {
      const modal = document.getElementById('agent-done-modal');
      if (modal) modal.classList.add('hidden');
    }

    document.getElementById('btn-close-agent-modal').onclick = hideAgentDoneModal;
    document.getElementById('agent-done-modal').onclick = (e) => {
      if (e.target && e.target.id === 'agent-done-modal') hideAgentDoneModal();
    };
    document.getElementById('btn-mcp-modal-cancel').onclick = hideMcpKeyCheckModal;
    document.getElementById('mcp-key-check-modal').onclick = (e) => {
      if (e.target && e.target.id === 'mcp-key-check-modal') hideMcpKeyCheckModal();
    };
    document.getElementById('btn-mcp-modal-config').onclick = () => {
      hideMcpKeyCheckModal();
      switchTab('settings');
      setTimeout(() => {
        const keyInput = document.getElementById('inp-api-key');
        if (keyInput) keyInput.focus();
      }, 60);
    };
    document.getElementById('btn-mcp-modal-disable').onclick = async () => {
      const req = pendingInstallRequest;
      const btn = document.getElementById('btn-mcp-modal-disable');
      btn.disabled = true;
      try {
        await disableDecisionAndRefresh();
        hideMcpKeyCheckModal();
        if (req) {
          await installAgent(req.agentId, req.btnEl, true);
        }
      } catch (err) {
        showToast(err.message, 'warn');
      } finally {
        btn.disabled = false;
      }
    };
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        hideAgentDoneModal();
        hideMcpKeyCheckModal();
      }
    });

    function renderMcpSnippet() {
      const codeEl = document.getElementById('mcp-snippet-code');
      const hintEl = document.getElementById('mcp-client-hint');
      if (!codeEl) return;
      const L = t();
      if (mcpClientPreset === 'claude-code') {
        codeEl.textContent = 'claude mcp add airbrowse -- npx -y @aquelity/airbrowse';
        hintEl.textContent = L.mcpHintClaudeCode;
      } else if (mcpClientPreset === 'codex') {
        codeEl.textContent = [
          '# Codex CLI',
          'codex mcp add airbrowse -- npx -y @aquelity/airbrowse',
          '',
          '# Or append to ~/.codex/config.toml',
          '[mcp_servers.airbrowse]',
          'command = "npx"',
          'args = ["-y", "@aquelity/airbrowse"]',
        ].join('\\n');
        hintEl.textContent = L.mcpHintCodex;
      } else {
        codeEl.textContent = JSON.stringify({
          mcpServers: {
            airbrowse: {
              command: 'npx',
              args: ['-y', '@aquelity/airbrowse'],
            },
          },
        }, null, 2);
        hintEl.textContent = L.mcpHintJson;
      }
    }

    function syncFloatingStarVisibility() {
      const wrap = document.getElementById('floating-star-wrap');
      if (!wrap) return;
      const show = activeTab === 'system' && !starDismissed;
      wrap.classList.toggle('hidden', !show);
    }

    document.getElementById('btn-close-star').onclick = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      starDismissed = true;
      syncFloatingStarVisibility();
    };

    function switchTab(tab) {
      activeTab = tab;
      document.getElementById('tab-dashboard').classList.toggle('active', tab === 'dashboard');
      document.getElementById('tab-settings').classList.toggle('active', tab === 'settings');
      document.getElementById('tab-mcp').classList.toggle('active', tab === 'mcp');
      document.getElementById('tab-system').classList.toggle('active', tab === 'system');
      document.getElementById('view-dashboard').classList.toggle('hidden', tab !== 'dashboard');
      document.getElementById('view-settings').classList.toggle('hidden', tab !== 'settings');
      document.getElementById('view-mcp').classList.toggle('hidden', tab !== 'mcp');
      document.getElementById('view-system').classList.toggle('hidden', tab !== 'system');
      syncFloatingStarVisibility();
      if (tab === 'settings' || tab === 'system') loadConfigData(false);
      if (tab === 'system') {
        loadFeedbackConfig(false);
        loadMoreProducts(lang);
      }
      if (tab === 'mcp') {
        renderMcpSnippet();
        renderRulesSnippet();
        loadAgentsStatus();
      }
    }

    function roundRectPath(ctx, x, y, w, h, r) {
      const rr = Math.max(0, Math.min(r, w / 2, h / 2));
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + rr, y, rr);
      ctx.closePath();
    }

    function exportShareCardPng() {
      const s = latestStats;
      if (!s) return;
      const L = t();
      const isZh = lang === 'zh-CN';
      const isDark = theme === 'dark';
      const W = 1280, H = 860, scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext('2d');
      ctx.scale(scale, scale);

      const fontSans = '-apple-system, BlinkMacSystemFont, "Inter", "PingFang SC", "Microsoft YaHei", sans-serif';
      const fontMono = 'ui-monospace, SFMono-Regular, Menlo, monospace';
      const PAD = 32;
      const GAP = 16;

      // Theme palette matching latest Glass Showcase / Dark Gold UI
      const C = isDark ? {
        bg: '#0b0e14',
        card: 'rgba(20, 25, 36, 0.92)',
        cardBorder: 'rgba(148, 163, 184, 0.14)',
        cardShadow: 'rgba(0, 0, 0, 0.35)',
        ink: '#f1f5f9',
        muted: '#94a3b8',
        subtle: '#64748b',
        divider: 'rgba(148, 163, 184, 0.12)',
        chipBg: 'rgba(148, 163, 184, 0.12)',
        chipText: '#cbd5e1',
        greenPillBg: 'rgba(16, 185, 129, 0.16)',
        greenPillText: '#34d399',
        amberPillBg: 'rgba(245, 158, 11, 0.16)',
        amberPillText: '#fbbf24',
        emeraldDeep: '#059669',
        emeraldMid: '#10b981',
        emeraldLight: '#34d399',
        emeraldSoftBg: 'rgba(16, 185, 129, 0.15)',
        emeraldSoftBorder: 'rgba(52, 211, 153, 0.45)',
        orangeText: '#fb923c',
        grid: 'rgba(148, 163, 184, 0.12)',
        track: 'rgba(148, 163, 184, 0.16)',
        indigoBar: 'rgba(129, 140, 248, 0.72)',
        lineGreen: '#34d399',
        dotFill: '#141924',
      } : {
        bg: '#f2f6fb',
        card: 'rgba(255, 255, 255, 0.94)',
        cardBorder: 'rgba(148, 163, 184, 0.22)',
        cardShadow: 'rgba(15, 23, 42, 0.06)',
        ink: '#0f172a',
        muted: '#64748b',
        subtle: '#94a3b8',
        divider: 'rgba(148, 163, 184, 0.20)',
        chipBg: '#eef2f7',
        chipText: '#475569',
        greenPillBg: '#dcfce7',
        greenPillText: '#047857',
        amberPillBg: '#fef3c7',
        amberPillText: '#b45309',
        emeraldDeep: '#047857',
        emeraldMid: '#10b981',
        emeraldLight: '#6ee7b7',
        emeraldSoftBg: '#d1fae5',
        emeraldSoftBorder: '#6ee7b7',
        orangeText: '#ea580c',
        grid: 'rgba(148, 163, 184, 0.22)',
        track: '#e2e8f0',
        indigoBar: 'rgba(99, 102, 241, 0.78)',
        lineGreen: '#059669',
        dotFill: '#ffffff',
      };

      // Ambient aurora mesh background
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);
      const drawGlow = (cx, cy, r, color) => {
        const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
        g.addColorStop(0, color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      };
      drawGlow(W * 0.14, H * 0.12, 460, isDark ? 'rgba(16, 185, 129, 0.11)' : 'rgba(16, 185, 129, 0.10)');
      drawGlow(W * 0.86, H * 0.18, 480, isDark ? 'rgba(99, 102, 241, 0.10)' : 'rgba(139, 92, 246, 0.09)');
      drawGlow(W * 0.82, H * 0.86, 440, isDark ? 'rgba(20, 184, 166, 0.09)' : 'rgba(16, 185, 129, 0.10)');

      const drawGlassCard = (x, y, w, h, r) => {
        ctx.save();
        ctx.shadowColor = C.cardShadow;
        ctx.shadowBlur = 22;
        ctx.shadowOffsetY = 6;
        roundRectPath(ctx, x, y, w, h, r || 16);
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.restore();
        roundRectPath(ctx, x, y, w, h, r || 16);
        ctx.strokeStyle = C.cardBorder;
        ctx.lineWidth = 1;
        ctx.stroke();
      };

      const drawPill = (x, y, text, bg, fg, fontStr, h) => {
        const ph = h || 22;
        ctx.font = fontStr || ('600 11.5px ' + fontSans);
        const pw = ctx.measureText(text).width + 16;
        roundRectPath(ctx, x, y, pw, ph, ph / 2);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.fillStyle = fg;
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x + 8, y + ph / 2 + 0.5);
        ctx.textBaseline = 'alphabetic';
        return pw;
      };

      const fitText = (text, maxW, fontStr) => {
        ctx.font = fontStr;
        if (ctx.measureText(text).width <= maxW) return text;
        let out = text;
        while (out.length > 3 && ctx.measureText(out + '…').width > maxW) {
          out = out.slice(0, -1);
        }
        return out + '…';
      };

      // ===== HEADER =====
      const drawPane = (ox, oy, sc) => {
        ctx.beginPath();
        ctx.moveTo(ox + (64.5 - 52) * sc, oy + (356.4 - 52) * sc);
        ctx.lineTo(ox + (122.5 - 52) * sc, oy + (189.6 - 52) * sc);
        ctx.quadraticCurveTo(ox + (131 - 52) * sc, oy + (165 - 52) * sc, ox + (154.8 - 52) * sc, oy + (154.6 - 52) * sc);
        ctx.lineTo(ox + (357.2 - 52) * sc, oy + (66.4 - 52) * sc);
        ctx.quadraticCurveTo(ox + (381 - 52) * sc, oy + (56 - 52) * sc, ox + (372.5 - 52) * sc, oy + (80.6 - 52) * sc);
        ctx.lineTo(ox + (314.5 - 52) * sc, oy + (247.4 - 52) * sc);
        ctx.quadraticCurveTo(ox + (306 - 52) * sc, oy + (272 - 52) * sc, ox + (282.2 - 52) * sc, oy + (282.4 - 52) * sc);
        ctx.lineTo(ox + (79.8 - 52) * sc, oy + (370.6 - 52) * sc);
        ctx.quadraticCurveTo(ox + (56 - 52) * sc, oy + (381 - 52) * sc, ox + (64.5 - 52) * sc, oy + (356.4 - 52) * sc);
        ctx.closePath();
      };
      const logoSc = 32 / 408;
      const logoX = PAD, logoY = 20;
      drawPane(logoX, logoY, logoSc);
      ctx.fillStyle = isDark ? '#e2e8f0' : '#1e2c42';
      ctx.fill();
      ctx.save();
      drawPane(logoX + 75 * logoSc, logoY + 75 * logoSc, logoSc);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.90)';
      ctx.fill();
      ctx.clip();
      drawPane(logoX, logoY, logoSc);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = C.ink;
      ctx.font = '700 19px ' + fontSans;
      ctx.fillText('AirBrowse', PAD + 42, 38);
      ctx.fillStyle = C.muted;
      ctx.font = '12.5px ' + fontSans;
      ctx.fillText(isZh ? '低上下文浏览器 MCP · 真实收益报告' : 'Low-Context Browser MCP · Savings Report', PAD + 42, 55);

      const decisionOn = !latestEnv || latestEnv.decisionEnabled !== false;
      const provText = decisionOn
        ? (latestEnv ? (latestEnv.provider + ' / ' + latestEnv.model) : 'google / gemini-decision-1')
        : (isZh ? '双层模式 · 免密钥' : '2-Layer Mode · Zero-Key');
      ctx.font = '600 12px ' + fontMono;
      const provW = ctx.measureText(provText).width + 24;
      drawPill(W - PAD - provW, 24, provText, C.greenPillBg, C.greenPillText, '600 12px ' + fontMono, 28);

      // ===== ROW 1: 4 KPI CARDS (matching latest Dashboard top row) =====
      const row1Y = 74;
      const row1H = 152;
      const kpiW = (W - PAD * 2 - GAP * 3) / 4;

      // KPI 1: Dark Gold-Emerald Hero Card
      const hx = PAD, hy = row1Y;
      ctx.save();
      ctx.shadowColor = isDark ? 'rgba(0,0,0,0.45)' : 'rgba(15, 23, 42, 0.16)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      roundRectPath(ctx, hx, hy, kpiW, row1H, 16);
      const heroBg = ctx.createLinearGradient(hx, hy, hx + kpiW, hy + row1H);
      heroBg.addColorStop(0, '#0f172a');
      heroBg.addColorStop(0.6, '#1c1917');
      heroBg.addColorStop(1, '#261d12');
      ctx.fillStyle = heroBg;
      ctx.fill();
      ctx.restore();

      ctx.save();
      roundRectPath(ctx, hx, hy, kpiW, row1H, 16);
      ctx.clip();
      const hGlow = ctx.createRadialGradient(hx + kpiW * 0.82, hy + row1H * 0.2, 6, hx + kpiW * 0.82, hy + row1H * 0.2, kpiW * 0.78);
      hGlow.addColorStop(0, 'rgba(251, 191, 36, 0.24)');
      hGlow.addColorStop(0.5, 'rgba(217, 119, 6, 0.08)');
      hGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hGlow;
      ctx.fillRect(hx, hy, kpiW, row1H);
      ctx.restore();
      roundRectPath(ctx, hx, hy, kpiW, row1H, 16);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.36)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#34d399';
      ctx.font = '700 13px ' + fontSans;
      ctx.fillText('⚡', hx + 18, hy + 28);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 13px ' + fontSans;
      ctx.fillText(isZh ? '累计节省 Tokens' : 'Total Saved Tokens', hx + 35, hy + 28);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.font = '500 11px ' + fontMono;
      ctx.textAlign = 'right';
      ctx.fillText('Total Saved', hx + kpiW - 18, hy + 27);
      ctx.textAlign = 'left';

      const heroStr = fmtHeroTokens(s.estimatedSavedMainTokens);
      const heroMatch = heroStr.match(/^([0-9.,]+)([A-Za-z]*)$/);
      const heroNum = heroMatch ? heroMatch[1] : heroStr;
      const heroUnit = heroMatch ? heroMatch[2] : '';
      let hFs = 40;
      ctx.font = '700 ' + hFs + 'px ' + fontMono;
      while (ctx.measureText(heroNum + heroUnit).width > kpiW - 36 && hFs > 22) {
        hFs -= 1;
        ctx.font = '700 ' + hFs + 'px ' + fontMono;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillText(heroNum, hx + 18, hy + 90);
      if (heroUnit) {
        const numW = ctx.measureText(heroNum).width;
        ctx.fillStyle = '#34d399';
        ctx.fillText(heroUnit, hx + 18 + numW, hy + 90);
      }
      ctx.fillStyle = '#34d399';
      ctx.font = '600 12.5px ' + fontMono;
      ctx.fillText('tokens', hx + 18, hy + 130);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 11.5px ' + fontSans;
      ctx.textAlign = 'right';
      ctx.fillText(isZh ? '● 实时同步' : '● Live Sync', hx + kpiW - 18, hy + 130);
      ctx.textAlign = 'left';

      // KPI 2: Saved LLM Turns
      const k2x = PAD + (kpiW + GAP);
      drawGlassCard(k2x, row1Y, kpiW, row1H, 16);
      ctx.fillStyle = C.muted;
      ctx.font = '600 13px ' + fontSans;
      ctx.fillText(isZh ? '多步轮次压缩' : 'Multi-Step Turn Reduction', k2x + 18, row1Y + 28);
      ctx.fillStyle = C.subtle;
      ctx.font = '500 10.5px ' + fontMono;
      ctx.textAlign = 'right';
      ctx.fillText('TURNS', k2x + kpiW - 18, row1Y + 27);
      ctx.textAlign = 'left';

      ctx.fillStyle = C.ink;
      ctx.font = '700 28px ' + fontMono;
      ctx.fillText(s.savedMainModelTurns + (L.kpiTurnsUnit ? ' ' + L.kpiTurnsUnit : ''), k2x + 18, row1Y + 66);
      const tBadgeText = '-' + s.turnsReductionPct + '%';
      ctx.font = '600 11.5px ' + fontMono;
      const tBadgeW = ctx.measureText(tBadgeText).width + 16;
      drawPill(k2x + kpiW - 18 - tBadgeW, row1Y + 46, tBadgeText, C.greenPillBg, C.greenPillText, '600 11.5px ' + fontMono, 22);

      // Mini sparkline
      ctx.save();
      ctx.beginPath();
      const spPts = [[0, 20], [0.22, 17], [0.44, 15], [0.66, 11], [0.84, 7], [1, 3]];
      spPts.forEach((pt, idx) => {
        const sx = k2x + 20 + pt[0] * (kpiW - 44);
        const sy = row1Y + 80 + pt[1];
        if (idx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      });
      ctx.strokeStyle = C.emeraldMid;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(k2x + kpiW - 24, row1Y + 83, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = C.emeraldMid;
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = C.muted;
      ctx.font = '11.5px ' + fontSans;
      ctx.fillText(fitText(L.kpiTurnsSub(s.totalSteps, (s.multiStepCalls ?? s.totalCalls) || 0, s.baselineTurns), kpiW - 36, '11.5px ' + fontSans), k2x + 18, row1Y + 130);

      // KPI 3: Avg Distill Input (3-layer) OR Avg Compact Receipt (2-layer)
      const k3x = PAD + (kpiW + GAP) * 2;
      drawGlassCard(k3x, row1Y, kpiW, row1H, 16);
      const avgRetTok = s.avgReturnedTokens ?? Math.round((s.totalReturnedBytes || 0) / 4 / Math.max(1, s.totalCalls || 1));
      const k3Val = decisionOn ? s.avgDistillTokens : avgRetTok;
      const k3Ok = decisionOn ? s.distillHealthy : (avgRetTok <= 1500);
      ctx.fillStyle = C.muted;
      ctx.font = '600 13px ' + fontSans;
      ctx.fillText(decisionOn ? (isZh ? '单次平均蒸馏' : 'Avg Distill Input') : L.kpiReceipt, k3x + 18, row1Y + 28);
      ctx.fillStyle = C.subtle;
      ctx.font = '500 10.5px ' + fontMono;
      ctx.textAlign = 'right';
      ctx.fillText(decisionOn ? 'DISTILL' : 'RECEIPT', k3x + kpiW - 18, row1Y + 27);
      ctx.textAlign = 'left';

      const dNumStr = k3Val.toLocaleString();
      ctx.fillStyle = C.ink;
      ctx.font = '700 28px ' + fontMono;
      ctx.fillText(dNumStr, k3x + 18, row1Y + 66);
      const dNumW = ctx.measureText(dNumStr).width;
      ctx.fillStyle = C.muted;
      ctx.font = '500 12.5px ' + fontSans;
      ctx.fillText('tokens', k3x + 24 + dNumW, row1Y + 65);

      const dBadgeStr = decisionOn ? (k3Ok ? L.distillHealthy : L.distillWarn) : (k3Ok ? L.receiptHealthy : L.receiptWarn);
      ctx.font = '600 11px ' + fontSans;
      const dBadgeW = ctx.measureText(dBadgeStr).width + 16;
      drawPill(k3x + kpiW - 18 - dBadgeW, row1Y + 46, dBadgeStr, k3Ok ? C.greenPillBg : C.amberPillBg, k3Ok ? C.greenPillText : C.amberPillText, '600 11px ' + fontSans, 22);

      // Progress bar
      const barX = k3x + 18, barY = row1Y + 86, barW = kpiW - 36;
      roundRectPath(ctx, barX, barY, barW, 6, 3);
      ctx.fillStyle = C.track;
      ctx.fill();
      const fillPct = Math.min(1, Math.max(0.05, k3Val / (decisionOn ? 5000 : 4000)));
      roundRectPath(ctx, barX, barY, barW * fillPct, 6, 3);
      ctx.fillStyle = k3Ok ? C.emeraldMid : '#f59e0b';
      ctx.fill();
      ctx.fillStyle = C.subtle;
      ctx.font = '10px ' + fontMono;
      ctx.fillText('0', barX, barY + 18);
      ctx.textAlign = 'center';
      ctx.fillText(decisionOn ? '3.5k' : '1k', barX + barW * 0.45, barY + 18);
      ctx.textAlign = 'right';
      ctx.fillText(decisionOn ? '50k TPM' : '4k tok', barX + barW, barY + 18);
      ctx.textAlign = 'left';
      ctx.fillStyle = C.muted;
      ctx.font = '11.5px ' + fontSans;
      ctx.fillText(fitText(decisionOn ? (isZh ? '稳守 Google 50k TPM 免费层安全线' : 'Safe for Google 50k TPM free tier') : L.kpiReceiptSub, kpiW - 36, '11.5px ' + fontSans), k3x + 18, row1Y + 130);

      // KPI 4: Decision Calls (3-layer) OR Payload Intercepted Ring (2-layer)
      const k4x = PAD + (kpiW + GAP) * 3;
      drawGlassCard(k4x, row1Y, kpiW, row1H, 16);
      if (decisionOn) {
        ctx.fillStyle = C.muted;
        ctx.font = '600 13px ' + fontSans;
        ctx.fillText(isZh ? '判断模型调用' : 'Decision Calls', k4x + 18, row1Y + 28);
        ctx.fillStyle = C.subtle;
        ctx.font = '500 10.5px ' + fontMono;
        ctx.textAlign = 'right';
        ctx.fillText('CALLS', k4x + kpiW - 18, row1Y + 27);
        ctx.textAlign = 'left';

        ctx.fillStyle = C.ink;
        ctx.font = '700 28px ' + fontMono;
        ctx.fillText(L.kpiCostVal(s.totalDecisionCalls.toLocaleString()), k4x + 18, row1Y + 66);

        const rawLast7 = (latestSeries || []).slice(-7);
        const last7 = rawLast7.length < 7
          ? Array.from({ length: 7 - rawLast7.length }, () => ({ decisionCalls: 0 })).concat(rawLast7)
          : rawLast7;
        const maxDecisionCalls7d = Math.max(0, ...last7.map((d) => Number(d && d.decisionCalls || 0)));
        const qbGap = 5;
        const qbW = (kpiW - 36 - qbGap * 6) / 7;
        last7.forEach((d, bi) => {
          const calls = Number(d && d.decisionCalls || 0);
          const hasCalls = calls > 0 && maxDecisionCalls7d > 0;
          const bh = hasCalls ? Math.max(5, Math.round((calls / maxDecisionCalls7d) * 22)) : 3;
          roundRectPath(ctx, k4x + 18 + bi * (qbW + qbGap), row1Y + 106 - bh, qbW, bh, 3);
          ctx.fillStyle = hasCalls ? C.emeraldMid : C.track;
          ctx.fill();
        });

        const tokStr = fmtK(s.totalDecisionInputTokens);
        const k4Sub = L.kpiCostSub(tokStr);
        ctx.fillStyle = C.muted;
        ctx.font = '11.5px ' + fontSans;
        ctx.fillText(fitText(k4Sub, kpiW - 36, '11.5px ' + fontSans), k4x + 18, row1Y + 130);
      } else {
        ctx.fillStyle = C.muted;
        ctx.font = '600 13px ' + fontSans;
        ctx.fillText(isZh ? '拦截页面载荷' : 'Payload Intercepted', k4x + 18, row1Y + 28);
        ctx.fillStyle = C.subtle;
        ctx.font = '500 10.5px ' + fontMono;
        ctx.textAlign = 'right';
        ctx.fillText('PAYLOAD', k4x + kpiW - 18, row1Y + 27);
        ctx.textAlign = 'left';

        ctx.fillStyle = C.ink;
        ctx.font = '700 28px ' + fontMono;
        ctx.fillText(s.payloadReductionPct.toFixed(1) + '%', k4x + 18, row1Y + 72);
        ctx.fillStyle = C.greenPillText;
        ctx.font = '600 12px ' + fontSans;
        ctx.fillText(L.kpiSavedBytes(fmtBytes(s.totalSavedBytes)), k4x + 18, row1Y + 96);

        const tCx = k4x + kpiW - 46;
        const tCy = row1Y + 74;
        const tR = 27;
        ctx.beginPath();
        ctx.arc(tCx, tCy, tR, 0, Math.PI * 2);
        ctx.strokeStyle = C.track;
        ctx.lineWidth = 6;
        ctx.stroke();
        const tPct = Math.max(0, Math.min(100, s.payloadReductionPct)) / 100;
        ctx.beginPath();
        ctx.arc(tCx, tCy, tR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * tPct);
        ctx.strokeStyle = C.emeraldMid;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.fillStyle = C.ink;
        ctx.font = '700 13px ' + fontMono;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(Math.round(s.payloadReductionPct) + '%', tCx, tCy + 1);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';

        ctx.fillStyle = C.muted;
        ctx.font = '11.5px ' + fontSans;
        ctx.fillText(fitText(fmtBytes(s.totalRawSnapshotBytes) + ' → ' + fmtBytes(s.totalReturnedBytes), kpiW - 36, '11.5px ' + fontSans), k4x + 18, row1Y + 130);
      }

      // ===== ROW 2: COST COMPRESSION DUAL FUNNELS (matching Image 2 middle card) =====
      const row2Y = row1Y + row1H + GAP;
      const row2H = 276;
      drawGlassCard(PAD, row2Y, W - PAD * 2, row2H, 16);

      ctx.fillStyle = C.ink;
      ctx.font = '700 15.5px ' + fontSans;
      ctx.fillText(L.funnelTitle, PAD + 22, row2Y + 30);
      ctx.fillStyle = C.muted;
      ctx.font = '12px ' + fontSans;
      ctx.fillText(L.funnelSub, PAD + 22, row2Y + 49);

      const fBadge2 = L.funnelBadgeTurns(s.turnsReductionPct);
      ctx.font = '600 11.5px ' + fontSans;
      const fb2W = ctx.measureText(fBadge2).width + 16;
      drawPill(W - PAD - 22 - fb2W, row2Y + 18, fBadge2, C.greenPillBg, C.greenPillText, '600 11.5px ' + fontSans, 24);
      const fBadge1 = L.funnelBadgeNoise(s.payloadReductionPct.toFixed(1));
      const fb1W = ctx.measureText(fBadge1).width + 16;
      drawPill(W - PAD - 22 - fb2W - 8 - fb1W, row2Y + 18, fBadge1, C.greenPillBg, C.greenPillText, '600 11.5px ' + fontSans, 24);

      const colInnerW = (W - PAD * 2 - 44 - 36) / 2;
      const fLeftX = PAD + 22;
      const fRightX = fLeftX + colInnerW + 36;
      const fTopY = row2Y + 74;

      // Vertical divider
      ctx.beginPath();
      ctx.moveTo(fLeftX + colInnerW + 18, fTopY);
      ctx.lineTo(fLeftX + colInnerW + 18, row2Y + row2H - 18);
      ctx.strokeStyle = C.divider;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Tapered funnel arrow helper
      const drawTaperedArrow = (x, y, colorHex, preText, hiText, postText) => {
        ctx.save();
        const g = ctx.createLinearGradient(x, y, x, y + 22);
        g.addColorStop(0, isDark ? 'rgba(16,185,129,0.06)' : 'rgba(5,150,105,0.06)');
        g.addColorStop(0.5, isDark ? 'rgba(16,185,129,0.34)' : 'rgba(5,150,105,0.30)');
        g.addColorStop(1, colorHex);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x + 2, y);
        ctx.bezierCurveTo(x + 9, y + 6, x + 15, y + 9, x + 16, y + 13);
        ctx.lineTo(x + 12, y + 13);
        ctx.lineTo(x + 21, y + 21);
        ctx.lineTo(x + 30, y + 13);
        ctx.lineTo(x + 26, y + 13);
        ctx.bezierCurveTo(x + 27, y + 9, x + 33, y + 6, x + 40, y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        let tx = x + 52;
        const ty = y + 14;
        ctx.font = '12px ' + fontSans;
        if (preText) {
          ctx.fillStyle = C.muted;
          ctx.fillText(preText, tx, ty);
          tx += ctx.measureText(preText).width;
        }
        if (hiText) {
          ctx.fillStyle = C.orangeText;
          ctx.font = '700 12px ' + fontMono;
          ctx.fillText(hiText, tx, ty);
          tx += ctx.measureText(hiText).width;
        }
        if (postText) {
          ctx.fillStyle = C.muted;
          ctx.font = '12px ' + fontSans;
          ctx.fillText(postText, tx, ty);
        }
      };

      // Left Funnel: Context Noise Filtering
      ctx.fillStyle = C.ink;
      ctx.font = '600 13px ' + fontSans;
      ctx.fillText(L.funnelLeftTitle, fLeftX, fTopY + 12);
      ctx.fillStyle = C.subtle;
      ctx.font = '500 10.5px ' + fontMono;
      ctx.textAlign = 'right';
      ctx.fillText('CONTEXT NOISE', fLeftX + colInnerW, fTopY + 12);
      ctx.textAlign = 'left';

      const rawTokRaw = Math.round((s.totalRawSnapshotBytes || 0) / 4);
      const rawTokDenom = Math.max(1, rawTokRaw);
      const distillTok = decisionOn
        ? Math.max(0, s.totalDecisionInputTokens || s.totalDistilledTokens || 0)
        : Math.max(0, s.totalDistilledTokens || s.totalDecisionInputTokens || 0);
      const retTok = Math.max(0, Math.round((s.totalReturnedBytes || 0) / 4));
      const useM = rawTokRaw >= 1000000;
      const fmtU = (n) => n === 0 ? '0' : (useM ? (n / 1000000).toFixed(2) + 'M' : (n / 1000).toFixed(1) + 'K');
      const pctDistill = Math.min(100, (distillTok / rawTokDenom) * 100);
      const pctRet = Math.min(100, (retTok / rawTokDenom) * 100);
      const filteredPct = Math.max(0, 100 - pctDistill).toFixed(1);
      const stage2Cut = (distillTok > retTok && distillTok > 0) ? ((1 - retTok / distillTok) * 100).toFixed(1) : null;
      const maxBarPx = colInnerW * 0.80;

      // L-Bar 1
      const lb1Y = fTopY + 26;
      roundRectPath(ctx, fLeftX, lb1Y, maxBarPx, 30, 8);
      ctx.fillStyle = C.emeraldDeep;
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 12px ' + fontSans;
      ctx.textAlign = 'right';
      ctx.fillText(L.funnelRawLbl + '  ' + fmtU(rawTokRaw) + ' tokens', fLeftX + maxBarPx - 12, lb1Y + 19);
      ctx.textAlign = 'left';
      drawPill(fLeftX + maxBarPx + 10, lb1Y + 4, '100%', C.chipBg, C.chipText, '600 11px ' + fontMono, 22);

      // L-Arrow 1
      drawTaperedArrow(fLeftX + 2, lb1Y + 35, C.emeraldDeep, isZh ? '本地 DOM 蒸馏，过滤 ' : 'Local DOM distill removes ', filteredPct + '%', isZh ? ' 无关节点' : ' noise');

      // L-Bar 2
      const lb2Y = lb1Y + 62;
      const lb2W = Math.max(10, (pctDistill / 100) * maxBarPx);
      roundRectPath(ctx, fLeftX, lb2Y, lb2W, 30, 5);
      ctx.fillStyle = C.emeraldMid;
      ctx.fill();
      let lm2X = fLeftX + lb2W + 10;
      ctx.fillStyle = C.muted;
      ctx.font = '12px ' + fontSans;
      const pngDistillLbl = decisionOn ? L.funnelDistillLbl : L.funnelDistillLblTwoLayer;
      ctx.fillText(pngDistillLbl, lm2X, lb2Y + 19);
      lm2X += ctx.measureText(pngDistillLbl).width + 8;
      ctx.fillStyle = C.ink;
      ctx.font = '700 12.5px ' + fontMono;
      ctx.fillText(fmtU(distillTok) + ' tokens', lm2X, lb2Y + 19);
      lm2X += ctx.measureText(fmtU(distillTok) + ' tokens').width + 8;
      drawPill(lm2X, lb2Y + 4, pctDistill.toFixed(1) + '%', C.greenPillBg, C.greenPillText, '600 11px ' + fontMono, 22);

      // L-Arrow 2
      drawTaperedArrow(
        fLeftX + 2,
        lb2Y + 35,
        C.emeraldMid,
        decisionOn
          ? (isZh ? '零输出语义决策 + 精简结果回执' + (stage2Cut ? '，再过滤 ' : '') : 'Zero-output decision + compact receipt' + (stage2Cut ? ', -' : ''))
          : (isZh ? '本地规则定位 + 精简结果回执' + (stage2Cut ? '，再过滤 ' : '') : 'Local fast-path + compact receipt' + (stage2Cut ? ', -' : '')),
        stage2Cut ? (stage2Cut + '%') : '',
        ''
      );

      // L-Bar 3
      const lb3Y = lb2Y + 62;
      const lb3W = Math.max(8, (pctRet / 100) * maxBarPx);
      roundRectPath(ctx, fLeftX, lb3Y, lb3W, 30, 4);
      ctx.fillStyle = C.emeraldLight;
      ctx.fill();
      let lm3X = fLeftX + lb3W + 10;
      const pngFinalLbl = decisionOn ? L.funnelFinalLbl : L.funnelFinalLblTwoLayer;
      ctx.fillStyle = C.muted;
      ctx.font = '12px ' + fontSans;
      ctx.fillText(pngFinalLbl, lm3X, lb3Y + 19);
      lm3X += ctx.measureText(pngFinalLbl).width + 8;
      ctx.fillStyle = C.ink;
      ctx.font = '700 12.5px ' + fontMono;
      ctx.fillText(fmtU(retTok) + ' tokens', lm3X, lb3Y + 19);
      lm3X += ctx.measureText(fmtU(retTok) + ' tokens').width + 8;
      drawPill(lm3X, lb3Y + 4, pctRet.toFixed(1) + '%', C.greenPillBg, C.greenPillText, '600 11px ' + fontMono, 22);

      // Right Funnel: Interaction Turns Compression
      ctx.fillStyle = C.ink;
      ctx.font = '600 13px ' + fontSans;
      ctx.fillText(L.funnelRightTitle, fRightX, fTopY + 12);
      ctx.fillStyle = C.subtle;
      ctx.font = '500 10.5px ' + fontMono;
      ctx.textAlign = 'right';
      ctx.fillText('INTERACTION TURNS', fRightX + colInnerW, fTopY + 12);
      ctx.textAlign = 'left';

      const baseCalls = s.baselineTurns || 0;
      const baseDenom = Math.max(1, baseCalls);
      const actualCalls = s.multiStepCalls || 0;
      const aiCalls = decisionOn
        ? Math.min(actualCalls, s.multiStepAiCalls || 0)
        : Math.min(actualCalls, s.multiStepAgentHandoffCalls || 0);
      const detCalls = decisionOn
        ? (s.multiStepDeterministicCalls ?? Math.max(0, actualCalls - aiCalls))
        : Math.max(0, actualCalls - aiCalls);
      const detCallPct = actualCalls > 0 ? Number(((detCalls / actualCalls) * 100).toFixed(1)) : 0;
      const multiDecisionTok = s.multiStepDecisionInputTokens ?? s.totalDecisionInputTokens;
      const pctCalls = baseCalls > 0 ? Math.min(100, (actualCalls / baseDenom) * 100) : 0;
      const pctAi = baseCalls > 0 ? Math.min(100, (aiCalls / baseDenom) * 100) : 0;
      const uCall = isZh ? ' 次' : ' calls';

      // R-Bar 1
      roundRectPath(ctx, fRightX, lb1Y, maxBarPx, 30, 8);
      ctx.fillStyle = C.emeraldDeep;
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 12.5px ' + fontMono;
      ctx.fillText(baseCalls + uCall, fRightX + 12, lb1Y + 19);
      ctx.font = '500 12px ' + fontSans;
      ctx.textAlign = 'right';
      ctx.fillText(L.turnsCompareBase, fRightX + maxBarPx - 12, lb1Y + 19);
      ctx.textAlign = 'left';
      drawPill(fRightX + maxBarPx + 10, lb1Y + 4, baseCalls > 0 ? '100%' : '0%', C.chipBg, C.chipText, '600 11px ' + fontMono, 22);

      // R-Arrow 1
      drawTaperedArrow(fRightX + 2, lb1Y + 35, C.emeraldDeep, isZh ? '多步批量编排，省下 ' : 'Multi-step chaining saves ', s.savedMainModelTurns + (isZh ? ' 次' : ' turns'), isZh ? ' 主模型往返' : '');

      // R-Bar 2
      const rb2W = Math.max(70, (pctCalls / 100) * maxBarPx);
      roundRectPath(ctx, fRightX, lb2Y, rb2W, 30, 8);
      ctx.fillStyle = C.emeraldMid;
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 12.5px ' + fontMono;
      ctx.fillText(actualCalls + uCall, fRightX + 12, lb2Y + 19);
      if (rb2W >= 185) {
        ctx.font = '500 12px ' + fontSans;
        ctx.textAlign = 'right';
        ctx.fillText(L.funnelCallsLbl, fRightX + rb2W - 12, lb2Y + 19);
        ctx.textAlign = 'left';
        drawPill(fRightX + rb2W + 10, lb2Y + 4, pctCalls.toFixed(1) + '%', C.greenPillBg, C.greenPillText, '600 11px ' + fontMono, 22);
      } else {
        let rm2X = fRightX + rb2W + 10;
        ctx.fillStyle = C.muted;
        ctx.font = '12px ' + fontSans;
        ctx.fillText(L.funnelCallsLbl, rm2X, lb2Y + 19);
        rm2X += ctx.measureText(L.funnelCallsLbl).width + 8;
        drawPill(rm2X, lb2Y + 4, pctCalls.toFixed(1) + '%', C.greenPillBg, C.greenPillText, '600 11px ' + fontMono, 22);
      }

      // R-Arrow 2
      drawTaperedArrow(fRightX + 2, lb2Y + 35, C.emeraldMid, isZh ? ('其中 ' + detCalls + ' 次 (') : (detCalls + ' calls ('), detCallPct.toFixed(1) + '%', isZh ? ') 全程走零 AI 确定性直通' : ') 0-AI deterministic fast-path');

      // R-Bar 3
      const rb3W = Math.min(rb2W, Math.max(60, (pctAi / 100) * maxBarPx));
      roundRectPath(ctx, fRightX, lb3Y, rb3W, 30, 8);
      ctx.fillStyle = C.emeraldSoftBg;
      ctx.fill();
      ctx.strokeStyle = C.emeraldSoftBorder;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = C.greenPillText;
      ctx.font = '700 12.5px ' + fontMono;
      ctx.fillText(aiCalls + uCall, fRightX + 12, lb3Y + 19);
      let rm3X = fRightX + rb3W + 10;
      const aiLbl = decisionOn ? (isZh ? '判断模型兜底' : 'Decision fallback') : L.funnelDecLblTwoLayer;
      ctx.fillStyle = C.muted;
      ctx.font = '12px ' + fontSans;
      ctx.fillText(aiLbl, rm3X, lb3Y + 19);
      rm3X += ctx.measureText(aiLbl).width + 8;
      const aiPW = drawPill(rm3X, lb3Y + 4, pctAi.toFixed(1) + '%', C.greenPillBg, C.greenPillText, '600 11px ' + fontMono, 22);
      if (decisionOn) {
        ctx.fillStyle = C.subtle;
        ctx.font = '11.5px ' + fontMono;
        ctx.fillText(fmtK(multiDecisionTok) + ' tok', rm3X + aiPW + 8, lb3Y + 19);
      } else if (aiCalls === 0) {
        ctx.fillStyle = C.subtle;
        ctx.font = '11.5px ' + fontSans;
        ctx.fillText(L.funnelHandoffZeroNote, rm3X + aiPW + 8, lb3Y + 19);
      }

      // ===== ROW 3: 15-DAY PAYLOAD/CALLS TREND (LEFT) + PAYLOAD RING (RIGHT) =====
      const row3Y = row2Y + row2H + GAP;
      const row3H = 264;
      const rightCardW = decisionOn ? 340 : 0;
      const leftCardW = decisionOn ? (W - PAD * 2 - GAP - rightCardW) : (W - PAD * 2);

      // Row 3 Left: 15-Day Payload & Calls Trend
      drawGlassCard(PAD, row3Y, leftCardW, row3H, 16);
      const series = (latestSeries || []).slice(-15);
      const periodBytes = series.reduce((acc, p) => acc + (p.savedBytes || 0), 0);
      const periodCalls = series.reduce((acc, p) => acc + (p.calls || 0), 0);
      ctx.fillStyle = C.ink;
      ctx.font = '700 15px ' + fontSans;
      ctx.fillText(isZh ? '近 15 天载荷拦截与调用趋势' : '15-Day Payload Saved & Calls Trend', PAD + 22, row3Y + 30);
      ctx.fillStyle = C.muted;
      ctx.font = '12px ' + fontSans;
      ctx.fillText(
        isZh
          ? ('周期累计拦截 ' + fmtBytes(periodBytes) + ' (~' + fmtK(Math.round(periodBytes / 4)) + ' tokens) · 共 ' + periodCalls + ' 次')
          : ('Period saved ' + fmtBytes(periodBytes) + ' (~' + fmtK(Math.round(periodBytes / 4)) + ' tokens) · ' + periodCalls + ' calls'),
        PAD + 22,
        row3Y + 49
      );

      // Legend
      const legX = PAD + leftCardW - 22;
      ctx.font = '11.5px ' + fontSans;
      const leg2 = isZh ? '调用次数' : 'Calls';
      const leg1 = isZh ? '拦截载荷' : 'Saved Payload';
      const leg2W = ctx.measureText(leg2).width;
      ctx.fillStyle = C.muted;
      ctx.textAlign = 'right';
      ctx.fillText(leg2, legX, row3Y + 30);
      ctx.beginPath();
      ctx.arc(legX - leg2W - 8, row3Y + 26, 4, 0, Math.PI * 2);
      ctx.fillStyle = C.indigoBar;
      ctx.fill();
      const leg1EndX = legX - leg2W - 24;
      const leg1W = ctx.measureText(leg1).width;
      ctx.fillStyle = C.muted;
      ctx.fillText(leg1, leg1EndX, row3Y + 30);
      ctx.beginPath();
      ctx.arc(leg1EndX - leg1W - 8, row3Y + 26, 4, 0, Math.PI * 2);
      ctx.fillStyle = C.emeraldMid;
      ctx.fill();
      ctx.textAlign = 'left';

      const gx = PAD + 68, gy = row3Y + 70, gw = leftCardW - 96, gh = 160;
      const maxBytes = Math.max(1024, ...series.map((p) => p.savedBytes || 0));
      const maxCalls = Math.max(1, ...series.map((p) => p.calls || 0));
      [0, 0.5, 1].forEach((ratio) => {
        const yy = gy + gh - ratio * gh;
        ctx.beginPath();
        ctx.moveTo(gx, yy);
        ctx.lineTo(gx + gw, yy);
        ctx.strokeStyle = C.grid;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = C.subtle;
        ctx.font = '10.5px ' + fontMono;
        ctx.textAlign = 'right';
        ctx.fillText(ratio === 0 ? '0' : fmtBytes(maxBytes * ratio), gx - 10, yy + 4);
        ctx.textAlign = 'left';
      });

      const stepX = gw / Math.max(1, series.length);
      const trendBarW = Math.max(10, Math.min(24, stepX * 0.48));
      const linePts = [];
      series.forEach((p, idx) => {
        const cx = gx + stepX * idx + stepX / 2;
        const callsH = ((p.calls || 0) / maxCalls) * (gh * 0.72);
        if (callsH > 0) {
          roundRectPath(ctx, cx - trendBarW / 2, gy + gh - callsH, trendBarW, callsH, 4);
          ctx.fillStyle = C.indigoBar;
          ctx.fill();
        }
        if ((p.savedBytes || 0) > 0) {
          const py = gy + gh - ((p.savedBytes || 0) / maxBytes) * gh;
          linePts.push({ x: cx, y: py });
        }
        if (idx % 3 === 0 || idx === series.length - 1) {
          ctx.fillStyle = C.subtle;
          ctx.font = '10px ' + fontMono;
          ctx.textAlign = 'center';
          ctx.fillText(p.label, cx, gy + gh + 18);
          ctx.textAlign = 'left';
        }
      });

      if (linePts.length > 0) {
        if (linePts.length > 1) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(linePts[0].x, gy + gh);
          linePts.forEach((pt) => ctx.lineTo(pt.x, pt.y));
          ctx.lineTo(linePts[linePts.length - 1].x, gy + gh);
          ctx.closePath();
          const areaG = ctx.createLinearGradient(0, gy, 0, gy + gh);
          areaG.addColorStop(0, isDark ? 'rgba(52, 211, 153, 0.22)' : 'rgba(16, 185, 129, 0.18)');
          areaG.addColorStop(1, 'rgba(16, 185, 129, 0.01)');
          ctx.fillStyle = areaG;
          ctx.fill();
          ctx.restore();

          ctx.beginPath();
          linePts.forEach((pt, idx) => { if (idx === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
          ctx.strokeStyle = C.lineGreen;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
        linePts.forEach((pt) => {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fillStyle = C.dotFill;
          ctx.fill();
          ctx.strokeStyle = C.lineGreen;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        });
      }

      // Row 3 Right: Payload Interception Ring Card (3-layer mode only; in 2-layer mode it lives in Row 1 Slot 4)
      if (decisionOn) {
      const rx = PAD + leftCardW + GAP;
      drawGlassCard(rx, row3Y, rightCardW, row3H, 16);
      ctx.fillStyle = C.muted;
      ctx.font = '600 13px ' + fontSans;
      ctx.fillText(isZh ? '拦截页面载荷' : 'Payload Intercepted', rx + 20, row3Y + 30);
      ctx.fillStyle = C.subtle;
      ctx.font = '500 10.5px ' + fontMono;
      ctx.textAlign = 'right';
      ctx.fillText('PAYLOAD', rx + rightCardW - 20, row3Y + 29);
      ctx.textAlign = 'left';

      ctx.fillStyle = C.ink;
      ctx.font = '700 34px ' + fontMono;
      ctx.fillText(s.payloadReductionPct.toFixed(1) + '%', rx + 20, row3Y + 132);
      ctx.fillStyle = C.greenPillText;
      ctx.font = '600 13px ' + fontSans;
      ctx.fillText(L.kpiSavedBytes(fmtBytes(s.totalSavedBytes)), rx + 20, row3Y + 158);

      // Donut ring
      const ringCx = rx + rightCardW - 76;
      const ringCy = row3Y + 134;
      const ringR = 48;
      ctx.beginPath();
      ctx.arc(ringCx, ringCy, ringR, 0, Math.PI * 2);
      ctx.strokeStyle = C.track;
      ctx.lineWidth = 10;
      ctx.stroke();
      const ringPct = Math.max(0, Math.min(100, s.payloadReductionPct)) / 100;
      ctx.beginPath();
      ctx.arc(ringCx, ringCy, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ringPct);
      ctx.strokeStyle = C.emeraldMid;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.fillStyle = C.ink;
      ctx.font = '700 21px ' + fontMono;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(Math.round(s.payloadReductionPct) + '%', ringCx, ringCy + 1);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';

      // Compact bottom summary inside right card
      ctx.beginPath();
      ctx.moveTo(rx + 20, row3Y + row3H - 48);
      ctx.lineTo(rx + rightCardW - 20, row3Y + row3H - 48);
      ctx.strokeStyle = C.divider;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = C.muted;
      ctx.font = '12px ' + fontMono;
      ctx.fillText(fmtBytes(s.totalRawSnapshotBytes) + ' → ' + fmtBytes(s.totalReturnedBytes), rx + 20, row3Y + row3H - 22);
      ctx.fillStyle = C.greenPillText;
      ctx.font = '600 12px ' + fontSans;
      ctx.textAlign = 'right';
      ctx.fillText((isZh ? '确定性直通 ' : 'Fast ') + s.deterministicRatePct.toFixed(0) + '%', rx + rightCardW - 20, row3Y + row3H - 22);
      ctx.textAlign = 'left';
      }

      // ===== FOOTER (Left: local privacy note | Right: GitHub URL) =====
      const footY = H - 24;
      ctx.fillStyle = C.subtle;
      ctx.font = '12px ' + fontSans;
      ctx.fillText(
        (isZh ? '由 AirBrowse 本地统计生成（零隐私正文落盘）· ' : 'Generated locally by AirBrowse (zero page content stored) · ') +
          new Date().toISOString().slice(0, 10),
        PAD,
        footY
      );
      const ghDisplay = (ABOUT_LINKS.githubRepo || 'https://github.com/aquelity/AirBrowse').replace('https://', '').replace('http://', '');
      ctx.fillStyle = C.ink;
      ctx.font = '600 12.5px ' + fontMono;
      ctx.textAlign = 'right';
      ctx.fillText('GitHub · ' + ghDisplay, W - PAD, footY);
      ctx.textAlign = 'left';

      canvas.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'airbrowse-savings-' + new Date().toISOString().slice(0, 10) + '.png';
        a.click();
        URL.revokeObjectURL(a.href);
        showToast(t().toastExportedPng, 'ok');
      }, 'image/png');
    }

    document.getElementById('tab-dashboard').onclick = () => switchTab('dashboard');
    document.getElementById('tab-settings').onclick = () => switchTab('settings');
    document.getElementById('tab-mcp').onclick = () => switchTab('mcp');
    document.getElementById('tab-system').onclick = () => switchTab('system');
    document.getElementById('btn-goto-settings').onclick = () => switchTab('settings');
    document.getElementById('btn-empty-setup').onclick = () => {
      const target = document.getElementById('btn-empty-setup').dataset.target || 'settings';
      switchTab(target);
    };
    document.getElementById('btn-empty-refresh').onclick = () => loadStatsData();
    document.getElementById('btn-theme').onclick = async () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = theme;
      try { localStorage.setItem('airbrowse_theme', theme); } catch (_) {}
      updateThemeButton();
      renderDashboard();
      try {
        const updated = await api('/api/config', { method: 'POST', body: JSON.stringify({ patch: { ui: { theme } } }) });
        serverConfig = updated;
        observedRevision = updated.revision;
      } catch (_) {}
    };
    document.getElementById('btn-lang').onclick = async () => {
      lang = lang === 'zh-CN' ? 'en' : 'zh-CN';
      applyStaticLabels();
      renderDashboard();
      renderMcpSnippet();
      renderRulesSnippet();
      renderAgentsList();
      renderAboutAndProducts();
      loadMoreProducts(lang);
      if (activeTab === 'system') loadFeedbackConfig(false);
      updateKeyHint();
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            expectedRevision: observedRevision,
            patch: { ui: { lang } },
          }),
        });
        serverConfig = updated;
        observedRevision = updated.revision;
      } catch (_) {}
    };
    document.getElementById('btn-copy-reopen').onclick = async () => {
      await navigator.clipboard.writeText('airbrowse start').catch(() => {});
      const btn = document.getElementById('btn-copy-reopen');
      btn.textContent = t().copiedInline;
      btn.classList.add('btn-copied');
      setTimeout(() => {
        btn.textContent = 'airbrowse start';
        btn.classList.remove('btn-copied');
      }, 1800);
    };
    document.querySelectorAll('#window-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        currentWindow = btn.dataset.window;
        document.querySelectorAll('#window-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        loadStatsData();
      };
    });
    document.querySelectorAll('#trend-mode-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        trendMode = btn.dataset.mode;
        document.querySelectorAll('#trend-mode-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderTrendChart();
      };
    });
    document.querySelectorAll('#trend-days-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        trendDays = Number(btn.dataset.days);
        document.querySelectorAll('#trend-days-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderTrendChart();
      };
    });
    document.querySelectorAll('#breakdown-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        breakdownDim = btn.dataset.dim;
        document.querySelectorAll('#breakdown-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderBreakdownTable();
      };
    });
    const SETTINGS_ANCHOR_IDS = ['sec-provider-card', 'sec-browser-card', 'sec-tuning-card'];
    let settingsAnchorLockUntil = 0;
    let settingsScrollTicking = false;
    function setActiveSettingsAnchor(targetId) {
      document.querySelectorAll('#settings-anchor-control .seg-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.target === targetId);
      });
    }
    function syncSettingsAnchorOnScroll() {
      if (activeTab !== 'settings' || Date.now() < settingsAnchorLockUntil) return;
      const atBottom = (window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 24);
      if (atBottom) {
        setActiveSettingsAnchor(SETTINGS_ANCHOR_IDS[SETTINGS_ANCHOR_IDS.length - 1]);
        return;
      }
      let currentId = SETTINGS_ANCHOR_IDS[0];
      for (const id of SETTINGS_ANCHOR_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 150) {
          currentId = id;
        }
      }
      setActiveSettingsAnchor(currentId);
    }
    window.addEventListener('scroll', () => {
      if (activeTab !== 'settings' || settingsScrollTicking) return;
      settingsScrollTicking = true;
      requestAnimationFrame(() => {
        settingsScrollTicking = false;
        syncSettingsAnchorOnScroll();
      });
    }, { passive: true });
    document.querySelectorAll('#settings-anchor-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        const targetId = btn.dataset.target;
        settingsAnchorLockUntil = Date.now() + 650;
        setActiveSettingsAnchor(targetId);
        if (targetId === 'sec-tuning-card') {
          document.getElementById('tuning-details').open = true;
        }
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    });
    document.querySelectorAll('#mcp-client-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        mcpClientPreset = btn.dataset.client;
        document.querySelectorAll('#mcp-client-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderMcpSnippet();
      };
    });
    document.getElementById('btn-refresh').onclick = () => loadStatsData();
    document.getElementById('btn-export-png').onclick = () => {
      exportShareCardPng();
      const btn = document.getElementById('btn-export-png');
      btn.textContent = t().exportedInline;
      btn.classList.add('btn-copied');
      setTimeout(() => {
        btn.textContent = t().exportPng;
        btn.classList.remove('btn-copied');
      }, 2000);
    };
    document.getElementById('btn-reset-stats').onclick = () => {
      document.getElementById('reset-stats-done').classList.add('hidden');
      document.getElementById('btn-reset-stats').classList.add('hidden');
      document.getElementById('reset-stats-confirm-box').classList.remove('hidden');
    };
    document.getElementById('btn-reset-stats-cancel').onclick = () => {
      document.getElementById('reset-stats-confirm-box').classList.add('hidden');
      document.getElementById('btn-reset-stats').classList.remove('hidden');
    };
    document.getElementById('btn-reset-stats-confirm').onclick = async () => {
      await api('/api/stats/reset', { method: 'POST' });
      document.getElementById('reset-stats-confirm-box').classList.add('hidden');
      document.getElementById('btn-reset-stats').classList.remove('hidden');
      const doneEl = document.getElementById('reset-stats-done');
      doneEl.textContent = t().toastResetOk;
      doneEl.classList.remove('hidden');
      setTimeout(() => doneEl.classList.add('hidden'), 3200);
      await loadStatsData(false);
    };

    async function triggerDesktopInstall(onSuccess, onError) {
      try {
        const res = await api('/api/desktop/install', { method: 'POST' });
        onSuccess(res);
      } catch (err) {
        onError(err);
      }
    }
    document.getElementById('btn-install-desktop').onclick = () => {
      const resEl = document.getElementById('desktop-install-result');
      triggerDesktopInstall(
        (res) => {
          resEl.className = 'badge badge-green';
          resEl.textContent = t().desktopInstalled(res.label);
          resEl.classList.remove('hidden');
        },
        (err) => {
          resEl.className = 'badge badge-amber';
          resEl.textContent = err.message;
          resEl.classList.remove('hidden');
        }
      );
    };
    document.getElementById('btn-mcp-goto-key').onclick = () => {
      switchTab('settings');
      setTimeout(() => {
        const keyInput = document.getElementById('inp-api-key');
        if (keyInput) keyInput.focus();
      }, 60);
    };
    const btnMcpDisable = document.getElementById('btn-mcp-disable-decision');
    if (btnMcpDisable) {
      btnMcpDisable.onclick = async () => {
        btnMcpDisable.disabled = true;
        try {
          await disableDecisionAndRefresh();
        } catch (err) {
          showToast(err.message, 'warn');
        } finally {
          btnMcpDisable.disabled = false;
        }
      };
    }
    document.getElementById('btn-dismiss-console-notice').onclick = async () => {
      const noticeEl = document.getElementById('console-notice');
      if (noticeEl) noticeEl.classList.add('hidden');
      try { localStorage.setItem('airbrowse_console_notice_dismissed', '1'); } catch (_) {}
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            patch: { ui: { dismissedConsoleNotice: true } },
          }),
        });
        serverConfig = updated;
        observedRevision = updated.revision;
      } catch (_) {}
    };
    document.getElementById('btn-dismiss-settings-notice').onclick = async () => {
      const noticeEl = document.getElementById('settings-notice');
      if (noticeEl) noticeEl.classList.add('hidden');
      try { localStorage.setItem('airbrowse_settings_notice_dismissed', '1'); } catch (_) {}
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            patch: { ui: { dismissedSettingsNotice: true } },
          }),
        });
        serverConfig = updated;
        observedRevision = updated.revision;
      } catch (_) {}
    };
    async function saveSystemUiSetting() {
      const badge = document.getElementById('system-save-status');
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            expectedRevision: observedRevision,
            patch: {
              ui: {
                statsEnabled: document.getElementById('inp-stats-enabled').checked,
                recordDomain: document.getElementById('inp-record-domain').checked,
              },
            },
          }),
        });
        serverConfig = updated;
        observedRevision = updated.revision;
        if (badge) {
          badge.className = 'badge badge-green';
          badge.textContent = t().toastSaved;
          badge.classList.remove('hidden');
          setTimeout(() => badge.classList.add('hidden'), 2600);
        }
      } catch (err) {
        if (badge) {
          badge.className = 'badge badge-amber';
          badge.textContent = err.message;
          badge.classList.remove('hidden');
        }
      }
    }
    ['inp-stats-enabled', 'inp-record-domain'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', () => saveSystemUiSetting());
    });

    let pendingImportContent = '';
    let pendingImportMode = 'append';
    document.getElementById('btn-export-stats').onclick = async () => {
      const res = await fetch('/api/stats/export', { headers: { 'X-AirBrowse-Token': TOKEN } });
      if (!res.ok) return;
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'airbrowse-events-' + new Date().toISOString().slice(0, 10) + '.jsonl';
      a.click();
      URL.revokeObjectURL(a.href);
      const btn = document.getElementById('btn-export-stats');
      btn.textContent = t().exportedStatsInline;
      btn.classList.add('btn-copied');
      setTimeout(() => {
        btn.textContent = t().btnExportStats;
        btn.classList.remove('btn-copied');
      }, 2000);
    };
    document.getElementById('btn-import-stats').onclick = () => {
      document.getElementById('sync-stats-result').classList.add('hidden');
      const inp = document.getElementById('inp-import-stats-file');
      inp.value = '';
      inp.click();
    };
    document.getElementById('inp-import-stats-file').onchange = async (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      pendingImportContent = await file.text();
      pendingImportMode = 'append';
      document.getElementById('import-file-name').textContent = file.name;
      document.querySelectorAll('#import-mode-control .seg-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.importMode === 'append');
      });
      document.getElementById('import-replace-warn').classList.add('hidden');
      document.getElementById('btn-import-confirm').className = 'btn btn-primary';
      document.getElementById('import-stats-panel').classList.remove('hidden');
    };
    document.querySelectorAll('#import-mode-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        pendingImportMode = btn.dataset.importMode;
        document.querySelectorAll('#import-mode-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        const isReplace = pendingImportMode === 'replace';
        document.getElementById('import-replace-warn').classList.toggle('hidden', !isReplace);
        document.getElementById('btn-import-confirm').className = isReplace ? 'btn btn-danger-solid' : 'btn btn-primary';
      };
    });
    document.getElementById('btn-import-cancel').onclick = () => {
      pendingImportContent = '';
      document.getElementById('import-stats-panel').classList.add('hidden');
    };
    document.getElementById('btn-import-confirm').onclick = async () => {
      const resBadge = document.getElementById('sync-stats-result');
      try {
        const result = await api('/api/stats/import', {
          method: 'POST',
          body: JSON.stringify({ mode: pendingImportMode, content: pendingImportContent }),
        });
        document.getElementById('import-stats-panel').classList.add('hidden');
        pendingImportContent = '';
        resBadge.className = 'badge badge-green';
        resBadge.textContent = result.mode === 'replace'
          ? t().importResultReplace(result.importedCount, result.skippedDuplicateCount)
          : t().importResultAppend(result.importedCount, result.skippedDuplicateCount, result.totalCount);
        resBadge.classList.remove('hidden');
        await loadStatsData(false);
      } catch (err) {
        resBadge.className = 'badge badge-amber';
        resBadge.textContent = err.message;
        resBadge.classList.remove('hidden');
      }
    };

    function syncKeyActionButtons() {
      const inp = document.getElementById('inp-api-key');
      const hasVal = Boolean(inp && inp.value.trim().length > 0);
      document.getElementById('btn-confirm-key').classList.toggle('hidden', !hasVal);
      document.getElementById('btn-cancel-key').classList.toggle('hidden', !hasVal);
    }
    const inpDecToggle = document.getElementById('inp-decision-enabled');
    if (inpDecToggle) {
      inpDecToggle.addEventListener('change', () => {
        syncDecisionUiState();
        setDirty(true);
      });
    }
    document.getElementById('prov-google').onclick = () => selectProviderCard('google', true);
    document.getElementById('prov-system-one').onclick = () => selectProviderCard('system-one', true);
    document.getElementById('inp-api-key').addEventListener('input', () => syncKeyActionButtons());
    document.getElementById('inp-api-key').addEventListener('keydown', (ev) => {
      const hasVal = document.getElementById('inp-api-key').value.trim().length > 0;
      if (!hasVal) return;
      if (ev.key === 'Enter') {
        ev.preventDefault();
        document.getElementById('btn-confirm-key').click();
      } else if (ev.key === 'Escape') {
        ev.preventDefault();
        document.getElementById('btn-cancel-key').click();
      }
    });
    document.getElementById('btn-cancel-key').onclick = () => {
      document.getElementById('inp-api-key').value = '';
      syncKeyActionButtons();
    };
    document.getElementById('btn-confirm-key').onclick = async () => {
      const inp = document.getElementById('inp-api-key');
      const rawKey = inp.value.trim();
      if (!rawKey) return;
      const confirmBtn = document.getElementById('btn-confirm-key');
      const cancelBtn = document.getElementById('btn-cancel-key');
      const prov = getSelectedProvider();
      const keys = prov === 'google' ? { geminiApiKey: rawKey } : { jevApiKey: rawKey };
      confirmBtn.disabled = true;
      cancelBtn.disabled = true;
      confirmBtn.textContent = t().savingKey;
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            expectedRevision: observedRevision,
            patch: { provider: prov, keys },
          }),
        });
        serverConfig = updated;
        observedRevision = updated.revision;
        document.getElementById('cfg-meta-path').textContent = '~/.airbrowse/config.json · Revision #' + updated.revision;
        inp.value = '';
        syncKeyActionButtons();
        updateKeyHint();
        await loadStatsData(false);
        setInlineSaveStatus(t().keySavedInline, 'ok');
      } catch (err) {
        if (err.status === 409) {
          setInlineSaveStatus(t().toastExternalChange, 'warn', t().toastSyncBtn, () => loadConfigData(true));
        } else {
          setInlineSaveStatus(err.message, 'warn');
        }
      } finally {
        confirmBtn.disabled = false;
        cancelBtn.disabled = false;
        confirmBtn.textContent = t().confirmKey;
      }
    };
    document.querySelectorAll('#view-settings input, #view-settings select').forEach((el) => {
      if (el.id === 'inp-api-key') return;
      el.addEventListener('change', () => setDirty(true));
      el.addEventListener('input', () => setDirty(true));
    });
    TUNE_KEYS.forEach((k) => {
      const numEl = document.getElementById('inp-' + k);
      const rngEl = document.getElementById('rng-' + k);
      if (!numEl || !rngEl) return;
      rngEl.addEventListener('input', () => {
        numEl.value = rngEl.value;
        syncSliderTrack(rngEl);
        setDirty(true);
      });
      numEl.addEventListener('input', () => {
        const v = Number(numEl.value);
        if (!Number.isNaN(v)) {
          const min = Number(rngEl.min);
          const max = Number(rngEl.max);
          rngEl.value = String(Math.min(max, Math.max(min, v)));
          syncSliderTrack(rngEl);
        }
        setDirty(true);
      });
    });
    document.getElementById('btn-discard').onclick = () => { if (serverConfig) populateSettingsForm(serverConfig); };
    document.getElementById('btn-reset-tuning').onclick = () => {
      const defs = { maxDistillTokens: 3000, maxCandidates: 60, minConfidence: 0.65, minMargin: 0.15, defaultMaxSteps: 10, decisionTimeoutMs: 10000, actionTimeoutMs: 8000 };
      Object.entries(defs).forEach(([k, v]) => {
        document.getElementById('inp-' + k).value = v;
        const rng = document.getElementById('rng-' + k);
        if (rng) { rng.value = v; syncSliderTrack(rng); }
      });
      setDirty(true);
    };
    document.getElementById('btn-copy-mcp').onclick = async () => {
      const text = document.getElementById('mcp-snippet-code').textContent || '';
      await navigator.clipboard.writeText(text);
      const btn = document.getElementById('btn-copy-mcp');
      btn.textContent = t().copiedInline;
      btn.classList.add('btn-copied');
      setTimeout(() => {
        btn.textContent = t().copyMcp;
        btn.classList.remove('btn-copied');
      }, 2000);
    };
    document.getElementById('btn-copy-rules').onclick = async () => {
      const text = document.getElementById('mcp-rules-code').textContent || '';
      await navigator.clipboard.writeText(text);
      const btn = document.getElementById('btn-copy-rules');
      btn.textContent = t().copiedInline;
      btn.classList.add('btn-copied');
      setTimeout(() => {
        btn.textContent = t().copyRules;
        btn.classList.remove('btn-copied');
      }, 2000);
    };
    document.getElementById('btn-test-conn').onclick = async () => {
      const btn = document.getElementById('btn-test-conn');
      const badge = document.getElementById('test-conn-result');
      btn.disabled = true;
      btn.textContent = t().testingConn;
      badge.classList.add('hidden');
      try {
        const prov = getSelectedProvider();
        const res = await api('/api/test-connection', {
          method: 'POST',
          body: JSON.stringify({
            provider: prov,
            model: document.getElementById('inp-model').value.trim(),
            baseUrl: document.getElementById('inp-base-url').value.trim(),
            apiKey: document.getElementById('inp-api-key').value.trim() || undefined,
          }),
        });
        badge.className = 'badge badge-green';
        badge.textContent = t().testOk(res.latencyMs, res.inputTokens);
      } catch (err) {
        badge.className = 'badge badge-amber';
        badge.textContent = err.message;
      } finally {
        btn.disabled = false;
        btn.textContent = t().testConn;
      }
    };
    document.getElementById('btn-clear-proxy').onclick = async () => {
      try {
        const updated = await api('/api/config', { method: 'POST', body: JSON.stringify({ patch: { network: { proxy: '' } } }) });
        populateSettingsForm(updated);
        await loadStatsData(false);
        showToast(t().toastSaved, 'ok');
      } catch (err) {
        showToast(err.message, 'warn');
      }
    };
    document.getElementById('btn-save-config').onclick = async () => {
      const prov = getSelectedProvider();
      const rawKey = document.getElementById('inp-api-key').value.trim();
      const keys = {};
      if (rawKey) {
        if (prov === 'google') keys.geminiApiKey = rawKey;
        else keys.jevApiKey = rawKey;
      }
      const proxyVal = document.getElementById('inp-proxy').value.trim();
      const payload = {
        expectedRevision: observedRevision,
        patch: {
          decisionEnabled: document.getElementById('inp-decision-enabled').checked,
          provider: prov,
          model: document.getElementById('inp-model').value.trim(),
          baseUrl: document.getElementById('inp-base-url').value.trim(),
          keys,
          browser: {
            channel: document.getElementById('inp-channel').value,
            headless: !document.getElementById('inp-headed').checked,
            keepOpenOnExit: document.getElementById('inp-keep-open').checked,
            profileDir: document.getElementById('inp-profile-dir').value.trim(),
            cdpUrl: document.getElementById('inp-cdp-url').value.trim(),
          },
          ...(proxyVal ? { network: { proxy: proxyVal } } : {}),
          ui: {
            statsEnabled: document.getElementById('inp-stats-enabled').checked,
            recordDomain: document.getElementById('inp-record-domain').checked,
          },
          tuning: {
            maxDistillTokens: Number(document.getElementById('inp-maxDistillTokens').value),
            maxCandidates: Number(document.getElementById('inp-maxCandidates').value),
            minConfidence: Number(document.getElementById('inp-minConfidence').value),
            minMargin: Number(document.getElementById('inp-minMargin').value),
            defaultMaxSteps: Number(document.getElementById('inp-defaultMaxSteps').value),
            decisionTimeoutMs: Number(document.getElementById('inp-decisionTimeoutMs').value),
            actionTimeoutMs: Number(document.getElementById('inp-actionTimeoutMs').value),
          },
        },
      };
      try {
        const updated = await api('/api/config', { method: 'POST', body: JSON.stringify(payload) });
        populateSettingsForm(updated);
        await loadStatsData(false);
        showToast(t().toastSaved, 'ok');
      } catch (err) {
        if (err.status === 409) {
          setInlineSaveStatus(t().toastExternalChange, 'warn', t().toastSyncBtn, () => loadConfigData(true));
        } else {
          setInlineSaveStatus(err.message, 'warn');
        }
      }
    };

    const UPDATE_DISMISS_KEY = 'airbrowse_dismissed_update_version';
    let updateState = { checking: false, upgrading: false, upgradedTo: null, info: null };

    function renderUpdateUi() {
      const L = t();
      const banner = document.getElementById('update-banner');
      const bannerTitle = document.getElementById('lbl-update-banner-title');
      const bannerDesc = document.getElementById('lbl-update-banner-desc');
      const bannerUpgradeBtn = document.getElementById('btn-banner-upgrade');
      const bannerDismissBtn = document.getElementById('btn-dismiss-update-banner');
      const aboutBtn = document.getElementById('btn-about-upgrade');
      const aboutStatus = document.getElementById('about-update-status');
      if (!banner || !aboutBtn || !aboutStatus) return;

      const info = updateState.info;
      const latest = info && info.latestVersion ? info.latestVersion : '';
      const current = info && info.currentVersion ? info.currentVersion : '${safeVersion}';
      const hasUpdate = Boolean(info && info.hasUpdate && latest && updateState.upgradedTo !== latest);
      let dismissedVer = '';
      try { dismissedVer = localStorage.getItem(UPDATE_DISMISS_KEY) || ''; } catch (_) {}

      bannerDismissBtn.textContent = L.updateBtnDismiss;
      if (hasUpdate && dismissedVer !== latest) {
        banner.classList.remove('hidden');
        bannerTitle.textContent = L.updateBannerTitle.replace('{latest}', latest);
        bannerDesc.textContent = L.updateBannerDesc.replace('{current}', current).replace('{latest}', latest);
        bannerUpgradeBtn.textContent = updateState.upgrading ? L.updateBtnUpgrading : L.updateBtnNow;
        bannerUpgradeBtn.disabled = updateState.upgrading;
      } else {
        banner.classList.add('hidden');
      }

      aboutStatus.classList.remove('is-new', 'is-ok');
      if (updateState.upgradedTo) {
        aboutStatus.textContent = L.updateStatusDone.replace('{latest}', updateState.upgradedTo);
        aboutStatus.classList.add('is-ok');
        aboutStatus.classList.remove('hidden');
      } else if (hasUpdate) {
        aboutStatus.textContent = L.updateStatusNew.replace('{latest}', latest);
        aboutStatus.classList.add('is-new');
        aboutStatus.classList.remove('hidden');
      } else if (info && info.status === 'up_to_date') {
        aboutStatus.textContent = L.updateStatusLatest;
        aboutStatus.classList.add('is-ok');
        aboutStatus.classList.remove('hidden');
      } else {
        aboutStatus.classList.add('hidden');
      }

      if (updateState.upgrading) {
        aboutBtn.textContent = L.updateBtnUpgrading;
        aboutBtn.disabled = true;
        aboutBtn.classList.add('btn-primary');
      } else if (updateState.checking) {
        aboutBtn.textContent = L.updateBtnChecking;
        aboutBtn.disabled = true;
        aboutBtn.classList.remove('btn-primary');
      } else if (hasUpdate) {
        aboutBtn.textContent = L.updateBtnUpgradeTo.replace('{latest}', latest);
        aboutBtn.disabled = false;
        aboutBtn.classList.add('btn-primary');
      } else {
        aboutBtn.textContent = L.updateBtnCheck;
        aboutBtn.disabled = false;
        aboutBtn.classList.remove('btn-primary');
      }
    }

    async function checkAppUpdates(force, notifyIfNone) {
      if (updateState.checking || updateState.upgrading) return null;
      updateState.checking = true;
      renderUpdateUi();
      try {
        const info = await api('/api/update/check' + (force ? '?force=1' : ''));
        updateState.info = info;
        if (notifyIfNone) {
          const L = t();
          if (info.hasUpdate && info.latestVersion) {
            showToast(L.updateBannerTitle.replace('{latest}', info.latestVersion), 'ok');
          } else if (info.status === 'up_to_date') {
            showToast(L.updateToastLatest.replace('{current}', info.currentVersion), 'ok');
          } else {
            showToast(L.updateToastUnavailable, 'warn');
          }
        }
        return info;
      } catch (_) {
        if (notifyIfNone) showToast(t().updateToastUnavailable, 'warn');
        return null;
      } finally {
        updateState.checking = false;
        renderUpdateUi();
      }
    }

    async function triggerAppUpgrade() {
      if (updateState.upgrading) return;
      updateState.upgrading = true;
      renderUpdateUi();
      try {
        const res = await api('/api/update/upgrade', { method: 'POST', body: '{}' });
        if (res && res.ok) {
          const targetVer = (updateState.info && updateState.info.latestVersion) || 'latest';
          updateState.upgradedTo = targetVer;
          showToast(t().updateToastSuccess, 'ok');
        } else {
          const cmd = (res && res.command) || 'npm install -g @aquelity/airbrowse@latest';
          showToast(t().updateToastFail.replace('{cmd}', cmd), 'warn');
        }
      } catch (err) {
        const cmd = (updateState.info && updateState.info.upgradeCommand) || 'npm install -g @aquelity/airbrowse@latest';
        showToast(t().updateToastFail.replace('{cmd}', cmd), 'warn');
      } finally {
        updateState.upgrading = false;
        renderUpdateUi();
      }
    }

    document.getElementById('btn-dismiss-update-banner').onclick = () => {
      const latest = updateState.info && updateState.info.latestVersion;
      if (latest) {
        try { localStorage.setItem(UPDATE_DISMISS_KEY, latest); } catch (_) {}
      }
      renderUpdateUi();
    };
    document.getElementById('btn-banner-upgrade').onclick = () => triggerAppUpgrade();
    document.getElementById('btn-about-upgrade').onclick = async () => {
      const info = updateState.info;
      if (info && info.hasUpdate && info.latestVersion && updateState.upgradedTo !== info.latestVersion) {
        await triggerAppUpgrade();
      } else {
        await checkAppUpdates(true, true);
      }
    };

    document.getElementById('btn-fb-submit').onclick = () => submitFeedback();
    applyStaticLabels();
    renderAboutAndProducts();
    Promise.all([loadStatsData(false), loadConfigData(true)]).catch((err) => showToast(err.message, 'warn'));
    checkAppUpdates(false, false);
    loadMoreProducts(lang);
    window.addEventListener('resize', () => fitHeroTokenSize());
    if (typeof EventSource !== 'undefined') {
      try { new EventSource('/api/events?token=' + encodeURIComponent(TOKEN)); } catch (_) {}
    }
    document.addEventListener('visibilitychange', () => {
      if (isServerStopped) return;
      if (document.visibilityState === 'visible' && activeTab === 'dashboard') {
        loadStatsData(true).catch(() => {});
      }
    });
    setInterval(() => {
      if (isServerStopped || document.visibilityState !== 'visible') return;
      if (activeTab === 'dashboard') loadStatsData(true).catch(() => {});
      if (activeTab === 'settings') loadConfigData(false).catch(() => {});
    }, 4000);
  </script>
</body>
</html>`;
}
