export const DASHBOARD_STYLES = `    :root {
      --lap: 12s;
      --delay: 0s;
      --pct: 0%;
      --sx: 0px;
      --sy: 0px;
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
      overflow-x: clip;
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
    .badge-blue { background: rgba(14, 165, 233, 0.14); color: #0369a1; }
    html[data-theme="dark"] .badge-blue { color: #7dd3fc; }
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
    .outcome-bars { display: flex; flex-direction: column; gap: 13px; margin-top: 12px; }
    .outcome-row { display: flex; flex-direction: column; gap: 6px; }
    .outcome-meta { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 12.5px; }
    .outcome-lbl { display: inline-flex; align-items: center; gap: 7px; color: var(--muted); font-weight: 500; }
    .outcome-val { display: inline-flex; align-items: baseline; gap: 6px; font-family: var(--mono); }
    .outcome-count { font-size: 13.5px; font-weight: 700; color: var(--ink); }
    .outcome-pct { font-size: 11.5px; color: var(--text-3); min-width: 44px; text-align: right; }
    .outcome-track { height: 10px; border-radius: var(--r-pill); background: var(--track); overflow: hidden; }
    .outcome-fill { height: 100%; border-radius: var(--r-pill); transition: width 0.4s cubic-bezier(0.22, 1, 0.36, 1); }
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
    .empty-state { text-align: center; padding: 34px 26px 30px; color: var(--muted); }
    .empty-state h3 { color: var(--ink); margin: 0 0 8px; font-size: 18px; font-weight: 680; letter-spacing: -0.015em; }
    .empty-state p { margin: 0 0 18px; font-size: 13px; }
    .onboarding-steps {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      margin: 22px auto 22px;
      max-width: 920px;
      text-align: left;
    }
    .onboarding-step {
      padding: 14px 16px;
      border-radius: var(--r-md);
      background: var(--inset-bg);
      box-shadow: inset 0 0 0 1px var(--hairline);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 10px;
    }
    .onboarding-step.is-done {
      background: var(--emerald-soft);
      box-shadow: inset 0 0 0 1px rgba(16, 185, 129, 0.28);
    }
    .onboarding-step-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .onboarding-step-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      border-radius: 999px;
      font-family: var(--mono);
      font-size: 11.5px;
      font-weight: 700;
      background: var(--chip);
      color: var(--ink);
      flex-shrink: 0;
    }
    .onboarding-step.is-done .onboarding-step-num { background: var(--emerald); color: #ffffff; }
    .onboarding-step-title { font-size: 13.5px; font-weight: 650; color: var(--ink); margin-top: 6px; }
    .onboarding-step-desc { font-size: 12px; line-height: 1.5; color: var(--muted); margin-top: 4px; }
    @media (max-width: 820px) { .onboarding-steps { grid-template-columns: 1fr; } }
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
      position: relative;
      overflow: hidden;
      background: var(--accent-soft, rgba(14, 165, 233, 0.10));
      box-shadow: inset 0 0 0 1px rgba(14, 165, 233, 0.28);
    }
    .console-notice-update > *:not(.console-notice-progress) {
      position: relative;
      z-index: 1;
    }
    .console-notice-progress {
      position: absolute;
      inset: 0 auto 0 0;
      width: 0%;
      z-index: 0;
      pointer-events: none;
      opacity: 0;
      background: linear-gradient(90deg, rgba(5, 150, 105, 0.12) 0%, rgba(16, 185, 129, 0.24) 100%);
      transition: width 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease;
    }
    html[data-theme="dark"] .console-notice-progress {
      background: linear-gradient(90deg, rgba(228, 199, 143, 0.12) 0%, rgba(228, 199, 143, 0.26) 100%);
    }
    .console-notice-update.is-upgrading .console-notice-progress {
      opacity: 1;
    }
    .console-notice-update.is-upgrading .console-notice-progress::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.26) 50%, transparent 100%);
      background-size: 200% 100%;
      animation: noticeProgressShimmer 1.8s linear infinite;
    }
    html[data-theme="dark"] .console-notice-update.is-upgrading .console-notice-progress::after {
      background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.14) 50%, transparent 100%);
      background-size: 200% 100%;
    }
    @keyframes noticeProgressShimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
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
    .hero-banner {
      position: relative;
      display: grid;
      grid-template-columns: minmax(255px, 1fr) minmax(0, 3fr);
      padding: 0;
      margin-bottom: 14px;
      overflow: visible;
      background: transparent;
      box-shadow: var(--shadow), inset 0 0 0 1px var(--hairline);
      transition: box-shadow 0.4s ease;
    }
    .hero-banner::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 0;
      background-image:
        radial-gradient(ellipse 320px 210px at 14% 16%, rgba(251, 191, 36, 0.24), rgba(217, 119, 6, 0.08) 50%, transparent 78%),
        linear-gradient(
          90deg,
          #0f172a 0%,
          #181920 14%,
          #211d18 20.5%,
          rgba(42, 37, 32, 0.56) 24.5%,
          rgba(255, 255, 255, 0.74) 28.5%,
          var(--glass-list) 34%,
          var(--glass-list) 100%
        );
    }
    html[data-theme="dark"] .hero-banner {
      box-shadow: var(--shadow), inset 0 0 0 1px rgba(228, 199, 143, 0.22);
    }
    html[data-theme="dark"] .hero-banner::before {
      background-image:
        radial-gradient(ellipse 320px 210px at 14% 16%, rgba(228, 199, 143, 0.26), rgba(214, 140, 100, 0.09) 48%, transparent 76%),
        linear-gradient(
          90deg,
          #0e1017 0%,
          #171513 17%,
          rgba(28, 25, 21, 0.78) 23.5%,
          rgba(255, 255, 255, 0.06) 31%,
          var(--glass-list) 38%,
          var(--glass-list) 100%
        );
    }
    .hero-banner.pulse-update {
      box-shadow: 0 0 0 2px rgba(70, 214, 160, 0.35), 0 12px 34px rgba(16, 185, 129, 0.22), inset 0 0 0 1px rgba(70, 214, 160, 0.65);
    }
    .hero-banner-left {
      position: relative;
      z-index: 2;
      padding: 18px 34px 18px 22px;
      color: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-width: 0;
    }
    .hero-banner-left .info-tip {
      color: rgba(203, 213, 225, 0.85);
      background: rgba(255, 255, 255, 0.14);
    }
    .hero-banner-left .info-tip:hover,
    .hero-banner-left .info-tip:focus-visible {
      color: #ffffff;
      background: rgba(255, 255, 255, 0.24);
    }
    .hero-pillars {
      position: relative;
      z-index: 1;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      align-items: stretch;
      min-width: 0;
    }
    .hero-pillar {
      position: relative;
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-width: 0;
    }
    .hero-pillar:first-child { padding-left: 24px; }
    .hero-pillar + .hero-pillar::before {
      content: "";
      position: absolute;
      left: 0;
      top: 18px;
      bottom: 18px;
      width: 1px;
      background: var(--line);
    }
    .pillar-main-ring {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin: 4px 0 8px;
    }
    .pillar-split-bar {
      height: 7px;
      border-radius: var(--r-pill);
      background: var(--track);
      overflow: hidden;
      display: flex;
      margin: 6px 0 10px;
    }
    .pillar-split-det {
      height: 100%;
      background: var(--emerald);
      transition: width 0.35s ease;
    }
    .pillar-split-ai {
      height: 100%;
      background: #6366f1;
      opacity: 0.72;
      transition: width 0.35s ease;
    }
    .env-bar-card {
      margin-bottom: 14px;
      padding: 14px 20px;
    }
    .env-bar-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 10px;
    }
    .env-bar-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
    }
    .env-bar-item {
      padding: 10px 13px;
      border-radius: var(--r-md);
      background: var(--inset-bg);
      box-shadow: inset 0 0 0 1px var(--hairline);
      min-width: 0;
    }
    .env-bar-k { font-size: 11px; font-weight: 500; color: var(--text-3); margin-bottom: 4px; }
    .env-bar-v {
      font-size: 13px;
      font-weight: 650;
      color: var(--ink);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .guide-wrap {
      max-width: 960px;
      margin: 0 auto;
      padding-bottom: 48px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .guide-card { padding: 24px 28px; }
    .guide-hero-title { margin: 0 0 8px; font-size: 20px; font-weight: 700; letter-spacing: -0.015em; }
    .guide-sec-title { margin: 0 0 14px; font-size: 16.5px; font-weight: 700; color: var(--ink); display: flex; align-items: center; gap: 8px; }
    .guide-sub-title { margin: 18px 0 8px; font-size: 14.5px; font-weight: 650; color: var(--ink); }
    .guide-sub-title:first-of-type { margin-top: 4px; }
    .guide-p { margin: 0 0 12px; font-size: 13.5px; line-height: 1.65; color: var(--muted); }
    .guide-p strong, .guide-ol strong, .guide-callout strong { color: var(--ink); font-weight: 650; }
    .guide-p code, .guide-sub-title code, .guide-callout code { font-family: var(--mono); font-size: 12px; padding: 1px 6px; border-radius: 6px; background: var(--chip); color: var(--ink); }
    .guide-ol { margin: 0 0 14px; padding-left: 20px; font-size: 13.5px; line-height: 1.7; color: var(--muted); }
    .guide-ol li + li { margin-top: 5px; }
    .guide-main-title {
      margin: 8px 0 4px;
      text-align: center;
      font-size: 28px;
      font-weight: 750;
      letter-spacing: -0.02em;
      color: var(--ink);
      line-height: 1.3;
    }
    .guide-media { margin: 14px 0 4px; padding: 0; border-radius: 0; background: transparent; box-shadow: none; text-align: center; }
    .guide-media img { display: block; width: 100%; max-width: 880px; height: auto; margin: 0 auto; border-radius: var(--r-md); }
    .guide-callout { margin-top: 14px; padding: 11px 14px; border-radius: var(--r-md); background: var(--inset-bg); box-shadow: inset 0 0 0 1px var(--hairline); font-size: 12.5px; line-height: 1.6; color: var(--muted); }
    .guide-tech-item { padding-top: 18px; margin-top: 18px; border-top: 1px solid var(--line); }
    .guide-tech-item:first-of-type { padding-top: 0; margin-top: 6px; border-top: 0; }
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
      margin: 14px 0 12px;
      min-height: 46px;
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
    .trend-card-full { margin-bottom: 14px; }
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
    .flow-pipeline {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 26px minmax(0, 1.18fr) 26px minmax(0, 1fr);
      gap: 6px;
      align-items: stretch;
      margin-top: 12px;
    }
    .flow-stage {
      padding: 14px 16px;
      border-radius: var(--r-lg);
      background: var(--inset-bg);
      box-shadow: inset 0 0 0 1px var(--hairline);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 12px;
      min-width: 0;
    }
    .flow-stage.is-final {
      background: linear-gradient(155deg, var(--emerald-soft) 0%, var(--inset-bg) 72%);
      box-shadow: inset 0 0 0 1px rgba(16, 185, 129, 0.24);
    }
    .flow-arrow {
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--emerald);
      opacity: 0.78;
    }
    .flow-arrow svg { width: 20px; height: 20px; display: block; flex-shrink: 0; }
    .flow-step-head {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }
    .flow-step-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 20px;
      padding: 0 7px;
      border-radius: var(--r-pill);
      background: var(--emerald-soft);
      color: var(--emerald-ink);
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 700;
      flex-shrink: 0;
    }
    .flow-step-title {
      font-size: 13.5px;
      font-weight: 650;
      color: var(--ink);
      letter-spacing: -0.01em;
    }
    .flow-step-desc {
      font-size: 11.5px;
      line-height: 1.45;
      color: var(--text-3);
      margin: 0;
    }
    .flow-body {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
    }
    .flow-bar-group {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .flow-bar-meta {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      font-size: 12px;
    }
    .flow-bar-lbl { color: var(--muted); font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .flow-bar-val { font-family: var(--mono); font-weight: 700; color: var(--ink); white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; }
    .flow-bar-track {
      height: 8px;
      border-radius: var(--r-pill);
      background: var(--track);
      overflow: hidden;
      display: flex;
    }
    .flow-bar-fill {
      height: 100%;
      border-radius: var(--r-pill);
      transition: width 0.4s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .flow-bar-fill.is-base { background: var(--text-3); opacity: 0.42; }
    .flow-bar-fill.is-green { background: var(--emerald); }
    .flow-bar-fill.is-ai { background: #6366f1; opacity: 0.78; border-radius: 0; }
    .flow-bar-fill.is-warn { background: var(--amber); opacity: 0.85; border-radius: 0; }
    .flow-bar-track.is-split .flow-bar-fill { border-radius: 0; }
    .flow-divider {
      height: 1px;
      background: var(--line);
      margin: 2px 0;
    }
    .flow-route-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .flow-route-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 11.5px;
    }
    .flow-route-k {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--muted);
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .flow-route-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
    .flow-route-v {
      font-family: var(--mono);
      font-weight: 650;
      color: var(--ink);
      white-space: nowrap;
      flex-shrink: 0;
    }
    .flow-route-sub {
      font-weight: 500;
      color: var(--text-3);
      margin-left: 4px;
    }
    .flow-final-hero {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .flow-final-num {
      font-family: var(--mono);
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--ink);
      line-height: 1.1;
    }
    .flow-final-unit {
      font-size: 12px;
      font-weight: 600;
      color: var(--muted);
      margin-left: 4px;
    }
    .flow-callout {
      padding: 7px 10px;
      border-radius: var(--r-sm);
      background: var(--glass-strong);
      box-shadow: inset 0 0 0 1px var(--hairline);
      font-size: 11.5px;
      font-weight: 550;
      color: var(--muted);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      flex-wrap: wrap;
    }
    .flow-callout strong { color: var(--emerald-ink); font-family: var(--mono); font-weight: 700; }
    @media (max-width: 960px) {
      .flow-pipeline { grid-template-columns: 1fr; gap: 8px; }
      .flow-arrow { padding: 2px 0; }
      .flow-arrow svg { transform: rotate(90deg); }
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
    .whats-new-modal-card { max-width: 580px; max-height: min(86vh, 760px); display: flex; flex-direction: column; text-align: left; padding: 28px 28px 24px; }
    .whats-new-head { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; flex-shrink: 0; }
    .whats-new-head .agent-modal-icon { margin: 0; width: 44px; height: 44px; flex-shrink: 0; }
    .whats-new-title-wrap { min-width: 0; flex: 1; }
    .whats-new-ver-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 3px; }
    .whats-new-title { margin: 0; font-size: 18px; font-weight: 680; letter-spacing: -0.015em; color: var(--ink); }
    .whats-new-sub { margin: 0; font-size: 13px; color: var(--muted); }
    .whats-new-list { margin: 0 0 20px; padding: 0 2px 0 0; list-style: none; flex: 1 1 auto; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 11px; }
    .whats-new-item { padding: 12px 14px; border-radius: var(--r-md); background: var(--inset-bg); box-shadow: inset 0 0 0 1px var(--hairline); font-size: 13px; line-height: 1.6; color: var(--ink); }
    .whats-new-tag { display: inline-block; font-weight: 650; color: var(--emerald-ink); margin-right: 4px; }
    @keyframes modalFade { from { opacity: 0; } to { opacity: 1; } }
    @keyframes modalPop { from { opacity: 0; transform: translateY(10px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; transition: none !important; }
    }
    .hero-cost-anchor {
      font-size: 11.5px;
      font-weight: 500;
      color: rgba(253, 230, 138, 0.92);
      background: rgba(251, 191, 36, 0.12);
      box-shadow: inset 0 0 0 1px rgba(251, 191, 36, 0.24);
      border-radius: var(--r-xs);
      padding: 4px 9px;
      margin-top: 2px;
      margin-bottom: 0;
      width: fit-content;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .kpi-label-wrap {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      min-width: 0;
    }
    .info-tip {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 15px;
      height: 15px;
      border-radius: 50%;
      font-size: 10px;
      font-weight: 700;
      line-height: 1;
      color: var(--text-3);
      background: var(--chip);
      cursor: help;
      flex-shrink: 0;
      user-select: none;
      transition: background-color 0.15s ease, color 0.15s ease;
    }
    .info-tip:hover, .info-tip:focus-visible {
      color: var(--ink);
      background: var(--hairline);
    }
    .hero-token-card .info-tip {
      color: rgba(203, 213, 225, 0.85);
      background: rgba(255, 255, 255, 0.12);
    }
    .hero-token-card .info-tip:hover, .hero-token-card .info-tip:focus-visible {
      color: #ffffff;
      background: rgba(255, 255, 255, 0.22);
    }
    .info-tip::after {
      content: attr(data-tip);
      position: absolute;
      top: calc(100% + 7px);
      left: 0;
      width: max-content;
      max-width: 240px;
      padding: 8px 10px;
      border-radius: var(--r-md);
      background: var(--pop-bg);
      color: var(--ink);
      font-family: var(--sans);
      font-size: 11.5px;
      font-weight: 400;
      line-height: 1.5;
      white-space: normal;
      text-align: left;
      box-shadow: var(--shadow-pop), inset 0 0 0 1px var(--hairline);
      opacity: 0;
      pointer-events: none;
      transform: translateY(-2px);
      transition: opacity 0.15s ease, transform 0.15s ease;
      z-index: 40;
    }
    .info-tip:hover::after, .info-tip:focus-visible::after {
      opacity: 1;
      transform: translateY(0);
    }
    .test-conn-detail {
      margin-top: 10px;
      padding: 11px 13px;
      border-radius: var(--r-md);
      background: var(--amber-soft);
      box-shadow: inset 0 0 0 1px rgba(245, 158, 11, 0.28);
      font-size: 12.5px;
      line-height: 1.55;
      color: var(--ink);
    }
    .test-conn-detail-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 4px;
    }
    .test-conn-detail-title {
      font-weight: 650;
      color: var(--amber-ink);
    }
    .test-conn-detail-hint {
      color: var(--muted);
      margin-bottom: 6px;
    }
    .test-conn-detail-raw {
      font-family: var(--mono);
      font-size: 11px;
      color: var(--text-3);
      word-break: break-all;
      padding-top: 6px;
      border-top: 1px dashed var(--line);
    }
    .trace-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; white-space: nowrap; }
    .trace-pill.det { background: rgba(16, 185, 129, 0.12); color: var(--emerald-ink); }
    .trace-pill.ai { background: rgba(99, 102, 241, 0.12); color: #4f46e5; }
    .trace-pill.mix { background: rgba(14, 165, 233, 0.12); color: #0369a1; }
    [data-theme="dark"] .trace-pill.ai { color: #a5b4fc; }
    [data-theme="dark"] .trace-pill.mix { color: #7dd3fc; }
    .trace-status { display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; white-space: nowrap; }
    .trace-status.ok { background: rgba(16, 185, 129, 0.12); color: var(--emerald-ink); }
    .trace-status.warn { background: rgba(245, 158, 11, 0.14); color: #b45309; }
    .trace-status.err { background: rgba(239, 68, 68, 0.13); color: #dc2626; }
    [data-theme="dark"] .trace-status.warn { color: #fbbf24; }
    [data-theme="dark"] .trace-status.err { color: #f87171; }
    .trace-row-expandable { cursor: pointer; transition: background 0.14s ease; }
    .trace-row-expandable:hover td { background: rgba(15, 23, 42, 0.03); }
    [data-theme="dark"] .trace-row-expandable:hover td { background: rgba(255, 255, 255, 0.03); }
    .trace-chevron { display: inline-block; width: 12px; margin-right: 4px; font-size: 10px; color: var(--muted); transition: transform 0.15s ease; }
    .trace-row-expandable.expanded .trace-chevron { transform: rotate(90deg); color: var(--accent, #2563eb); }
    .trace-detail-row td { padding: 4px 12px 14px 12px; border-top: none; background: rgba(15, 23, 42, 0.018); }
    [data-theme="dark"] .trace-detail-row td { background: rgba(255, 255, 255, 0.02); }
    .trace-compare-box { border: 1px solid var(--line, rgba(15, 23, 42, 0.10)); border-radius: 10px; padding: 10px 14px; background: var(--surface, #fff); }
    .trace-compare-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 8px; font-size: 12px; }
    .trace-compare-title { font-weight: 600; color: var(--ink, #0f172a); }
    .trace-compare-summary { font-weight: 600; color: var(--emerald-ink); }
    .trace-compare-bars { display: flex; flex-direction: column; gap: 6px; }
    .trace-compare-line { display: grid; grid-template-columns: 165px 1fr 110px; align-items: center; gap: 10px; font-size: 12px; }
    .trace-compare-lbl { color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .trace-compare-track { height: 8px; border-radius: 999px; background: rgba(148, 163, 184, 0.18); overflow: hidden; }
    .trace-compare-fill { height: 100%; border-radius: 999px; transition: width 0.25s ease; }
    .trace-compare-fill.native { background: rgba(100, 116, 139, 0.55); }
    .trace-compare-fill.airbrowse { background: linear-gradient(90deg, #10b981, #059669); }
    .trace-compare-val { text-align: right; font-weight: 600; color: var(--ink, #0f172a); white-space: nowrap; }
    .trace-compare-meta { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-top: 8px; font-size: 11px; color: var(--muted); }
    @media (max-width: 720px) { .trace-compare-line { grid-template-columns: 120px 1fr 90px; } }
    @media (max-width: 1080px) {
      .hero-banner { grid-template-columns: 1fr; }
      .hero-banner::before {
        background-image:
          radial-gradient(ellipse 320px 180px at 20% 10%, rgba(251, 191, 36, 0.22), transparent 72%),
          linear-gradient(180deg, #0f172a 0%, #1c1917 28%, rgba(42, 37, 32, 0.45) 36%, var(--glass-list) 45%, var(--glass-list) 100%);
      }
      html[data-theme="dark"] .hero-banner::before {
        background-image:
          radial-gradient(ellipse 320px 180px at 20% 10%, rgba(228, 199, 143, 0.24), transparent 72%),
          linear-gradient(180deg, #0e1017 0%, #171513 30%, var(--glass-list) 46%, var(--glass-list) 100%);
      }
      .hero-banner-left { padding: 18px 22px 22px; }
      .hero-pillar:first-child { padding-left: 20px; }
      .env-bar-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 1024px) {
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .two-col { grid-template-columns: 1fr; }
      .topbar-inner { grid-template-columns: auto 1fr auto; }
    }
    @media (max-width: 720px) {
      .hero-pillars { grid-template-columns: 1fr; }
      .hero-pillar + .hero-pillar::before { left: 20px; right: 20px; top: 0; bottom: auto; width: auto; height: 1px; }
      .env-bar-grid { grid-template-columns: 1fr; }
      .guide-card { padding: 18px 16px; }
    }
    @media (max-width: 960px) {
      .topbar-inner {
        height: auto;
        padding: 10px 18px 0;
        grid-template-columns: minmax(0, 1fr) auto;
        grid-template-rows: auto auto;
        row-gap: 6px;
        column-gap: 10px;
      }
      .brand { grid-column: 1; grid-row: 1; min-width: 0; }
      .top-actions { grid-column: 2; grid-row: 1; justify-self: end; flex-wrap: nowrap; }
      .nav-tabs {
        grid-column: 1 / -1;
        grid-row: 2;
        width: 100%;
        height: 42px;
        justify-content: flex-start;
        justify-self: stretch;
        overflow-x: auto;
        scrollbar-width: none;
        border-top: 1px solid var(--line);
      }
      .nav-tabs::-webkit-scrollbar { display: none; }
      .nav-tab { height: 42px; padding: 0 12px; font-size: 13px; flex-shrink: 0; }
      .settings-anchor-bar { position: static; padding: 2px 0 10px; }
    }
    .ext-mode-panel {
      margin: 4px 0 6px;
      padding: 14px 16px;
      border-radius: var(--r-md);
      background: var(--inset-bg);
      box-shadow: inset 0 0 0 1px var(--hairline);
    }
    .ext-panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .ext-panel-status {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .ext-install-box {
      margin-top: 8px;
      padding-top: 12px;
      border-top: 1px solid var(--line);
    }
    .ext-steps {
      margin: 10px 0 12px;
      padding-left: 18px;
      font-size: 12.5px;
      color: var(--muted);
      line-height: 1.65;
    }
    .ext-steps li + li { margin-top: 3px; }
    .ext-panel-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .onb-mode-strip {
      max-width: 920px;
      margin: 0 auto 18px;
      padding: 12px 16px;
      border-radius: var(--r-md);
      background: var(--inset-bg);
      box-shadow: inset 0 0 0 1px var(--hairline);
      text-align: left;
    }
    .onb-mode-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 10px;
    }
    .onb-mode-hint {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--ink);
    }
    .onb-mode-cards {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .onb-mode-cards .provider-card {
      border: 0;
      text-align: left;
      font-family: inherit;
      color: inherit;
    }
    @media (max-width: 640px) {
      .kpi-grid, .provider-grid, .form-grid, .mcp-tool-grid, .onb-mode-cards { grid-template-columns: 1fr; }
      .topbar-inner { padding: 8px 14px 0; row-gap: 6px; column-gap: 8px; }
      .brand-sub { display: none; }
      .top-actions { gap: 6px; }
      .status-pill { padding: 4px 9px; font-size: 11.5px; }
      .btn-pill { padding: 4px 9px; font-size: 11.5px; }
      .toolbar .segmented { max-width: 100%; overflow-x: auto; scrollbar-width: none; }
      .toolbar .segmented::-webkit-scrollbar { display: none; }
      .container { padding: 14px 14px 72px; }
    }

/* === ab-design === */
#tab-dashboard::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M3%203h7v8H3zM14%203h7v5h-7zM3%2015h7v6H3zM14%2012h7v9h-7z%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#tab-settings::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M4%207h5m4%200h7M4%2017h9m4%200h3M9%205h4v4H9zM13%2015h4v4h-4z%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#tab-mcp::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M9%203v5m6-5v5M5%208h14M6%208v3a6%206%200%200%200%2012%200V8M12%2017v4%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#tab-system::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M2%204h20v13H2zM12%2017v4M7%2021h10M6%208l2%202-2%202m5%200h4%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#tab-guide::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M12%206c-3-2-6-2-10-1v14c4-1%207-1%2010%201%203-2%206-2%2010-1V5c-4-1-7-1-10%201v14%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#btn-refresh::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M20%205v5h-5M4%2019v-5h5M20%2010a8.2%208.2%200%200%200-14-4M4%2014a8.2%208.2%200%200%200%2014%204%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#btn-export-png::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M12%2015V3M7%208l5-5%205%205M4%2014v6h16v-6%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#lbl-kpi-payload::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M2%207l10-5%2010%205-10%205zM2%2012l10%205%2010-5M2%2017l10%205%2010-5%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#lbl-kpi-turns::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M4%2010V7a2%202%200%200%201%202-2h14m-4-4%204%204-4%204M20%2014v3a2%202%200%200%201-2%202H4m4-4-4%204%204%204%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#lbl-kpi-fastpath::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M13%202L4%2014h7l-1%208%2010-12h-8z%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#funnel-title::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M3%203h6v6H3zM15%2015h6v6h-6zM9%206h6a3%203%200%200%201%203%203v6M6%209v6a3%203%200%200%200%203%203h6%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#trend-chart-title::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M3%204v16h18M7%2015l4-5%204%202%206-8%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#distill-chart-title::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M3%204v16h18M7%2015l4-5%204%202%206-8%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#lbl-status-title::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M3%2012h5l3-8%204%2016%202-8h4%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#lbl-env-title::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M2%204h20v13H2zM12%2017v4M7%2021h10M6%208l2%202-2%202m5%200h4%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#lbl-table-title::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M4%205h1m4%200h11M4%2012h1m4%200h11M4%2019h1m4%200h11%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
#lbl-trace-title::before{content:"";display:inline-block;vertical-align:-.18em;margin-right:8px;width:1.2em;height:1.2em;flex:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2218%22%20height%3D%2218%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%221.8%22%3E%3Cpath%20d%3D%22M4%204h16v16H4zM8%209l3%203-3%203m5%200h3%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat}
:root{
 --bg:#f2f5f8;--paper:#fff;--ink:#12243a;--muted:#475c72;--text-3:#62748b;
 --accent:#007966;--accent-on:#fff;--accent-soft:#e2f6f0;--emerald:#0baa86;--emerald-ink:#007b64;--emerald-dark:var(--accent);--emerald-soft:#e5f8f2;
 --line:#dee6ed;--hairline:#e1e8ee;--chip:#edf2f6;--track:#e7edf3;--inset-bg:#f5f8fa;--pop-bg:var(--paper);
 --indigo:#687be0;--indigo-ink:#5060b9;--iris-bg:#edf0ff;--base-bar:#b5c3d1;
 --shadow:0 2px 4px #17305304,0 4px 12px #17305303;--shadow-pop:0 12px 32px #0b254621;
 --navy:#091d34;--navy2:#0c3346;--light:#f6fcff;--pale:#c1d6e5;--mint:#69ffdf;--cobalt:#5387ff;--aqua:#02e7bb;--ice:#98f8ff;
 --sheen:#01fcd41f;--glass-edge:#d8faff30;--deep:#081c2c;--signal:#7cf9db;
 --r-xs:6px;--r-sm:8px;--r-md:10px;--r-lg:12px;--r-xl:16px;
 --mono:"SFMono-Regular",Consolas,"Liberation Mono","Microsoft YaHei",monospace;
 --sans:Inter,"Segoe UI Variable","Segoe UI",-apple-system,"PingFang SC","Microsoft YaHei UI","Microsoft YaHei",sans-serif;
}
html[data-theme=dark]{
 --bg:#090f19;--paper:#111c2a;--ink:#edf4ff;--muted:#b1c1d4;--text-3:#91a6bf;--line:#27384b;--hairline:#223346;
 --accent:#49e4bc;--accent-on:#042e27;--accent-soft:#113c39;--emerald:#36dcb1;--emerald-ink:#5fe4c2;--emerald-dark:var(--accent);--emerald-soft:#113934;
 --chip:#1c2c40;--track:#24354b;--inset-bg:#152335;--pop-bg:#192839;--indigo:#879bff;--indigo-ink:#adbbff;--iris-bg:#222e50;--base-bar:#506480;
 --shadow:0 2px 8px #00000013;--shadow-pop:0 14px 36px #00000050;--navy:#0b2034;--navy2:#0a3040;
 --amber:#ffc479;--amber-soft:#382f24;--amber-ink:#ffce88;--danger:#ff8d98;--danger-soft:#402731
}
:root,html[data-theme=dark]{--glass:var(--paper);--glass-list:var(--paper);--glass-strong:var(--paper)}
body,html{background:var(--bg);color:var(--ink);font-family:var(--sans);font-variant-numeric:tabular-nums}
body:before,body:after{display:none}
body{font-size:14px;line-height:1.54;letter-spacing:0}
button,select,input,textarea{font-family:inherit}
button:focus-visible,a:focus-visible,summary:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.num{font-family:var(--sans);font-variant-numeric:tabular-nums}
.topbar{box-shadow:none;background:var(--paper);border-bottom:1px solid var(--line);backdrop-filter:none}
.topbar-inner,.container{width:100%;max-width:1328px;padding-inline:clamp(22px,4.4vw,64px);margin:auto}
.topbar-inner{grid-template-columns:auto 1fr auto;gap:20px;min-height:68px}
.brand-mark,.brand-mark svg{width:36px;height:36px}
.brand{gap:10px}.brand-title{font-size:18px;letter-spacing:-.045em;font-weight:750;line-height:1.25}
.brand-sub{font-size:11px;color:var(--text-3);margin-top:2px;letter-spacing:.012em}
.brand-ver{font:10px var(--mono);letter-spacing:0;background:var(--chip);padding:3px 5px;color:var(--muted);border-radius:5px}
.nav-tabs{height:68px;gap:4px}
.nav-tab{font-size:14px;padding:0 13px;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;color:var(--muted);transition:color .18s}
.nav-tab.active,.nav-tab:hover{color:var(--accent)}
.nav-tab.active:after{height:3px;border-radius:4px 4px 0 0;bottom:0;left:10px;right:10px}
.status-pill{background:var(--emerald-soft);color:var(--emerald-ink);padding:6px 11px;border-radius:20px;font-weight:550;font-size:12px}
.top-actions{gap:7px}
.btn,.console-notice .btn{border:1px solid var(--line);box-shadow:0 1px 2px var(--line);background:var(--paper);font-size:13px;min-height:34px;border-radius:9px;padding:7px 13px;font-weight:550;color:var(--ink);line-height:1.3;justify-content:center}
.btn:hover{background:var(--inset-bg);border-color:var(--base-bar)}
.btn.btn-primary{background:var(--accent);color:var(--accent-on);border-color:transparent;box-shadow:0 2px 6px var(--accent-soft)}
.btn.btn-danger{color:var(--danger)}
.top-actions .btn{font-size:12px;min-height:30px;padding:6px 9px;box-shadow:none}
.toolbar,.toolbar-right,.segmented{align-items:center}
.toolbar{margin:0 0 16px;gap:12px}
.toolbar .btn{gap:0;min-height:36px}
.segmented{background:var(--chip);box-shadow:inset 0 0 0 1px var(--line);padding:3px;border-radius:9px;gap:1px}
.seg-btn{background:none;font-weight:500;color:var(--muted);border-radius:6px;min-height:26px;padding:5px 12px;font-size:12.5px;line-height:1.3}
.seg-btn.active{background:var(--paper);color:var(--ink);box-shadow:0 1px 3px var(--line)}
#window-control .seg-btn{min-height:30px;padding-inline:17px;font-size:13px}
.container{padding-block:20px 70px}
.console-notice:not(.console-notice-warn,.console-notice-update){background:var(--paper);border:1px solid var(--line);color:var(--muted);padding:9px 14px;gap:16px;margin-bottom:15px;border-radius:10px;box-shadow:none}
.console-notice-body{align-items:flex-start;gap:9px;min-width:0}
.console-notice .console-notice-icon{color:var(--accent);margin-top:2px}
.console-notice .console-notice-title{color:var(--muted);font-size:13px;font-weight:500;line-height:1.55}
.console-notice .console-notice-desc{color:var(--text-3);font-size:12px;line-height:1.65;margin-top:4px}
.ab-notice summary{list-style:none;cursor:pointer}
.ab-notice summary::-webkit-details-marker{display:none}
.ab-notice summary:after{content:"";display:inline-block;vertical-align:3px;width:6px;height:6px;transform:rotate(45deg);border:solid currentColor;border-width:0 1px 1px 0;margin-left:10px}
.ab-notice[open] summary:after{transform:rotate(225deg);vertical-align:middle}
#btn-dismiss-console-notice,#btn-dismiss-settings-notice{min-height:22px;box-shadow:none;border:0;padding:2px 4px;color:var(--accent);font-size:12px}
.card{border:1px solid var(--line);background:var(--paper);box-shadow:var(--shadow);backdrop-filter:none;padding:22px 25px;border-radius:var(--r-xl);min-width:0}
#dashboard-content>*{margin-bottom:16px;animation:none}
.card.hero-banner{padding:0;grid-template-columns:1fr;display:block;isolation:isolate;background:var(--paper);overflow:visible}
.hero-banner:before,html[data-theme=dark] .hero-banner:before{display:none}
html[data-theme=dark] .hero-banner{background:var(--paper);border-color:var(--line)}
.hero-banner-left{position:relative;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;isolation:isolate;min-height:176px;padding:22px 32px;gap:6px;overflow:visible;border-radius:15px 15px 0 0;background:radial-gradient(ellipse 40% 135% at 71% 87%,var(--sheen),transparent),linear-gradient(105deg,var(--navy) 10%,var(--navy2) 73%,var(--navy));color:var(--light)}
.stream{position:absolute;inset:0 0 0 auto;width:75%;height:100%;z-index:-1;pointer-events:none;mask-image:linear-gradient(90deg,transparent 0%,black 26%);border-radius:inherit;overflow:hidden}
.ribbons{transform-origin:55% 50%;animation:breathe 14s ease-in-out infinite alternate}
.wave-glint{stroke-dasharray:8 16 2 11 54 1120;animation:drift var(--lap) linear var(--delay) infinite}
.mist{animation:twinkle 4s ease-in-out infinite alternate}
@keyframes drift{to{stroke-dashoffset:-1211}}
@keyframes breathe{from{transform:scaleY(.84) rotate(-1deg)}to{transform:scaleY(1.09) rotate(1.6deg)}}
@keyframes twinkle{from{opacity:.48}to{opacity:1}}
.ab-pause{position:absolute;bottom:16px;right:18px;display:grid;place-items:center;color:var(--pale);width:29px;height:29px;border-radius:50%;border:1px solid var(--glass-edge);background:var(--navy);cursor:pointer}
.ab-pause:hover{color:var(--mint);border-color:var(--mint)}
.ab-pause[aria-pressed=true] .ab-stop,.ab-pause[aria-pressed=false] .ab-play{display:none}
.hero-token-head{width:auto;line-height:1.4;gap:0}
.hero-token-title{font-size:14px;color:var(--pale);font-weight:550;gap:8px}
.hero-token-title svg{stroke:var(--mint);width:17px;height:17px}
.hero-token-tag,.hero-pillar .kpi-tag{display:none}
.hero-token-stage{display:flex;align-items:baseline;justify-content:flex-start;gap:13px;width:min(100%,520px);min-height:0;margin:1px 0}
.hero-token-num{font-family:var(--sans);font-variant-numeric:tabular-nums;letter-spacing:-.038em;font-weight:650;color:var(--light);gap:0}
.ab-unit{font:500 17px var(--mono);color:var(--mint);letter-spacing:-.02em}
#hero-cost-anchor{margin:2px 0 0;color:var(--pale);padding:0;background:transparent;box-shadow:none;border:none;font:13px/1.5 var(--sans);white-space:normal}
.hero-pillars{display:grid;grid-template-columns:repeat(3,1fr);gap:0;padding:21px 0}
.hero-pillar,.hero-pillar:first-child{padding:0 28px;position:relative;display:flex;flex-direction:column;gap:7px;justify-content:flex-start}
.hero-pillar+.hero-pillar:before{top:0;bottom:0;background:var(--line);height:auto}
.kpi-label-wrap{gap:6px;align-items:center}
.hero-pillar .kpi-head{margin:0}.kpi-label{color:var(--muted);font-size:14px;font-weight:600}
.kpi-label:before,.chart-title:before{color:var(--accent)}
.kpi-value,.flow-final-num{font-family:var(--sans);font-weight:680;font-size:30px;line-height:1.2;letter-spacing:-.035em}
.hero-pillar .kpi-sub{font:12.5px/1.5 var(--sans);color:var(--text-3);white-space:normal;overflow:visible}
.pillar-main-ring,.hero-pillar .kpi-main{margin:0;min-height:36px;justify-content:flex-start;gap:12px;display:flex;align-items:center}
.pillar-main-ring>div:first-child{display:flex;align-items:center;flex-wrap:wrap;gap:4px 10px}
#sub-saved-bytes{white-space:normal;max-width:108px;font-size:12px;margin:0!important}
#ring-payload{position:absolute;right:24px;bottom:17px}
.pillar-main-ring{padding-right:54px}
#spark-turns{height:35px!important;position:absolute;right:22px;bottom:24px;width:28%;margin:0!important}
#spark-turns svg{width:100%;height:100%;overflow:visible}
#spark-turns path{stroke:var(--indigo)}
#pillar-turns .kpi-main{padding-right:27%}
#pillar-turns .badge{background:var(--iris-bg);color:var(--indigo-ink)}
#lbl-kpi-turns:before{color:var(--indigo)}
.pillar-split-bar{height:5px;margin:0;width:30%;position:absolute;right:26px;bottom:45%}
.pillar-split-det{background:var(--emerald)}.pillar-split-ai{background:var(--indigo)}
#pillar-fastpath .kpi-main{padding-right:31%;flex-wrap:wrap}
.hero-pillar .kpi-sub:last-child{margin-top:auto}
.badge{font:550 12px/1.4 var(--sans);padding:3px 8px;border-radius:6px}
.badge-green{background:var(--emerald-soft);color:var(--emerald-ink)}
.info-tip{width:15px;height:15px;color:var(--text-3);border:1px solid var(--line);font-size:10px;background:var(--inset-bg)}


/* Execution path */
.chart-head,.table-head-bar{gap:14px;align-items:center}
.chart-title,.settings-wrap h2,.settings-wrap h3{color:var(--ink);letter-spacing:-.01em;font-size:17px;line-height:1.45;font-weight:650}
.chart-title:before{vertical-align:-.2em}
.chart-sub,.settings-desc{color:var(--text-3);font-size:13px;line-height:1.55}
.flow-pipeline{grid-template-columns:minmax(0,1fr) 54px minmax(0,1.13fr) 54px minmax(0,1fr);gap:0;margin-top:17px;padding-top:19px;border-top:1px solid var(--line)}
.flow-stage,.flow-stage.is-final{border-radius:0;border:0;padding:0;background:none;box-shadow:none;gap:15px}
.flow-step-num{font:600 12px/1 var(--mono);width:28px;height:25px;border-radius:7px;border:1px solid color-mix(in srgb,var(--emerald) 20%,transparent);color:var(--emerald-ink)}
.flow-step-title{font-size:15px;line-height:1.35}
.flow-stage:nth-child(3) .flow-step-num{color:var(--indigo-ink);background:var(--iris-bg);border-color:transparent}
.flow-step-desc{margin-top:7px;font-size:12.5px;line-height:1.55;overflow-wrap:anywhere}
.flow-step-head{gap:10px;min-height:26px}
.flow-bar-meta,.flow-route-item,.flow-callout,.flow-route-k,.flow-route-v{font-size:12.5px;line-height:1.45}
.flow-route-v,.flow-bar-val{font-weight:600;font-family:var(--mono)}
.flow-bar-track,.flow-bar-track.is-split{height:5px;background:var(--track)}
.flow-bar-fill.is-base{background:var(--base-bar);opacity:.85}
.flow-bar-fill.is-ai,#bar-ai-pct{background:var(--indigo);opacity:.9}
.flow-body{gap:10px}
.flow-divider{display:none}
.flow-bar-lbl,.flow-route-k{overflow:visible;white-space:normal;overflow-wrap:anywhere;text-overflow:clip}
.flow-bar-val,.flow-route-v{flex-wrap:wrap;justify-content:flex-end;white-space:normal;text-align:right;flex:none}
.flow-route-list{gap:6px}
.flow-callout{padding:11px 0 0;background:transparent;border:0;border-top:1px dashed var(--line);border-radius:0;box-shadow:none;min-height:32px;line-height:1.55;color:var(--muted);font-weight:500}
.flow-callout strong{font-family:var(--sans);font-weight:650}
.flow-final-num{font-size:23px;color:var(--ink)}
.flow-final-unit{font:12px var(--mono)}
.flow-arrow{position:relative;opacity:1;align-items:flex-start;padding-top:1px;color:var(--accent)}
.flow-arrow:after{content:"";position:absolute;inset:34px auto 0;width:1px;background:var(--line)}
.flow-arrow svg{width:21px;height:21px;animation:arrowGo 7s ease infinite}
.flow-arrow:nth-child(4) svg{animation-delay:2.2s}
@keyframes arrowGo{0%,25%,100%{transform:translateX(-2px);opacity:.6}13%{transform:translateX(4px);opacity:1}}
.ab-route{width:22%;max-width:92px;height:29px;flex:none;margin-left:auto;overflow:visible;color:var(--emerald)}
.flow-stage:nth-child(3) .ab-route{color:var(--indigo)}
.ab-line{stroke-dasharray:3 7 11 115;animation:pass 6.6s linear infinite}
.flow-stage:nth-child(3) .ab-line{animation-delay:2.2s}.flow-stage.is-final .ab-line{animation-delay:4.4s}
@keyframes pass{0%{stroke-dashoffset:40}34%,100%{stroke-dashoffset:-96}}
.ab-paused :is(.ab-line,.ribbons,.wave-glint,.mist,.flow-arrow svg,.ab-diagram i,.gd-flow,.gd-flow-slow,.gd-flow-rev,.gd-pulse),.ab-paused .ab-diagram i:after{animation-play-state:paused!important}
.ab-paused .odo-reel{transition:none!important}
.chart-legend{font-size:12px}.chart-controls{gap:14px}
.chart-wrap svg text{font-family:var(--sans);font-size:12px}
.chart-wrap svg line{stroke-dasharray:4 4}
.chart-wrap svg rect[rx]:not(.hover-col){opacity:.69}
#trend-svg-host svg>path:not([fill=none]){opacity:.62}
.chart-tooltip{background:var(--pop-bg);border:1px solid var(--line);box-shadow:var(--shadow-pop);color:var(--ink);padding:12px}
.env-bar-grid{border-top:1px solid var(--line);gap:20px;padding-top:17px}
.env-bar-item{background:transparent;border:0;box-shadow:none;padding:0}
.env-bar-k{font-size:12px}.env-bar-v{font-size:13px;white-space:normal;overflow-wrap:anywhere}
table{border-collapse:separate;border-spacing:0}
th,td{font-size:13px;padding:13px 12px;border-color:var(--line)}
th{font-weight:550;color:var(--muted);background:var(--inset-bg)}
th:first-child{border-radius:8px 0 0 8px}th:last-child{border-radius:0 8px 8px 0}
td:first-child,td:not(:first-child).num,td.right,.mono{font-family:var(--mono);font-variant-numeric:tabular-nums}
tbody tr:hover td{background:var(--inset-bg)}
#trace-tbody .badge{font-size:11.5px;font-weight:500;border-radius:6px}
#trace-tbody td:last-child .badge:before{content:"";width:6px;height:6px;background:currentColor;border-radius:50%;margin-right:4px;display:inline-block}
/* Local tools */
.settings-wrap,.sticky-inner{max-width:932px}
.settings-anchor-bar{top:68px;background:var(--bg);padding:10px 0 14px}
.settings-meta{margin:16px 0 0}
#settings-anchor-control .seg-btn{min-height:35px}
.settings-wrap .card{padding:24px 28px;margin-bottom:18px}
.settings-wrap h2,.settings-wrap h3{margin:0 0 12px}
.settings-wrap .settings-desc,.settings-wrap .form-hint,.provider-key-links,.toggle-sub,.provider-card-sub,.settings-wrap .privacy-note{font-size:13px;line-height:1.65;color:var(--text-3)}
.form-label,.toggle-title,.provider-card-title,.agent-name-row{font-size:14px;font-weight:600;line-height:1.55}
.settings-wrap .input,.settings-wrap .fb-textarea{background:var(--inset-bg);border:1px solid var(--line);padding:11px 13px;font-size:14px;border-radius:9px;box-shadow:none}
.input:focus,.fb-textarea:focus{outline:3px solid var(--accent-soft);border-color:var(--accent)}
.provider-card{background:var(--paper);box-shadow:inset 0 0 0 1px var(--line);padding:16px;line-height:1.55;border-radius:11px;transition:box-shadow .2s}
.provider-card:hover{box-shadow:inset 0 0 0 1px var(--emerald)}
.provider-card.selected{background:color-mix(in srgb,var(--accent-soft) 56%,var(--paper));box-shadow:inset 0 0 0 1.5px var(--accent)}
.provider-card.selected .provider-card-title{color:var(--accent)}
.provider-card-title:before{content:"";display:inline-block;border:1px solid var(--base-bar);border-radius:50%;width:13px;height:13px;margin-right:8px;vertical-align:-2px;box-sizing:border-box}
.selected .provider-card-title:before{border:4px solid var(--accent)}
.decision-toggle-banner,.provider-key-links,.privacy-note,.ext-install-box{border-radius:10px;background:var(--inset-bg);box-shadow:none;padding:15px}
.toggle-row{padding-block:17px;gap:20px}.switch{flex:none}
.agent-row{background:none;box-shadow:none;border-radius:0;border-bottom:1px solid var(--line);padding:17px 0;margin:0}
.agent-row:last-child{border:0}
.agent-info{min-width:0;overflow-wrap:anywhere}.agent-name-row{gap:8px;font-size:15px}
.agent-path{font-family:var(--mono);font-size:12px;line-height:1.55;color:var(--text-3);margin-top:4px}
.agent-row .badge{font-size:11.5px}
.agent-actions .btn{min-width:88px}
.agent-actions .btn[disabled]{color:var(--muted);opacity:.8;box-shadow:none;background:var(--inset-bg)}
.code-block,pre{line-height:1.65;padding:18px;border-radius:10px}
.sticky-bar{background:var(--paper);box-shadow:var(--shadow)}
.settings-wrap .card :is(p,code,div){overflow-wrap:anywhere}
#view-system .btn-danger{color:var(--danger)}
/* Illustrated handbook */
.guide-wrap{max-width:960px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.guide-main-title{font-size:27px;text-align:left;margin:14px 0 4px;grid-column:1/-1;letter-spacing:-.04em}
.guide-card{padding:25px;margin:0;border-radius:15px;display:flex;flex-direction:column;gap:12px}
.guide-full{grid-column:1/-1}
.guide-card.guide-hero{grid-column:1/-1;background:linear-gradient(107deg,var(--navy),var(--navy2));color:var(--light);padding:30px 32px;gap:14px}
.guide-card h2,.guide-card h3{margin:0;font-size:18px;line-height:1.45;letter-spacing:-.018em;color:inherit}
.guide-card h2{font-size:24px}
.guide-card p{font-size:14px;line-height:1.8;color:var(--muted);margin:0}
.guide-card .guide-lead{color:var(--pale);max-width:74ch}
.guide-pill{font:600 12px/1.5 var(--mono);letter-spacing:.055em;text-transform:uppercase;color:var(--accent)}
.guide-card.guide-hero .guide-pill{color:var(--mint)}
.guide-hero-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:6px;padding-top:16px;border-top:1px solid var(--cp-rule)}
.guide-hero-metrics>div{display:flex;flex-direction:column;gap:3px;min-width:0}
.guide-hero-metrics strong{font:700 22px/1.2 var(--mono);color:var(--mint);letter-spacing:-.02em}
.guide-hero-metrics span{font-size:12.5px;color:var(--pale);line-height:1.45}
.guide-mini-stat{margin-top:auto;padding-top:12px;border-top:1px solid var(--line);display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap}
.guide-mini-stat strong{font:700 15px/1.3 var(--mono);color:var(--emerald-ink)}
.guide-mini-stat span{font-size:12px;color:var(--muted)}
.gd-canvas{margin-top:4px;border-radius:13px;padding:10px 8px;background:linear-gradient(90deg,var(--cp-grid) 1px,transparent 1px) 0 0/20px 20px,linear-gradient(var(--cp-grid) 1px,transparent 1px) 0 0/20px 20px,linear-gradient(125deg,var(--navy),var(--navy2));border:1px solid var(--cp-rule);overflow:hidden}
.gd-canvas svg{display:block;width:100%;height:auto}
.gd-band-tag{font:600 11.5px var(--mono);letter-spacing:.03em}
.gd-band-tag.is-mint{fill:var(--mint)}
.gd-band-tag.is-warn{fill:var(--ln-amber)}
.gd-node rect{fill:var(--ln-muted);stroke:var(--ln-dim);stroke-width:1.25}
.gd-node text{font:600 13px var(--sans);fill:var(--light);text-anchor:middle}
.gd-node text.sub{font:500 11px var(--sans);fill:var(--ln-txt)}
.gd-node.is-main rect{fill:var(--ln-fill);stroke:var(--ln-edge);stroke-width:1.4}
.gd-node.is-main text{fill:var(--mint)}
.gd-node.is-main text.sub{fill:var(--pale)}
.gd-node.is-indigo rect{fill:#1a2240;stroke:var(--indigo);stroke-width:1.4}
.gd-node.is-indigo text{fill:#c7d2fe}
.gd-node.is-indigo text.sub{fill:var(--ln-txt)}
.gd-node.is-warn rect{fill:var(--ln-warn);stroke:var(--ln-amber);stroke-width:1.4}
.gd-node.is-warn text{fill:var(--ln-amber)}
.gd-node.is-warn text.sub{fill:var(--pale)}
.gd-node.is-muted rect{fill:#102235;stroke:var(--ln-dim);stroke-dasharray:4 3}
.gd-stat rect{fill:var(--ln-fill);stroke:var(--ln-edge);stroke-width:1.3}
.gd-stat text{font:700 16px var(--mono);fill:var(--mint);text-anchor:middle}
.gd-stat text.sub{font:500 11px var(--sans);fill:var(--pale)}
.gd-stat.is-warn rect{fill:var(--ln-warn);stroke:var(--ln-amber)}
.gd-stat.is-warn text{fill:var(--ln-amber)}
.gd-chip-warn{fill:var(--ln-warn);stroke:var(--ln-amber);stroke-width:1}
.gd-sep{stroke:var(--cp-rule);stroke-width:1;stroke-dasharray:5 5}
.gd-boundary{fill:rgba(105,255,223,.03);stroke:var(--ln-edge);stroke-width:1.3;stroke-dasharray:6 5}
.gd-line{fill:none;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
.gd-line.is-mint{stroke:var(--mint)}
.gd-line.is-indigo{stroke:var(--indigo)}
.gd-line.is-amber{stroke:var(--ln-amber)}
.gd-arr-mint{fill:var(--mint)}
.gd-arr-amber{fill:var(--ln-amber)}
.gd-arr-indigo{fill:var(--indigo)}
.gd-arr-muted{fill:var(--ln-dim)}
.gd-tag{font:500 11px var(--sans);text-anchor:middle}
.gd-tag.is-mint{fill:var(--mint)}
.gd-tag.is-indigo{fill:#c7d2fe}
.gd-tag.is-amber{fill:var(--ln-amber)}
.gd-tag.is-quiet{fill:var(--ln-txt)}
.gd-foot-note{font:500 11.5px var(--sans);fill:var(--pale)}
.gd-flow{stroke-dasharray:7 5;animation:gdFlow 1.15s linear infinite}
.gd-flow-slow{stroke-dasharray:6 6;animation:gdFlow 1.8s linear infinite}
.gd-flow-rev{stroke-dasharray:7 5;animation:gdFlowRev 1.35s linear infinite}
.gd-pulse rect{animation:gdPulse 2.8s ease-in-out infinite}
@keyframes gdFlow{to{stroke-dashoffset:-24}}
@keyframes gdFlowRev{to{stroke-dashoffset:-24}}
@keyframes gdPulse{0%,100%{stroke:var(--ln-edge)}50%{stroke:var(--mint)}}
@media(max-width:720px){.guide-hero-metrics{grid-template-columns:1fr;gap:10px}}
@media(prefers-reduced-motion:reduce){.gd-canvas *{animation:none!important}}
.hidden{display:none!important}

/* Compact desktop and narrow control windows */
.hero-pillars{grid-template-columns:repeat(3,minmax(0,1fr))}
.hero-pillar{min-width:0}
#ring-payload{top:24px;bottom:auto}
#spark-turns{top:24px;bottom:auto}
.pillar-split-bar{top:40px;bottom:auto}
.hero-pillar .kpi-sub:last-child{margin-top:3px}
#sub-saved-bytes{max-width:none;white-space:nowrap}
.kpi-label-wrap{min-width:0}
.flow-stage{min-width:0}
.flow-arrow svg{transform:none}
.ab-paused .ab-diagram i::after{animation-play-state:paused!important}
@media(max-width:1290px){
 .topbar-inner,.container{padding-inline:24px}
 .topbar-inner{gap:12px}.nav-tab{padding-inline:9px}
 .hero-pillar,.hero-pillar:first-child{padding-inline:21px}
}
@media(max-width:1180px){
 .nav-tabs .nav-tab:before{display:none!important}
 .topbar-inner{gap:8px}
 .hero-pillar .kpi-main,.pillar-main-ring{flex-wrap:wrap;gap:5px 9px}
 .brand-ver{display:none}
 .flow-pipeline{grid-template-columns:minmax(0,1fr) 38px minmax(0,1.12fr) 38px minmax(0,1fr)}
 .flow-step-head{gap:6px}.flow-step-title{font-size:14px}
 .flow-route-item,.flow-bar-meta{flex-wrap:wrap;gap:3px 6px}
 .flow-bar-val,.flow-route-v{max-width:100%;margin-left:auto}
}
@media(max-width:1060px){
 .topbar-inner{height:auto;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto auto;gap:9px;padding-top:10px;padding-bottom:0}
 .brand{grid-column:1;grid-row:1;min-width:0}.top-actions{grid-column:2;grid-row:1;justify-self:end}
 .nav-tabs{grid-row:2;grid-column:1/-1;border-top:1px solid var(--line);width:100%;height:44px;justify-content:center}
 .nav-tab{flex:1;height:44px;padding:0 4px}
 .settings-anchor-bar{position:static;padding-top:5px}
 .hero-pillar,.hero-pillar:first-child{padding-inline:16px}
 .hero-pillar .kpi-label{font-size:13px}
 .hero-pillar .kpi-value{font-size:26px}
 #ring-payload{right:12px;top:28px;width:52px!important;height:52px!important}
 #ring-payload svg{width:100%;height:100%}
 #spark-turns,.pillar-split-bar{right:15px}
 .hero-pillar .kpi-head,.hero-pillar .kpi-label-wrap{min-height:22px}
 .hero-pillar .kpi-label{white-space:normal}
 .hero-pillar .kpi-main{align-content:flex-start}
 .hero-pillar .kpi-sub:last-child{margin-top:auto}
 .chart-controls,.chart-head,.chart-legend,.table-head-bar{flex-wrap:wrap;justify-content:flex-start}
 .flow-arrow{transform:none}
 .stream{width:66%}
 .ab-route{width:18%}
}
@media(max-width:880px){
 .flow-pipeline{grid-template-columns:1fr;gap:12px}
 .flow-arrow{height:24px;align-items:center;justify-content:center;transform:none;padding:0}
 .flow-arrow svg{rotate:90deg;animation:none}
 .flow-arrow:after{inset:50% 0 auto;height:1px;width:100%;background:linear-gradient(90deg,var(--line) 46%,transparent 46% 54%,var(--line) 54%)}
 .flow-stage,.flow-stage.is-final{gap:11px}
 .flow-step-title{font-size:15px}
 .hero-pillars{grid-template-columns:1fr;padding:0}
 .hero-pillar,.hero-pillar:first-child{padding:16px 22px;gap:6px}
 .hero-pillar+.hero-pillar:before{left:20px;right:20px;top:0;bottom:auto;width:auto;height:1px}
 #ring-payload{top:14px;right:21px;width:58px!important;height:58px!important}
 #spark-turns,.pillar-split-bar{right:21px;top:38px;width:min(25%,122px)}
 .pillar-split-bar{top:52px}
 .pillar-main-ring{padding-right:60px}
 #pillar-dom-distill .kpi-sub:last-child{padding-right:0}
 #pillar-turns .kpi-main,#pillar-fastpath .kpi-main{padding-right:29%;align-items:center;align-content:center}
 .hero-pillar .kpi-label{font-size:14px}
 .hero-pillar .kpi-sub:last-child{margin-top:0}
 .guide-wrap{grid-template-columns:1fr}
 .guide-wrap>*{grid-column:1/-1}
 .toolbar,.toolbar-right{flex-wrap:wrap}
 .toolbar{gap:8px}
 .hero-banner-left{padding:22px 25px}
 .stream{mask-image:linear-gradient(90deg,transparent,black 82%)}
 .settings-wrap .card,.card{padding:18px}
 .topbar-inner,.container{padding-inline:16px}
}
@media(max-width:1060px){
 .table-wrap table,.table-wrap tbody{display:block;min-width:0;width:100%}
 .table-wrap thead{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
 .table-wrap tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px 18px;padding:14px 0;border-top:1px solid var(--line)}
 .table-wrap td{display:flex;width:auto!important;max-width:none;white-space:normal;min-width:0;text-align:left!important;flex-wrap:wrap;align-items:center;justify-content:flex-start!important;border:0!important;gap:3px 6px;padding:0!important;overflow-wrap:anywhere}
 .table-wrap td[data-ab-label]:before{content:attr(data-ab-label);font:12px var(--sans);color:var(--text-3);width:100%}
 .table-wrap td[colspan]{grid-column:1/-1}
 .table-wrap td div{max-width:100%;flex-wrap:wrap;justify-content:flex-start!important}
}
@media(max-width:640px){
 .topbar-inner,.container{padding-inline:12px}
 .topbar{position:relative}
 .topbar-inner{gap:7px}
 .top-actions{display:contents}
 #header-status{grid-column:1;grid-row:2;justify-self:start;padding:4px 8px;font-size:11px;max-width:100%;white-space:normal}
 .topbar-inner{grid-template-columns:minmax(0,1fr) auto auto;grid-template-rows:auto auto auto}
 #btn-theme{grid-column:2;grid-row:1/3}#btn-lang{grid-column:3;grid-row:1/3}
 .brand-sub{display:none}.brand-mark,.brand-mark svg{width:26px;height:26px}.brand{gap:7px}
 .nav-tabs{grid-row:3;gap:0;height:auto;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));overflow:visible}
 .nav-tab{font-size:12px;white-space:normal;line-height:1.2;min-width:0;height:43px;overflow-wrap:anywhere;padding:0 1px;letter-spacing:-.02em}
 .nav-tab.active:after{left:2px;right:2px}
 .container{padding-top:13px}
 .console-notice{flex-wrap:wrap;padding:11px 13px;gap:6px}
 .console-notice-actions{margin-left:auto}
 .hero-banner-left{min-height:154px;padding:18px}
 .hero-token-stage{gap:8px}
 .hero-token-num{min-width:0}
 .ab-unit{font-size:13px}
 .stream{opacity:.62;width:88%;mask-image:linear-gradient(90deg,transparent,rgba(0,0,0,.3) 65%,black)}
 .ab-pause{right:12px;bottom:11px}
 #hero-cost-anchor{max-width:calc(100% - 34px);font-size:12px}
 .hero-pillar,.hero-pillar:first-child{padding:14px 16px}
 .hero-pillar .kpi-sub{font-size:12px}
 .kpi-label-wrap{white-space:normal}
 .hero-pillar .badge{white-space:normal}
 .chart-title,.settings-wrap h2,.settings-wrap h3{font-size:16px}
 .chart-controls,.chart-legend,.table-head-bar{gap:8px}
 .segmented{max-width:100%;flex-wrap:wrap}
 .seg-btn,#settings-anchor-control .seg-btn{white-space:normal;line-height:1.25;padding:7px;font-size:12px;min-width:0;overflow-wrap:anywhere}
 #settings-anchor-control .seg-btn{flex:1}
 #window-control{width:100%}#window-control button{flex:auto}
 .toolbar-right{width:100%;justify-content:flex-end}
 .toolbar .btn{font-size:12px;min-height:34px}
 .settings-wrap .card,.card{padding:16px}
 .provider-grid,.form-grid,.mcp-tool-grid{grid-template-columns:1fr}
 .agent-row,.toggle-row,.sticky-inner{flex-wrap:wrap;gap:10px}
 .agent-info{flex-basis:78%}
 .guide-wrap{gap:12px}
 .guide-main-title{font-size:22px}
 .guide-card,.guide-intro{padding:17px}
 .guide-card h2,.guide-intro h2{font-size:19px}
 .ab-diagram{padding-inline:6px}
 .table-wrap tr{grid-template-columns:1fr}
 .table-wrap td[data-ab-label]:before{width:34%}
}
@media(max-width:355px){
 .nav-tab{font-size:11px}
 .hero-token-stage{gap:5px}
 .hero-banner-left{padding-inline:14px}
 .seg-btn{padding-inline:5px}
 .hero-pillar .kpi-label{font-size:13px}
}

#tip-kpi-fastpath:after{left:auto;right:0}
.code-box{white-space:pre-wrap;overflow-wrap:anywhere}
.more-product-top{flex-wrap:wrap}
.more-product-name{white-space:normal}
.more-products-grid,.more-product-card{min-width:0}
.more-product-tags{max-width:100%}
#sub-kpi-payload{overflow-wrap:anywhere}
@media(min-width:881px) and (max-width:1060px){
 #pillar-fastpath .pillar-split-bar{width:24%}
 #pillar-fastpath .kpi-main{padding-right:25%}
 .hero-pillar .badge{font-size:11px}
 .hero-pillar .kpi-main{align-items:center}
 .hero-pillar #sub-saved-bytes{font-size:11.5px}
 .hero-pillar .kpi-sub:last-child{padding-right:0}
}
@media(max-width:660px){
 .info-tip{position:static}
 .kpi-label-wrap,.hero-token-title,.hero-token-head{position:static}
 .hero-banner-left,.hero-pillar,.card:not(.hero-banner){position:relative}
 .info-tip:after,#tip-kpi-fastpath:after{right:auto;left:12px;top:44px;max-width:calc(100% - 24px)}
 .social-qr-card{width:165px;padding:8px}
 .social-qr-card img{width:145px;height:145px}
 .social-qr{max-width:100%}
 .console-notice-actions{margin-left:0}
}

@media(min-width:661px){#tip-status-title:after{left:auto;right:0}}

@media(max-width:1060px){
 .table-wrap tbody td{max-width:none!important;white-space:normal!important;overflow-wrap:anywhere;overflow:visible!important}
 .table-wrap tbody tr:hover td{background:none}
 .trace-pill,.trace-status,.impact-cell{max-width:100%;white-space:normal}
}
@media(max-width:640px){
 .chart-wrap svg text{font-size:11px}
 .table-wrap td[data-ab-label]{display:block;position:relative;padding-left:34%!important;min-height:21px;line-height:1.55}
 .table-wrap td[data-ab-label]:before{position:absolute;left:0;top:1px;width:32%;line-height:1.45}
 .impact-track{width:62px}
}


/* === ab-cockpit-style === */
/* AirBrowse • configuration instruments */
:root{--cp-grid:#98f8ff0c;--cp-halo:#69ffdf23;--cp-rule:#86efea2b;--cp-tick:#8498ae;--cp-stage:#eef5f6;--cp-arm:#bc6c08}
html[data-theme=dark]{--cp-stage:#0d1725;--cp-tick:#59748c;--cp-arm:#ffc479}
#view-settings{max-width:none;display:grid;grid-template-columns:222px minmax(0,1fr);gap:20px 24px;align-items:start;padding-bottom:96px}
#view-settings [hidden]{display:none!important}
.cp-flight{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));color:var(--light);border-radius:15px;overflow:hidden;background:linear-gradient(90deg,var(--cp-grid) 1px,transparent 1px) 0 0/22px 22px,linear-gradient(var(--cp-grid) 1px,transparent 1px) 0 0/22px 22px,linear-gradient(100deg,var(--navy),var(--navy2),var(--navy));border:1px solid var(--cp-rule);padding:18px 0}
.cp-signal{padding:0 clamp(18px,2.3vw,32px);display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0}
.cp-signal+div{border-left:1px solid var(--cp-rule)}
.cp-signal>div{min-width:0}
.cp-signal svg{color:var(--mint);width:29%;max-width:92px;opacity:.92;flex:none;background:radial-gradient(ellipse at center,var(--cp-halo),transparent 69%)}
.cp-signal small{display:block;font-size:12px;color:var(--pale);letter-spacing:.03em}
.cp-signal strong{display:block;font-size:19px;line-height:1.42;font-weight:620;margin:3px 0;letter-spacing:-.02em;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.cp-signal span,.cp-version,.cp-review{font-size:12px;display:flex;align-items:center;gap:7px;color:var(--mint)}
.cp-signal span:before,.cp-version:before,.cp-review:before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;box-shadow:0 0 0 4px var(--cp-halo);flex:none}
.cp-off span,.cp-off svg{color:var(--pale);opacity:.7}
#view-settings .settings-anchor-bar{padding:5px 0;position:sticky;top:86px;z-index:1;min-width:0;background:none;backdrop-filter:none;box-shadow:none}
.cp-label{color:var(--text-3);margin:0 12px 12px;font-size:12px;font-weight:600;letter-spacing:.06em}
#view-settings #settings-anchor-control{background:transparent;display:flex;flex-direction:column;align-items:stretch;box-shadow:none;border:none;gap:5px;padding:0;overflow:visible}
#view-settings #settings-anchor-control button{font-size:14px;display:flex;align-items:center;text-align:left;gap:10px;min-height:46px;padding:12px 13px;white-space:normal;color:var(--muted);border-radius:10px;box-shadow:none;background:transparent;line-height:1.4;transition:background .2s}
#settings-anchor-control button svg{flex:none}
#settings-anchor-control em,.cp-module{font:500 11px/1.4 var(--mono);margin-left:auto;letter-spacing:.04em;color:var(--text-3)}
#view-settings #settings-anchor-control button.active{background:var(--accent-soft);color:var(--accent);font-weight:650;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--accent) 16%,transparent)}
#view-settings #settings-anchor-control button:not(.active):hover{background:var(--paper)}
#view-settings #settings-anchor-control button.cp-dirty em{color:var(--cp-arm);font-weight:bold}
#view-settings .cp-dirty span:after{content:"";display:inline-block;margin-left:7px;vertical-align:2px;width:6px;height:6px;border-radius:50%;background:var(--cp-arm)}
.cp-version{margin:19px 8px 0;padding:19px 6px 0;border-top:1px solid var(--line);font-weight:600;color:var(--muted)}
.cp-version:before{color:var(--emerald)}
.cp-version.cp-changed,.cp-review,.cp-version.cp-changed:before{color:var(--cp-arm)}
#view-settings .settings-meta{font:11px/1.75 var(--mono);margin:8px 13px 0;overflow-wrap:anywhere}
#cfg-dirty-badge{display:none}
#settings-notice{padding:14px;display:block;margin:24px 0 0;background:none;border:1px dashed var(--base-bar);border-radius:11px}
#settings-notice .console-notice-body{display:block}
#settings-notice .console-notice-icon{display:none}
#settings-notice .console-notice-title{font-size:13px;font-weight:600;margin-bottom:6px;color:var(--muted)}
#settings-notice .console-notice-desc{font-size:12px;line-height:1.7}
#settings-notice button{padding:0;white-space:normal;margin-top:9px}
.cp-panel{min-width:0;position:relative}
.cp-module{position:absolute;top:27px;right:25px}
#view-settings .settings-card{padding:22px 26px;margin:0}
#view-settings .settings-card>h3,#tuning-details summary{font-size:18px;line-height:1.5;margin:0 0 17px;padding:0 72px 15px 0;border-bottom:1px solid var(--line);letter-spacing:-.015em}
#view-settings .decision-toggle-banner{padding:13px 16px;margin-bottom:16px}
#view-settings .provider-card{padding:14px;min-width:0}
#view-settings .provider-card-sub,#view-settings .form-hint,#view-settings .toggle-sub,#view-settings .privacy-note,#view-settings .provider-key-links{font-size:12.5px;line-height:1.58}
#view-settings .provider-key-links{padding:9px 0 0;margin:9px 0 0;border-top:1px dashed var(--line);border-radius:0}
#view-settings .form-label{font-size:13px;flex-wrap:wrap;gap:5px}
#view-settings .input{min-width:0;padding:10px 12px}
#view-settings .input:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}
#view-settings .input.cp-edited{border-color:var(--cp-arm)}
#view-settings .test-bar{gap:14px;display:flex;align-items:center;flex-wrap:wrap}
#btn-test-conn{background:var(--accent);color:var(--accent-on);border-color:var(--accent);padding-inline:18px}
.cp-note{color:var(--text-3);font-size:12px;margin-left:auto}
.cp-scope{display:flex;gap:3px;align-items:center;min-height:26px}
.cp-scope i{width:2px;background:var(--base-bar);height:5px;border-radius:2px;transform-origin:center}
.cp-scope i:nth-child(3n+1){height:9px}.cp-scope i:nth-child(4n+3){height:14px}
.cp-sent i{background:var(--emerald);animation:cpPing .65s ease-out both}
@keyframes cpPing{0%,100%{transform:scaleY(1)}40%{transform:scaleY(2)}}
#cfg-sticky-bar{background:var(--paper);box-shadow:var(--shadow-pop)}
#view-settings .sticky-inner{max-width:1248px;padding:12px 24px;gap:14px}
.cp-review{font-size:14px;font-weight:600}
#view-settings .sticky-inner>.form-hint{margin-right:auto}
#tuning-details summary{justify-content:flex-start;gap:12px;cursor:pointer}
#tuning-details summary:after{content:"";width:7px;height:7px;border-right:1.6px solid var(--muted);border-bottom:1.6px solid var(--muted);transform:rotate(-45deg)}
#tuning-details[open] summary:after{transform:rotate(45deg) translateY(-2px)}
#tuning-details .accordion-body{margin:0;padding:0;border:0;display:grid;grid-template-columns:minmax(0,1.52fr) minmax(290px,1fr);gap:28px;align-items:start}
.cp-rack{display:block;margin:0;min-width:0}
.cp-group{display:flex;align-items:center;gap:8px;color:var(--accent);font-weight:650;font-size:14px;margin:14px 0 2px}
.cp-group:first-child{margin-top:0}
.cp-group:after{content:"";height:1px;flex:1;background:var(--line);margin-left:4px}
#view-settings .cp-control{border-radius:9px;padding:8px 11px;margin:0 -11px;gap:3px;min-width:0;transition:background .16s}
.cp-control:hover,.cp-control.cp-active{background:var(--inset-bg)}
.cp-control .form-label{align-items:center;cursor:pointer;line-height:1.4;color:var(--ink)}
.cp-control label .form-hint{font:11px var(--mono)!important;color:var(--text-3);margin-left:6px;white-space:nowrap}
.cp-delta{margin-left:auto;color:var(--cp-arm);font:11px var(--mono)}
.cp-control>.form-hint{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
.cp-control .tune-control-row{gap:9px;margin:1px 0 0;min-width:0}
.cp-track{flex:1;position:relative;min-width:0;height:34px;margin-right:6px;display:flex;align-items:center}
.cp-track .tune-slider{margin:0;height:4px;min-width:0;width:100%;border:none;border-radius:4px;position:relative;z-index:1;background:linear-gradient(90deg,var(--emerald) var(--pct),var(--track) var(--pct))}
.cp-track .tune-slider::-webkit-slider-thumb{width:14px;height:18px;border-radius:4px;border:1px solid var(--emerald);background:linear-gradient(90deg,var(--paper) 38%,var(--emerald) 38% 60%,var(--paper) 60%) center/100% 9px no-repeat,var(--paper);box-shadow:0 1px 4px var(--line)}
.cp-track .tune-slider:focus-visible{outline:2px solid var(--accent);outline-offset:6px}
.cp-scale{position:absolute;inset:1px 7px auto;height:7px;display:flex;justify-content:space-between;background:repeating-linear-gradient(to right,var(--cp-tick) 0 1px,transparent 1px 2%) bottom/100% 3px no-repeat;opacity:.78;pointer-events:none}
.cp-scale i{width:1px;background:var(--cp-tick)}
.cp-default{position:absolute;bottom:1px;transform:translateX(-50%);border:4px solid transparent;border-top:none;border-bottom:5px solid var(--indigo)}
#view-settings .tune-num{width:77px!important;padding:6px 8px!important;font:600 14px var(--mono);color:var(--accent);background:var(--cp-stage);text-align:center;border-radius:6px;appearance:textfield}
#view-settings .cp-modified .tune-num{color:var(--cp-arm);border-color:var(--cp-arm)}
.tune-num::-webkit-inner-spin-button{appearance:none}
.cp-restore{border:0;background:none;color:var(--muted);width:25px;height:30px;display:grid;place-items:center;padding:0;cursor:pointer;border-radius:6px}
.cp-restore svg{width:15px}
.cp-restore:hover{background:var(--accent-soft);color:var(--accent)}
.cp-restore:disabled{opacity:.34;cursor:default}
.cp-inspector{position:sticky;top:90px;min-width:0;padding:17px;border:1px solid var(--line);background:var(--inset-bg);border-radius:12px}
.cp-title,.cp-legend{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
.cp-title{font-size:14px;font-weight:600}
.cp-title svg{color:var(--accent)}
.cp-title small{margin-left:auto;font:11px var(--mono);color:var(--text-3)}
.cp-display{background:linear-gradient(90deg,var(--cp-grid) 1px,transparent 1px) 0 0/14px 14px,linear-gradient(var(--cp-grid) 1px,transparent 1px) 0 0/14px 14px,var(--navy);padding:16px;color:var(--light);border-radius:9px;margin:14px 0 18px;min-height:192px}
.cp-display strong{font:600 14px var(--mono);color:var(--mint)}
.cp-display small{font-size:11.5px;color:var(--pale);display:block;line-height:1.6}
.cp-bars{margin:16px 0;display:grid;gap:12px}
.cp-bar{display:flex;font:11.5px var(--mono);align-items:center;gap:10px;color:var(--mint)}
.cp-bar>span:first-child{color:var(--light)}
.cp-bar>div{flex:1;min-width:14px;height:5px;border-radius:6px;background:var(--cp-rule);position:relative}
.cp-bar i{display:block;background:currentColor;height:100%;border-radius:6px}
.cp-bar b{width:1px;height:19px;top:-7px;position:absolute;background:var(--light)}
.cp-over{color:var(--pale)}
.cp-over i{background:var(--cobalt)}
.cp-caption{font-size:14px;font-weight:600}
.cp-explain{font-size:13px;line-height:1.7;color:var(--muted);margin:5px 0 17px}
.cp-legend{font-size:12px;color:var(--muted);border-top:1px solid var(--line);padding-top:16px}
.cp-legend i{border:5px solid transparent;border-top:none;border-bottom:6px solid var(--indigo)}
.cp-legend b{width:7px;height:7px;background:var(--cp-arm);border-radius:50%;margin-left:6px}
#btn-reset-tuning{margin-top:16px;width:100%;justify-content:center}
@media(prefers-reduced-motion:reduce){.cp-sent i{animation:none}}

#view-settings .settings-anchor-bar{display:block}
#view-settings .settings-card .form-field{min-width:0}
#view-settings .form-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
#view-settings .form-grid.cp-rack{display:block}
#view-settings .settings-card .test-bar .badge{white-space:normal}
#view-settings .is-disabled-block .provider-card{pointer-events:none}
#view-settings .settings-card .form-label>.form-hint{white-space:normal}
#view-settings .cp-track{isolation:isolate}
.cp-track .tune-slider{height:24px;cursor:ew-resize;background:linear-gradient(90deg,var(--emerald) var(--pct),var(--track) var(--pct)) center/100% 4px no-repeat}
.cp-track .tune-slider::-webkit-slider-thumb{opacity:0}
.cp-track:after{content:"";position:absolute;pointer-events:none;width:12px;height:16px;left:clamp(0%,calc(var(--current,0%) - 7px),100% - 14px);top:8px;border-radius:4px;border:1px solid var(--emerald);background:linear-gradient(90deg,var(--paper) 38%,var(--emerald) 38% 60%,var(--paper) 60%) center/100% 9px no-repeat,var(--paper);box-shadow:0 1px 4px var(--line);z-index:2}
.cp-track .tune-slider::-moz-range-thumb{opacity:0}
.cp-control .cp-default{cursor:help}
#view-settings .cp-track:has(:focus-visible):after{box-shadow:0 0 0 3px var(--accent-soft)}
#view-settings .cp-control .tune-slider:focus-visible{outline:none}
#view-settings .cp-rack .form-label{align-items:baseline}
#view-settings .cp-inspector .cp-explain{overflow-wrap:break-word}
#view-settings .settings-card .key-row{flex-wrap:wrap}
#view-settings .key-row input{flex:1 1 176px}
#view-settings .settings-card .cp-bar{white-space:nowrap}
#view-settings .cp-title small{font-family:var(--sans)}
@media(max-width:1170px){
 #view-settings{grid-template-columns:200px minmax(0,1fr);gap:16px}
 #view-settings .settings-card{padding:20px}
 #tuning-details .accordion-body{gap:18px;grid-template-columns:minmax(0,1fr) 285px}
 .cp-inspector{padding:12px}
 .cp-signal{padding-inline:18px}
 .cp-signal strong{font-size:17px}
 #view-settings #settings-anchor-control button{padding:12px 10px;gap:7px;font-size:13px}
}
@media(max-width:1060px){
 #view-settings{grid-template-columns:minmax(0,1fr);gap:14px}
 #view-settings .settings-anchor-bar{position:static;display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:0}
 #view-settings #settings-anchor-control{flex-direction:row;grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:0;gap:6px}
 #view-settings #settings-anchor-control button{background:var(--paper);padding:9px;font-size:13px;justify-content:center;min-height:40px}
 #settings-notice{grid-column:1/-1;display:flex;margin:0;flex-wrap:wrap;align-items:center;padding:10px 14px;gap:6px}
 #settings-notice .console-notice-title,.cp-label{display:none}
 #settings-notice button{margin:0}
 #view-settings .settings-meta{grid-column:2;grid-row:2;margin:0;text-align:right}
 .cp-version{padding:0;margin:0 0 0 7px;border:0}
 .cp-inspector{top:120px}
 .cp-module{top:25px}
}
@media(max-width:780px){
 #view-settings .settings-card{padding:17px}
 #view-settings .settings-card .form-grid,#view-settings .provider-grid{grid-template-columns:minmax(0,1fr)}
 #tuning-details .accordion-body{display:flex;flex-direction:column;gap:12px}
 #view-settings .cp-inspector{width:100%;position:static;order:-1}
 .cp-rack{width:100%}
 .cp-display{min-height:0;margin:8px 0;padding:12px}
 .cp-bars{margin:9px 0;gap:8px}
 .cp-explain{font-size:12px;margin:3px 0 0}
 .cp-caption{font-size:13px}
 .cp-legend{padding:0;border:none;margin-top:9px}
 .cp-flight{padding:13px 0}
 .cp-signal{padding-inline:12px;align-items:flex-start}
 .cp-signal svg{display:none}
 .cp-signal strong{font-size:15px}
 .cp-signal small,.cp-signal span{font-size:11px}
 #view-settings .sticky-inner>.form-hint{display:none}
 #settings-anchor-control em{display:none}
 #view-settings #settings-anchor-control button{font-size:12px;gap:5px;padding-inline:6px}
 #view-settings .settings-card>h3,#tuning-details summary{font-size:16px;padding-right:54px;line-height:1.35;flex-wrap:wrap;gap:6px}
 .cp-module{top:20px;right:17px}
 #view-settings .cp-panel,#view-settings .settings-meta{min-width:0}
 #view-settings .sticky-inner{padding:10px 14px;gap:6px;flex-wrap:wrap}
 #view-settings .sticky-inner>div:last-child{margin-left:auto}
}
@media(max-width:520px){
 .cp-flight{padding:12px 0 10px;border-radius:10px}
 .cp-signal{padding-inline:9px}
 .cp-signal strong{font-size:13px;line-height:1.35;white-space:normal;overflow-wrap:anywhere;min-height:35px;margin:4px 0 5px}
 .cp-signal span{gap:5px}
 .cp-signal span:before{width:4px;height:4px}
 #view-settings .settings-anchor-bar{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr)}
 #view-settings .settings-meta{font-size:10px}
 #view-settings #settings-anchor-control button{text-align:center;flex-direction:column}
 #view-settings .settings-card{padding:14px}
 #view-settings .settings-card .decision-toggle-banner{align-items:flex-start;padding:12px}
 #view-settings .settings-card .decision-toggle-banner .switch{flex:none}
 .cp-scope{display:none}
 .cp-note{margin:0}
 .cp-review{font-size:12px}
 #view-settings .sticky-inner .btn{padding:7px 9px;font-size:12px}
 #view-settings .tune-num{width:65px!important;font-size:13px}
 .cp-control .tune-control-row{gap:5px}
 .cp-bar{gap:6px}
 .cp-delta{font-size:10px}
 .cp-version{font-size:11px}
 #view-settings .ext-mode-panel{padding:10px}
 #view-settings .ext-panel-actions .btn{white-space:normal}
}
.cp-scale{background:none;display:block}
.cp-scale i{position:absolute;height:7px;bottom:0}
.cp-scale .cp-minor{height:4px}
.cp-track .tune-slider{width:calc(100% + 14px);margin:0 -7px;flex:auto;padding:0 7px;background-clip:content-box}
.cp-track:after{left:calc(var(--current,0%) - 7px)}
.cp-track{margin-left:7px;margin-right:11px}
.cp-scale{left:0;right:0}

.cp-bar span:last-child{min-width:4.2em;text-align:right}
.cp-bar span:first-child{min-width:var(--sample-width,3.2em)}
.cp-bar{min-width:0}
.cp-bar span{line-height:1.6}
.cp-display{overflow-wrap:anywhere}
.cp-bars .cp-bar>div{min-width:12px}
.cp-inspector .cp-display{min-height:202px}
.cp-control:focus-within .cp-track:after{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}
.cp-control .cp-delta{letter-spacing:-.03em}
#view-settings .switch input:focus-visible+.slider{outline:2px solid var(--accent);outline-offset:3px}
#view-settings .btn:focus-visible,#view-settings .provider-card:focus-visible,#view-settings button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
#view-settings .provider-card{transition:background .2s,box-shadow .2s}
@media(prefers-reduced-motion:no-preference){
 .cp-bar{transition:color .24s}
 .cp-bar b{transition:left .15s ease-out}
 .cp-bar i{transition:width .15s,background .2s}
 .cp-signal svg,.cp-signal span{transition:color .3s,opacity .3s}
 #view-settings .settings-card:not([hidden]){animation:cpReveal .2s ease-out}
 @keyframes cpReveal{from{opacity:.55;transform:translateY(4px)}to{opacity:1;transform:none}}
}
@media(max-width:780px){
 #view-settings #tuning-details .accordion-body{display:flex;gap:6px}
 #view-settings .cp-inspector{display:contents}
 .cp-title{order:-5}.cp-legend{order:-4;margin-top:0}
 #view-settings .cp-inspector .cp-display{order:-3;position:sticky;top:110px;z-index:4;min-height:0;margin:4px 0 8px;box-shadow:var(--shadow)}
 .cp-caption{order:-2}.cp-explain{order:-1;margin:0 0 10px}
 .cp-inspector #btn-reset-tuning{order:2}
 .cp-control{scroll-margin-top:315px}
 .cp-control>.form-hint{position:static;clip-path:none;width:auto;height:auto;display:none}
 .cp-control>.form-hint{display:block}
 #view-settings .cp-inspector .cp-caption,#view-settings .cp-inspector .cp-explain{display:none}
}
@media(max-width:640px){
 #view-settings .cp-inspector .cp-display{top:6px}
 .cp-control{scroll-margin-top:205px}
}
@media(max-height:560px){
 #view-settings .cp-inspector .cp-display,#view-settings .cp-inspector,#view-settings .settings-anchor-bar{position:static}
}
@media(max-width:380px){
 .cp-bar{font-size:10px;gap:5px}
 .cp-display{padding:9px}
 .cp-control label .form-hint{margin:0}
}


/* === ab-linked-style === */
/* Linked configuration, sharing the original inputs. */
:root{--ln-dim:#456074;--ln-txt:#a4becf;--ln-amber:#ffbf6a;--ln-warn:#392f23;--ln-muted:#13283a;--ln-fill:#0c3740;--ln-edge:#1d625f}
html[data-theme=dark]{--ln-edge:#23746c}
#view-settings:not(.ln-on) :is(.ln-intro,.ln-board,.ln-jump){display:none}
#view-settings.ln-on{grid-template-columns:16% minmax(0,1fr) 42%;gap:17px}
#view-settings.ln-on .cp-panel{grid-column:2}
#view-settings.ln-on .settings-card{padding:18px}
#view-settings.ln-on .cp-module{top:23px;right:18px}
#view-settings.ln-on .settings-card>h3,#view-settings.ln-on summary{font-size:16px;padding-right:56px;margin-bottom:14px}
#view-settings.ln-on #settings-anchor-control button{padding:12px 9px;gap:6px;font-size:13px}
#view-settings.ln-on .cp-signal svg{width:70px}
#view-settings.ln-on .cp-flight{padding-block:12px}
#view-settings.ln-on .provider-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
#view-settings.ln-on .provider-card{padding:12px}
#view-settings.ln-on .provider-card-title{font-size:13px}
#view-settings.ln-on .decision-toggle-banner{padding:12px;align-items:flex-start}
#view-settings.ln-on .form-grid{gap:6px 10px}
#view-settings.ln-on .toggle-row{gap:10px}
#view-settings.ln-on .switch{flex-shrink:0}
#view-settings.ln-on #tuning-details .accordion-body{display:block}
#view-settings.ln-on .cp-inspector{display:contents}
#view-settings.ln-on .cp-inspector :is(.cp-display,.cp-explain,.cp-title,.cp-caption){display:none}
#view-settings.ln-on .cp-rack .cp-control{padding:7px 9px;margin:0 -9px}
#view-settings.ln-on .cp-control>.form-hint{display:none}
#view-settings.ln-on .cp-control.cp-active>.form-hint{display:block;clip-path:none;position:static;width:auto;height:auto;font-size:12px;line-height:1.55}
#view-settings.ln-on .cp-legend{margin-top:12px}
#view-settings.ln-on #sec-tuning-badge{display:none}
#view-settings.ln-on .cp-control .form-label{font-size:12.5px}
#view-settings.ln-on .cp-rack .cp-group{margin-top:12px}
#view-settings.ln-on .cp-rack .tune-num{width:69px!important}
.ln-intro{padding:11px 13px;border-radius:9px;border-left:3px solid var(--amber);background:var(--amber-soft);font-size:12.5px;line-height:1.65;color:var(--amber-ink);margin-bottom:14px}
.ln-intro strong{display:block;font-size:13px}
.ln-board{display:flex;flex-direction:column;min-width:0;background:var(--paper);color:var(--ink);border:1px solid var(--line);border-radius:16px;box-shadow:var(--shadow);padding:15px;gap:11px;position:sticky;top:78px;grid-column:3;grid-row:2;scroll-margin-top:108px}
.ln-head,.ln-presets,.ln-steps,.ln-run{display:flex;align-items:center;gap:6px}
.ln-head{justify-content:space-between;flex-wrap:wrap;min-height:32px}
.ln-heading{font-size:16px;font-weight:650;letter-spacing:-.02em}
.ln-board button,.ln-jump{border:0;border-radius:7px;cursor:pointer;font:600 12px/1.35 var(--sans);transition:background-color .15s;padding:7px 12px}
.ln-board button:disabled{opacity:.5;cursor:default}
.ln-board button:focus-visible,.ln-jump:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.ln-run,.ln-jump{background:var(--accent);color:var(--accent-on)}
.ln-run:before{content:"";border:5px solid transparent;border-left:7px solid currentColor;border-right:none}
.ln-run.ln-stop:before{width:8px;height:8px;border:0;background:currentColor}
.ln-presets{align-self:flex-start;background:var(--inset-bg);border:1px solid var(--line);border-radius:9px;gap:0;padding:2px}
.ln-presets button{color:var(--muted);background:transparent;padding:5px 11px;font-weight:500}
.ln-presets .ln-chosen{background:var(--paper);box-shadow:var(--shadow);color:var(--accent)}
.ln-browser .ln-presets,.ln-back,.ln-jump{display:none}
.ln-graph{border-radius:12px;padding:8px 3px;background:linear-gradient(90deg,var(--cp-grid) 1px,transparent 1px) 0 0/19px 19px,linear-gradient(var(--cp-grid) 1px,transparent 1px) 0 0/19px 19px,var(--navy);border:1px solid var(--cp-rule)}
.ln-graph svg{display:block;width:100%;height:auto;margin:auto;max-height:430px}
.ln-graph text{font:600 14px var(--sans);fill:var(--light)}
.ln-graph text.sub{font:12px var(--sans);fill:var(--ln-txt)}
.ln-graph .ln-node rect{fill:var(--ln-muted);stroke:var(--ln-dim)}
.ln-graph .main rect{fill:var(--ln-fill);stroke:var(--ln-edge)}
.ln-graph .main text,.ln-graph .ln-dots{fill:var(--mint)}
.ln-graph .warn rect{fill:var(--ln-warn);stroke:var(--ln-amber)}
.ln-graph .warn text,.ln-graph .tag.gold{fill:var(--ln-amber)}
.ln-graph .selected:not(.muted) rect{stroke:var(--mint);stroke-width:1.7}
.ln-graph .ln-node.muted{opacity:.41}
.ln-graph .line{fill:none;stroke:var(--mint);stroke-width:1.7}
.ln-graph .line.loop{stroke-dasharray:3 4}
.ln-graph .line.muted{stroke:var(--ln-dim);stroke-dasharray:3 4}
.ln-graph .line.amber{stroke:var(--ln-amber);stroke-width:2}
.ln-graph .arr-mint{fill:var(--mint)}.ln-graph .arr-amber{fill:var(--ln-amber)}.ln-graph .arr-muted{fill:var(--ln-dim)}
.ln-graph .tag{fill:var(--mint);font:500 12px var(--sans)}
.ln-graph .tag.quiet{fill:var(--ln-txt)}
.ln-graph .line.live{stroke-dasharray:6 4;animation:lnSlide .7s linear infinite}
.ln-graph .line[data-link=bypass]{animation:lnIntro .48s ease-out}
@keyframes lnSlide{to{stroke-dashoffset:-20}}
@keyframes lnIntro{from{stroke-dasharray:0 300}to{stroke-dasharray:300 0}}
.ln-foot{min-height:58px;padding:0 2px}
.ln-result{font-size:13px;line-height:1.55;font-weight:600}
.ln-why{font-size:12px;line-height:1.55;color:var(--muted);margin-top:3px}
.ln-steps{display:flex;align-items:stretch;gap:5px}
.ln-steps span{display:flex;flex-direction:column;flex:1;gap:3px;font-size:12px;min-width:0;text-align:center;padding:6px 1px;border-radius:7px;background:var(--inset-bg);color:var(--muted);overflow-wrap:anywhere}
.ln-steps b{font:11px var(--mono);color:inherit}
.ln-steps .ln-future{opacity:.46;text-decoration:line-through}
.ln-steps .ln-past{background:var(--accent-soft);color:var(--accent)}
.ln-steps .ln-here{background:var(--accent);color:var(--accent-on)}
.ln-label{font-size:11.5px;color:var(--text-3);text-align:center}
@media(min-width:1061px) and (max-width:1180px){
 #view-settings.ln-on{grid-template-columns:155px minmax(0,1fr) 41%;gap:12px}
 #view-settings.ln-on #settings-anchor-control em{display:none}
 #view-settings.ln-on .ln-board{padding:12px}
}
@media(max-width:1060px){
 #view-settings.ln-on{grid-template-columns:minmax(0,1fr) 48%;gap:14px}
 #view-settings.ln-on .settings-anchor-bar{grid-column:1/-1}
 #view-settings.ln-on .cp-panel{grid-column:1;grid-row:3;scroll-margin-top:120px}
 .ln-board{grid-column:2;grid-row:3;top:114px;padding:12px;gap:8px}
 #view-settings.ln-on .form-grid{grid-template-columns:minmax(0,1fr)}
}
@media(max-width:880px){
 #view-settings.ln-on .provider-grid{grid-template-columns:minmax(0,1fr)}
 #view-settings.ln-on .settings-card{padding:14px}
 #view-settings.ln-on .cp-module{display:none}
 #view-settings.ln-on .settings-card>h3,#view-settings.ln-on summary{padding-right:0}
}
@media(max-width:759px){
 #view-settings.ln-on{grid-template-columns:minmax(0,1fr)}
 .ln-board{grid-column:1;grid-row:4;position:relative;top:auto;scroll-margin-top:120px}
 .ln-back{display:block;color:var(--accent);background:var(--accent-soft)}
 .ln-jump{display:block;grid-column:1;grid-row:3;align-self:end;justify-self:end;position:sticky;bottom:10px;z-index:4;margin-right:6px;box-shadow:var(--shadow-pop)}
 #view-settings.ln-on:has(#cfg-sticky-bar:not(.hidden)) .ln-jump{bottom:88px}
 #view-settings.ln-on .cp-panel{margin-bottom:42px}
 #view-settings.ln-on .cp-control.cp-active>.form-hint{display:block}
 #view-settings.ln-on .cp-control{scroll-margin-top:135px}
}
@media(max-width:640px){.ln-board,#view-settings.ln-on .cp-panel{scroll-margin-top:12px}}
@media(max-width:460px){.ln-board{padding:9px}.ln-graph{padding:6px 0}.ln-steps span{font-size:11px}}
@media(prefers-reduced-motion:reduce){.ln-graph *{animation:none!important}}


#view-settings.ln-on .toggle-row{flex-wrap:nowrap}
#view-settings.ln-on .toggle-row>div{min-width:0}
.ln-graph .line.loop{stroke-dasharray:3 4}
.ln-graph .line[data-link=loop]{stroke-width:1.25}
.ln-graph .ln-node.neutral rect{stroke-dasharray:3 3}
.ln-graph .ln-node.muted rect{stroke-dasharray:4 3}
.ln-graph .ln-node.warn.selected rect{stroke:var(--ln-amber)}
.ln-graph .line.live[data-link=bypass]{animation:lnSlide .7s linear infinite}
.ln-steps .ln-past.ln-fail{background:var(--amber-soft);color:var(--amber-ink)}
.ln-head .ln-run:hover{filter:brightness(1.08)}
@media(max-height:850px) and (min-width:760px){
 .ln-board{gap:8px;padding:12px}
 .ln-graph svg{max-height:clamp(290px,45vh,375px)}
 .ln-foot{min-height:0}
}
@media(max-width:759px){
 #view-settings.ln-on .ln-jump{grid-row:3;position:static;justify-self:stretch;margin:0;align-self:start;background:var(--accent-soft);color:var(--accent);box-shadow:none;min-height:36px}
 #view-settings.ln-on .cp-panel{grid-row:4;margin:0}
 .ln-board{grid-row:5}
 #view-settings.ln-on .cp-control>.form-hint{display:block;clip-path:none;position:static;width:auto;height:auto;font-size:12px}
 #view-settings.ln-on #settings-anchor-control button{justify-content:flex-start}
 #view-settings.ln-on #settings-anchor-control .cp-dirty span:after{position:absolute;margin:2px 0 0 1px}
}
@media(prefers-reduced-motion:reduce){.ln-graph .line.live[data-link=bypass]{animation:none}}


/* Linked settings: a single page beneath the secondary navigation. */
#view-settings:not(.ln-on) .ln-index,.ln-preview-dialog:not([open]){display:none}
#view-settings.ln-on{
 --ln-top:69px;--ln-pin:135px;--ln-save:0px;
 grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);
 column-gap:20px;row-gap:0
}
#view-settings.ln-on .cp-flight{grid-column:1/-1;grid-row:1}
#view-settings.ln-on .settings-anchor-bar{
 grid-column:1/-1;grid-row:2;position:sticky;top:var(--ln-top);z-index:12;
 display:flex;align-items:center;justify-content:space-between;gap:14px;min-width:0;
 padding:12px 0;background:var(--bg);isolation:isolate
}
#view-settings.ln-on .cp-label,#view-settings.ln-on .cp-module{display:none}
#view-settings.ln-on #settings-anchor-control{
 display:flex;flex-direction:row;align-items:stretch;width:auto!important;flex-wrap:nowrap;max-width:none;
 border:1px solid var(--line);background:var(--paper);border-radius:11px;box-shadow:var(--shadow);padding:4px;gap:3px
}
#view-settings.ln-on #settings-anchor-control .seg-btn{
 flex:none!important;padding:8px 17px;flex-direction:row;justify-content:center;line-height:1.35;gap:9px;
 min-height:36px;border-radius:7px;background:transparent;color:var(--muted);font-size:13px;white-space:nowrap
}
#view-settings.ln-on #settings-anchor-control .seg-btn.active{background:var(--accent-soft);color:var(--accent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--accent) 13%,transparent)}
#view-settings.ln-on #settings-anchor-control .seg-btn:not(.active):hover{background:var(--inset-bg);color:var(--ink)}
#view-settings.ln-on #settings-anchor-control em{display:none}
#view-settings.ln-on .cp-version{border:0;margin:0 0 0 auto;padding:0 5px 0 0;white-space:nowrap}
#view-settings.ln-on .settings-meta{margin:0;padding:0 2px 0 14px;border-left:1px solid var(--line);font-size:11px}
#view-settings.ln-on #settings-notice:not(.hidden){
 display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;margin:0 0 14px;
 background:var(--inset-bg);border:0;border-radius:8px;flex-wrap:nowrap
}
#view-settings.ln-on #settings-notice button{flex:none;margin:0}
#view-settings.ln-on #settings-notice .console-notice-title{display:none}
#view-settings.ln-on .cp-panel{grid-column:1;grid-row:3;display:grid;gap:18px;min-width:0;align-self:start;margin:0}
#view-settings.ln-on .settings-card{position:relative;padding:22px;scroll-margin-top:var(--ln-pin)}
#view-settings.ln-on .settings-card>h3,#view-settings.ln-on #tuning-details summary{font-size:17px;padding-right:60px}
#view-settings.ln-on .ln-index{position:absolute;right:22px;top:26px;color:var(--text-3);font:12px var(--mono)}
#view-settings.ln-on .cp-panel :is(input,select,button,summary,[tabindex]){scroll-margin-top:calc(var(--ln-pin) + 20px);scroll-margin-bottom:calc(var(--ln-save) + 24px)}
#view-settings.ln-on .cp-control{scroll-margin-top:calc(var(--ln-pin) + 12px)}
#view-settings.ln-on #sec-tuning-card .cp-control>.form-hint{display:block;height:auto;width:auto;position:static;clip-path:none;font-size:12px;line-height:1.55}
#view-settings.ln-on #sec-tuning-card .cp-control{padding-block:10px}
#view-settings.ln-on .ln-board{
 grid-column:2;grid-row:3;align-self:start;top:var(--ln-pin);position:sticky;
 gap:10px;padding:15px;min-width:0
}
#view-settings.ln-on .ln-graph svg{max-height:clamp(286px,calc(100dvh - var(--ln-pin) - var(--ln-save) - 305px),430px)}
#view-settings.ln-on .ln-jump,#view-settings.ln-on .ln-back{display:none}
#view-settings.ln-on .ln-result{font-size:13px}
@media(min-width:760px) and (max-height:880px){
 #view-settings.ln-on .ln-board{padding:12px;gap:7px}
 #view-settings.ln-on .ln-foot{min-height:0}
 #view-settings.ln-on .ln-graph{padding-block:5px}
 #view-settings.ln-on .ln-graph svg{max-height:clamp(270px,calc(100dvh - var(--ln-pin) - var(--ln-save) - 257px),410px)}
 #view-settings.ln-on .ln-steps span{padding-block:4px;gap:1px}
}
@media(min-width:760px) and (max-height:700px){
 #view-settings.ln-on .ln-board{max-height:calc(100dvh - var(--ln-pin) - var(--ln-save) - 10px);overflow:auto}
}
@media(max-width:1120px){
 #view-settings.ln-on{column-gap:14px;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}
 #view-settings.ln-on .settings-card{padding:17px}
 #view-settings.ln-on .ln-index{right:17px;top:22px}
 #view-settings.ln-on .settings-meta{display:none}
 #view-settings.ln-on .settings-anchor-bar{padding:10px 0}
 #view-settings.ln-on .ln-board{padding:11px;gap:8px}
 #view-settings.ln-on #settings-anchor-control .seg-btn{padding:8px 12px}
}
@media(max-width:900px){
 #view-settings.ln-on #settings-anchor-control .seg-btn{padding:7px 10px;gap:5px;font-size:12px}
 #view-settings.ln-on #settings-notice:not(.hidden){flex-wrap:wrap;gap:4px}
 #view-settings.ln-on #settings-anchor-control{min-width:0}
 #view-settings.ln-on .settings-anchor-bar{gap:8px}
 #view-settings.ln-on .cp-version{white-space:normal}
}
@media(max-width:759px){
 #view-settings.ln-on{grid-template-columns:minmax(0,1fr)}
 #view-settings.ln-on .settings-anchor-bar{flex-direction:column;gap:6px;align-items:stretch;padding:7px 0}
 #view-settings.ln-on #settings-anchor-control{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;padding:3px}
 #view-settings.ln-on #settings-anchor-control .seg-btn{justify-content:center;text-align:center;padding:6px 3px;white-space:normal;gap:3px}
 #view-settings.ln-on .cp-version,#view-settings.ln-on>.ln-board{display:none}
 #view-settings.ln-on .settings-anchor-bar .ln-jump{display:flex;align-self:stretch;align-items:center;justify-content:center;min-height:30px;padding:5px 8px;position:static;background:var(--accent-soft);color:var(--accent);margin:0}
 #view-settings.ln-on .ln-preview-dialog[open]{display:block;color:var(--ink);padding:0;background:var(--paper);border:1px solid var(--line);border-radius:16px;max-width:min(490px,96vw);width:100%;max-height:94dvh;overflow:auto;margin:auto;overscroll-behavior:contain}
 .ln-preview-dialog::backdrop{background:color-mix(in srgb,var(--deep) 65%,transparent)}
 body:has(.ln-preview-dialog[open]){overflow:hidden}
 #view-settings.ln-on .ln-preview-dialog .ln-board{position:static;border:none;padding:12px;gap:8px;display:flex}
 #view-settings.ln-on .ln-preview-dialog .ln-head{padding-right:37px}
 #view-settings.ln-on .ln-preview-dialog .ln-close{position:absolute;top:12px;right:10px;width:31px;height:31px;border:0;border-radius:8px;background:var(--inset-bg);color:var(--muted);font-size:21px;cursor:pointer;z-index:1}
 #view-settings.ln-on .ln-preview-dialog .ln-back{display:block}
 #view-settings.ln-on .ln-graph svg{max-height:45dvh}
 #view-settings.ln-on .ln-preview-dialog .ln-heading{font-size:14px}
}
@media(max-width:560px){
 #view-settings.ln-on #settings-anchor-control svg{display:none}
 #view-settings.ln-on #settings-anchor-control .seg-btn{min-width:0;min-height:34px;font-size:12px}
 #view-settings.ln-on .settings-card{padding:14px}
 #view-settings.ln-on .ln-index{top:19px;right:14px}
 #view-settings.ln-on .cp-panel{gap:12px}
}



/* === ab-polish === */
/* Shared configuration notice & two-state sticky flight deck */
.cp-overview{grid-column:1/-1;grid-row:1;min-width:0}
.cp-flight-sentinel{grid-column:1/-1;grid-row:1;align-self:end;height:1px;pointer-events:none}
#view-settings .cp-overview #settings-notice:not(.hidden){
 display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 16px;
 padding:11px 16px;background:var(--paper);border:1px solid var(--line);border-radius:10px;margin:0 0 14px
}
#view-settings.ln-on .cp-flight{grid-column:1/-1;grid-row:2;padding-block:0;margin-bottom:14px;transition:border-radius .18s ease,box-shadow .18s ease}
#view-settings.ln-on .cp-signal{cursor:pointer;position:relative;padding:13px clamp(18px,2.3vw,30px);transition:background .18s ease,padding .18s ease}
#view-settings.ln-on .cp-signal:hover{background:rgba(105,255,223,.06)}
#view-settings.ln-on .cp-signal:focus-visible{outline:2px solid var(--mint);outline-offset:-2px}
#view-settings.ln-on .cp-signal.is-active{background:rgba(105,255,223,.11)}
#view-settings.ln-on .cp-signal.is-active::after{content:"";position:absolute;left:18px;right:18px;bottom:0;height:2.5px;border-radius:2px 2px 0 0;background:var(--mint);box-shadow:0 0 8px var(--mint)}
#view-settings.ln-on .cp-signal.is-active small{color:var(--light)}
#view-settings.ln-on .cp-signal.cp-dirty span::after{display:none}
#view-settings.ln-on .cp-signal.cp-dirty small::after{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--ln-amber);margin-left:7px;vertical-align:1px}
@media(min-width:760px){
 #view-settings.ln-on .settings-anchor-bar{display:none}
 #view-settings.ln-on .cp-flight{position:sticky;top:var(--ln-top);z-index:12}
 #view-settings.ln-on .cp-flight.is-stuck{border-radius:0 0 14px 14px;box-shadow:var(--shadow-pop)}
 #view-settings.ln-on .cp-flight.is-stuck .cp-signal{padding:9px clamp(14px,1.8vw,24px)}
 #view-settings.ln-on .cp-flight.is-stuck .cp-signal svg{display:none}
 #view-settings.ln-on .cp-flight.is-stuck .cp-signal>div{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px}
 #view-settings.ln-on .cp-flight.is-stuck .cp-signal small{font-size:11px}
 #view-settings.ln-on .cp-flight.is-stuck .cp-signal strong{font-size:14px;line-height:1.3;margin:0}
 #view-settings.ln-on .cp-flight.is-stuck .cp-signal span{flex-basis:100%;font-size:11px;margin-top:1px}
}
@media(max-width:759px){
 #view-settings.ln-on .cp-flight{position:static;margin-bottom:6px}
 #view-settings.ln-on .cp-signal{padding:11px 12px}
 #view-settings.ln-on .settings-anchor-bar{grid-row:3}
 #view-settings.ln-on .cp-panel{grid-row:4}
}
#view-settings .cp-overview #settings-notice .console-notice-body{display:flex;align-items:center;gap:9px;flex:1 1 330px}
#view-settings .cp-overview #settings-notice .console-notice-icon{display:block;flex:none;color:var(--accent)}
#view-settings .cp-overview #settings-notice .console-notice-title,#hint-api-key{display:none}
#view-settings .cp-overview #settings-notice .console-notice-desc{font-size:13px;color:var(--muted)}
#view-settings .cp-overview #settings-notice button{margin:0 0 0 auto}
.ab-brand{display:inline-grid;place-items:center;flex:none;overflow:hidden}
.ab-brand img{display:block;object-fit:contain;height:100%;width:100%}
#view-settings [data-provider]{position:relative;display:grid;grid-template-columns:32px minmax(0,1fr);gap:5px 10px;align-content:start;align-items:center}
#view-settings [data-provider] .ab-brand{width:32px;height:32px;border-radius:9px}
#view-settings [data-provider] .ab-google{width:29px;height:29px;margin:1.5px}
#view-settings [data-provider] .provider-card-title{padding-right:17px;margin:0;line-height:1.32;font-size:14px}
#view-settings [data-provider] .provider-card-title:before{position:absolute;right:12px;top:21px;margin:0}
#view-settings [data-provider] .provider-card-sub{grid-column:1/-1;margin:0}
#view-settings .test-bar{justify-content:flex-start}
.ab-routes summary{cursor:pointer;display:grid;grid-template-columns:1fr auto;gap:7px;align-items:center;font-size:12.5px;color:var(--muted);list-style:none}
.ab-routes summary::-webkit-details-marker{display:none}
.ab-routes summary:after{content:"";grid-area:1/2;width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg);margin:0 4px 3px}
.ab-routes[open] summary:after{transform:rotate(225deg);margin-top:4px}
.ab-routes summary:hover,.ab-routes[open] summary{color:var(--accent)}
.ab-routes summary .is-split{grid-column:1/-1}
.ab-routes .flow-route-list{margin-top:10px}
.ab-route .branch{fill:none;stroke:currentColor;stroke-width:1.8}
.ab-route .ab-line{stroke-width:2.1}
.ab-route .ab-fast{color:var(--emerald)}
.ab-route .ab-ai{color:var(--indigo)}
/* Local MCP connections */
#view-mcp{max-width:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:17px;align-items:stretch}
#view-mcp .settings-card{margin:0;display:flex;flex-direction:column;min-width:0;padding:24px 26px}
#view-mcp .settings-card:has(#agent-install-list),#mcp-first-prompt-card,#mcp-key-notice,#view-mcp .settings-card:has(.mcp-tool-grid),#view-mcp .settings-card:has(#mcp-cli-title){grid-column:1/-1}
#mcp-first-prompt-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:4px}
#mcp-first-prompt-head h3{margin:0}
.first-prompt-pill{font-size:11px;font-weight:600}
#mcp-first-prompt-code{white-space:pre-wrap;word-break:break-word;line-height:1.6}
#view-mcp .settings-card h3{font-weight:650;font-size:17px;margin:0 0 8px}
#view-mcp .ab-mcp-head h3{font-size:20px;margin:0;line-height:1.4}
.ab-mcp-head{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:7px}
#ab-mcp-count{color:var(--accent);background:var(--accent-soft);font-size:12px;font-weight:600;border-radius:20px;padding:5px 12px;font-variant-numeric:tabular-nums;white-space:nowrap}
#ab-mcp-count:before{content:"";display:inline-block;width:6px;height:6px;background:var(--emerald);margin-right:7px;vertical-align:2px;border-radius:50%}
#view-mcp .settings-desc{margin:0 0 16px;line-height:1.6;color:var(--text-3);font-size:13px;overflow-wrap:anywhere}
#view-mcp .agent-rules-toggle{align-items:center;padding:13px 16px;margin:0 0 16px;box-shadow:none;border-radius:10px;gap:16px;background:var(--inset-bg)}
#view-mcp .agent-rules-toggle .switch{flex:none}
#view-mcp .agent-rules-toggle .toggle-sub{font-size:12.5px;line-height:1.6}
#agent-install-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:0}
#agent-install-list .agent-row{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:14px;border-radius:12px;padding:18px 16px;border:1px solid var(--line);background:var(--paper);min-width:0;transition:border-color .2s,background .2s}
#agent-install-list .agent-row:hover,#agent-install-list .agent-row:focus-within{border-color:var(--base-bar);background:var(--inset-bg)}
#agent-install-list .ab-brand{width:44px;height:44px;border-radius:11px;background:var(--inset-bg);padding:6px;color:var(--ink)}
#agent-install-list .ab-codex{padding:4px;background:transparent}
#agent-install-list .ab-claude-code,#agent-install-list .ab-claude-desktop{background:color-mix(in srgb,var(--amber-soft) 60%,var(--paper))}
html[data-theme=dark] #agent-install-list :is(.ab-windsurf,.ab-cursor,.ab-cline,.ab-roo-code,.ab-vscode-copilot,.ab-zed) img{filter:invert(1)}
#agent-install-list .agent-info{grid-column:2;gap:6px}
#agent-install-list .agent-name-row{display:flex;gap:5px 7px;font-size:15px;flex-wrap:wrap;align-items:center}
#agent-install-list .agent-name-row>span:first-child{margin-right:3px;white-space:nowrap}
#agent-install-list .badge{font-size:11px;font-weight:550;padding:3px 6px;line-height:1.4}
#agent-install-list .agent-path{margin:0;font-size:11.5px;line-height:1.5;word-break:normal;overflow-wrap:anywhere}
#agent-install-list .agent-actions{grid-column:3}
#agent-install-list .btn{padding:9px 13px;min-width:86px;font-size:12px;white-space:nowrap}
#agent-install-list .btn:disabled{background:transparent;border-color:transparent;display:flex;gap:6px;align-items:center;opacity:1}
#agent-install-list .btn:disabled:before{content:"";width:9px;height:5px;transform:rotate(-45deg);border:solid var(--accent);border-width:0 0 2px 2px;margin-bottom:3px}
#view-mcp .test-bar{margin-top:auto;padding-top:15px}
#view-mcp .code-box{line-height:1.6;margin:0;font-size:12px;max-height:224px}
#view-mcp #mcp-client-control{align-self:flex-start;flex-wrap:wrap;gap:2px;max-width:100%}
#view-mcp #mcp-client-control button{white-space:normal}
#view-mcp .mcp-tool-grid{margin-top:0;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
#view-mcp .mcp-tool-item{grid-column:auto!important;min-width:0}
#view-mcp .mcp-tool-item .mono{color:var(--accent);font-size:13px}
#view-mcp .mcp-tool-item .form-hint{font-size:12px}
@media(max-width:1120px){
 #agent-install-list .agent-row{padding:14px;grid-template-columns:38px minmax(0,1fr) auto;gap:10px}
 #agent-install-list .ab-brand{width:38px;height:38px}
 #view-mcp .mcp-tool-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media(max-width:940px){
 #view-mcp{grid-template-columns:minmax(0,1fr)}
 #view-mcp .settings-card{padding:18px}
 #agent-install-list{grid-template-columns:minmax(0,1fr)}
 #view-mcp .mcp-tool-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 #view-mcp .mcp-tool-item:last-child{grid-column:1/-1!important}
}
@media(max-width:570px){
 #view-mcp .settings-card{padding:15px}
 #view-mcp .ab-mcp-head h3{font-size:17px}
 #agent-install-list .agent-row{grid-template-columns:34px minmax(0,1fr);align-items:start;padding:13px}
 #agent-install-list .ab-brand{width:34px;height:34px}
 #agent-install-list .agent-actions{grid-column:1/-1;justify-content:flex-end}
 #agent-install-list .agent-actions:has(button:disabled){display:none}
 #agent-install-list .agent-name-row>span:first-child{width:100%;white-space:normal}
 #view-mcp .mcp-tool-grid{grid-template-columns:minmax(0,1fr)}
 #view-mcp .agent-rules-toggle{align-items:flex-start;padding:12px}
}

.brand-ver{white-space:nowrap}
@media(min-width:1291px){
 html[lang^=en] .topbar-inner{gap:8px}
 html[lang^=en] .nav-tabs .nav-tab{padding-inline:6px}
}
@media(max-width:570px){
 #agent-install-list .agent-actions:has(button:disabled){display:flex;grid-column:2;justify-content:flex-start}
 #agent-install-list .agent-actions .btn:disabled{padding:0;min-height:20px;min-width:0}
 #agent-install-list .agent-actions .btn:not(:disabled){width:100%}
}
#flow-pipeline-host.ab-two-layer .ab-ai{color:var(--amber)}
#view-mcp .mcp-tool-item .form-hint{display:block;overflow-wrap:break-word;line-height:1.65}
#view-mcp .mcp-tool-item .mono{overflow-wrap:anywhere}
#view-mcp .agent-rules-toggle .switch input:focus-visible+.slider{outline:2px solid var(--accent);outline-offset:3px}
.ab-routes summary:focus-visible{outline:2px solid var(--accent);outline-offset:3px}



/*
TypeSafe AI mark: https://typesafe.ai/ · Other icons: https://github.com/lobehub/lobe-icons
MIT License

Copyright (c) 2023 LobeHub

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

/* === ab-system-style === */
:root{--sys-gold:#ffbd46;--sys-blue:#1359bc;--sys-plum:#5943ac;--sys-dim:#01152a77;--sys-veil:#ffffff13}
html[data-theme=dark]{--sys-blue:#84baff;--sys-plum:#b4adff;--sys-dim:#020915ae}
#view-system{max-width:none;display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);align-items:stretch;gap:18px;padding-bottom:80px}
#view-system>.card{min-width:0;padding:22px 25px;margin:0}
#view-system h3{font-size:18px;letter-spacing:0;font-weight:650}
#sec-ui-title{flex:1}
.sys-tune,.sys-chat{display:grid;place-items:center;width:32px;height:32px;background:var(--accent-soft);color:var(--accent);border-radius:10px}
#sec-ui-card .toggle-row{padding:13px 0;gap:10px;align-items:center!important;flex-wrap:nowrap}
#sec-ui-card .toggle-row>div:first-child{min-width:0!important;flex:1;overflow-wrap:anywhere}
#sec-ui-card .toggle-row:last-child{padding-bottom:0;border:none}
#sec-ui-card .toggle-row>div:last-child{justify-content:flex-end;max-width:46%}
#sec-ui-card .toggle-sub{line-height:1.55;margin-top:4px;font-size:12.5px;color:var(--muted)}
#sec-ui-card .toggle-title{font-size:14px;font-weight:600}
#sec-ui-card .switch{flex:none}
#sec-ui-card .toggle-row div:has(>span.hidden:only-child):not(.toggle-row>div:last-child){margin-top:0!important}
#sec-ui-card .toggle-row:has(#reset-stats-confirm-box:not(.hidden)),#sec-ui-card .toggle-row:has(#import-stats-panel:not(.hidden)){display:grid;grid-template-columns:minmax(0,1fr)}
#sec-ui-card .toggle-row:is(:has(#reset-stats-confirm-box:not(.hidden)),:has(#import-stats-panel:not(.hidden)))>div:last-child{max-width:100%;justify-content:flex-start}
#reset-stats-confirm-box{flex-wrap:wrap}
#view-system #sec-about-card{display:flex;flex-direction:column;isolation:isolate;padding:0;overflow:visible}
#sec-about-card .about-brand-head{position:relative;isolation:isolate;overflow:hidden;padding:27px 24px;margin:0;border-radius:var(--r-xl) var(--r-xl) 0 0;border:0;background:radial-gradient(ellipse at 90% 120%,var(--sheen),transparent 62%),linear-gradient(110deg,var(--navy),var(--navy2));color:var(--light);min-height:116px}
#sec-about-card .about-brand-head:before,#sec-about-card .about-brand-head:after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none}
#sec-about-card .about-brand-head:before{background-image:linear-gradient(90deg,var(--glass-edge) 1px,transparent 1px),linear-gradient(var(--glass-edge) 1px,transparent 1px);background-size:23px 23px;opacity:.4;mask-image:linear-gradient(100deg,transparent 10%,black)}
#sec-about-card .about-brand-head:after{inset:auto 6% 10px auto;width:170px;height:105px;border:1px solid var(--glass-edge);transform:skewY(-24deg) skewX(-20deg);border-radius:16px;box-shadow:-18px -18px 0 -1px var(--navy2),-18px -18px 0 var(--glass-edge),18px 18px 0 -1px var(--navy2),18px 18px 0 var(--glass-edge);opacity:.65}
#sec-about-card .about-brand-logo{width:49px;height:49px;filter:drop-shadow(0 0 10px var(--sheen))}
#sec-about-card .about-brand-left{flex:1 1 240px}
#sec-about-card .about-brand-title{font-size:23px;letter-spacing:-.65px;font-weight:700;color:var(--light)}
#sec-about-card .brand-ver{display:none}
#sec-about-card .about-brand-slogan{font-size:12.5px;color:var(--pale);line-height:1.55;margin-top:4px}
#sec-about-card .about-update-box{max-width:100%;flex-shrink:1}
#sec-about-card .about-update-box .btn{background:var(--sys-veil);color:var(--light);border:1px solid var(--glass-edge);height:34px;backdrop-filter:blur(8px);border-radius:9px}
#sec-about-card .about-update-box .btn:hover{background:var(--sheen);border-color:var(--signal)}
#about-info-list{flex:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin:0;padding:10px 24px;gap:0 26px}
#about-info-list .about-info-row{display:flex;align-items:flex-start;justify-content:center;gap:9px;flex-direction:column;flex-wrap:nowrap;border:0;padding:17px 0;min-width:0}
#about-info-list .about-info-row:nth-child(n+3){border-top:1px solid var(--line)}
#about-info-list .about-info-k{display:flex;gap:7px;align-items:center;color:var(--muted);font-size:12.5px}
#about-info-list svg{flex:none;color:var(--accent)}
#about-info-list .about-info-v{font:600 15px/1.3 var(--mono);letter-spacing:-.3px;max-width:100%;overflow-wrap:anywhere;color:var(--ink);text-align:left}
#about-social-row{margin:0 24px;padding:15px 0 18px;gap:10px}
#about-social-row:empty{display:none}
#about-social-row .social-pill{font-size:12px;display:flex;align-items:center;gap:8px;background:var(--inset-bg);color:var(--muted);padding:7px 12px}
#about-social-row .social-pill:hover,#about-social-row details[open] summary{color:var(--accent);background:var(--accent-soft)}
#about-social-row .social-qr-card{position:absolute;bottom:calc(100% + 8px);left:0;z-index:3;background:var(--paper);min-width:182px}
#sec-more-products-card{grid-column:1/-1}
#sec-more-products-card .more-products-head{margin:0 0 18px}
#more-products-title{margin:0 0 4px}
#more-products-desc{font-size:13px;color:var(--muted);margin:0}
#more-products-all-link{font-size:13px;font-weight:600;white-space:nowrap}
#more-products-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px}
#more-products-grid .more-product-card{--tint:var(--accent);grid-column:span 3;display:flex;position:relative;min-width:0;overflow:hidden;padding:18px 20px;gap:14px;align-items:stretch;border:1px solid var(--line);border-radius:13px;background:var(--paper);box-shadow:none;transition:transform .22s,box-shadow .22s,border-color .22s}
#more-products-grid .more-product-card.sys-app{grid-column:span 2;min-height:202px;background:radial-gradient(ellipse at right bottom,color-mix(in srgb,var(--tint) 13%,transparent),transparent 60%),linear-gradient(125deg,color-mix(in srgb,var(--tint) 4%,var(--paper)),var(--paper));border-color:color-mix(in srgb,var(--tint) 19%,var(--line));padding-bottom:20px}
#more-products-grid .more-product-card.sys-tint-0{--tint:var(--sys-plum)}
#more-products-grid .more-product-card.sys-tint-1{--tint:var(--accent)}
#more-products-grid .more-product-card.sys-tint-2{--tint:var(--sys-blue)}
#more-products-grid .sys-app[data-product=prompulse]{--tint:var(--sys-plum)}
#more-products-grid .sys-app[data-product=kaluli]{--tint:var(--sys-blue)}
#more-products-grid .more-product-card.sys-span-2{grid-column:span 2}
#more-products-grid .more-product-card.sys-span-3{grid-column:span 3}
#more-products-grid .more-product-card.sys-span-6{grid-column:span 6}
#more-products-grid.two-apps .sys-app{grid-column:span 3}
#more-products-grid .more-product-head-left{gap:10px}
#more-products-grid .more-product-top{align-items:center;gap:7px;flex-wrap:wrap}
#more-products-grid .more-product-name{font-size:16px;font-weight:650;color:var(--ink)}
#more-products-grid .more-product-logo{width:34px;height:34px;border-radius:9px;background:var(--paper)}
#more-products-grid .more-product-tag{color:var(--muted);background:var(--chip);font-size:11px;padding:3px 8px}
#more-products-grid .more-product-desc{margin:10px 0 0!important;text-wrap:pretty;line-height:1.7;font-size:13px;color:var(--muted);overflow-wrap:anywhere}
#more-products-grid .more-product-link{font-size:13px;font-weight:600;color:var(--tint);margin-top:auto;align-self:flex-start}
#more-products-grid .sys-app .more-product-link{display:inline-flex;align-items:center;min-height:34px;padding:6px 13px;border-radius:9px;background:color-mix(in srgb,var(--tint) 10%,var(--paper));max-width:calc(100% - 98px)}
.sys-art{position:absolute;right:12px;bottom:6px;width:98px;color:var(--tint);pointer-events:none;transition:transform .35s ease}
#more-products-grid .more-product-card:is(:hover,:focus-visible){transform:translateY(-3px);box-shadow:var(--shadow-pop);border-color:var(--tint)}
#more-products-grid .more-product-card:is(:hover,:focus-visible) .sys-art{transform:rotate(-5deg) translateY(-4px)}
#more-products-grid .sys-app:is(:hover,:focus-visible) .more-product-link{color:var(--paper);background:var(--tint)}
#sys-dock{position:fixed;right:12px;bottom:calc(24px + var(--save-height,0px));display:flex;flex-direction:column;align-items:flex-end;gap:10px;z-index:60}
#sys-dock #floating-star-wrap{position:relative;inset:auto;z-index:0}
#sys-feedback,#sys-dock #about-star-btn{display:inline-flex;justify-content:center;align-items:center;gap:8px;width:158px;height:44px;border:1px solid var(--line);border-radius:14px;cursor:pointer;color:var(--ink);background:var(--paper);font:600 13px/1.3 var(--sans);padding:0;box-shadow:var(--shadow-pop);transition:transform .2s}
#sys-feedback svg{color:var(--accent)}
#sys-dock #about-star-btn{background:var(--navy);color:var(--light);border-color:var(--navy2)}
#sys-dock #about-star-btn svg{color:var(--sys-gold);fill:var(--sys-gold)}
#sys-dock small{display:none}
#sys-dock #about-star-btn:hover,#sys-feedback:hover{transform:translateY(-2px);border-color:var(--emerald)}
html:has(#sys-dialog[open]){overflow:hidden}
#sys-dialog{width:min(508px,calc(100vw - 30px));max-width:none;padding:0;border:0;border-radius:20px;background:var(--paper);color:var(--ink);box-shadow:0 24px 90px var(--sys-dim);margin:auto;max-height:90dvh;overscroll-behavior:contain}
#sys-dialog::backdrop{background:var(--sys-dim);backdrop-filter:blur(5px)}
#sys-dialog[open]{animation:sys-enter .2s ease-out}
@keyframes sys-enter{from{opacity:0;transform:translateY(8px)}}
#sys-dialog #sec-feedback-card{padding:26px 28px;position:relative;margin:0;border:none;box-shadow:none;background:radial-gradient(ellipse at top left,var(--accent-soft),transparent 36%),var(--paper)}
.sys-chat{width:40px;height:40px;border-radius:12px;float:left;margin-right:12px;background:var(--accent);color:var(--accent-on)}
#sys-close{position:absolute;top:27px;right:23px;display:grid;place-items:center;background:transparent;border:0;border-radius:9px;width:34px;height:34px;color:var(--muted);cursor:pointer}
#sys-close:hover{background:var(--chip);color:var(--ink)}
#sys-dialog #fb-title{font-size:20px;line-height:40px;margin:0 40px 0 0}
#sys-dialog #fb-desc{font-size:13px;line-height:1.65;color:var(--muted);margin:12px 0 22px}
#sys-dialog .form-field{display:grid;gap:8px;min-width:0;margin:0 0 18px}
#sys-dialog .form-label{font-size:13px;font-weight:600;color:var(--ink);margin:0}
#sys-dialog #fb-message{font:14px/1.65 var(--sans);min-height:142px;height:clamp(150px,21vh,186px);width:100%;margin:0;resize:vertical;padding:14px;border:1px solid var(--line);background:var(--inset-bg);color:var(--ink);border-radius:12px}
#sys-dialog #fb-message:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft);background:var(--paper)}
#sys-dialog #fb-message::placeholder{color:var(--text-3)}
.sys-notes,.sys-notes>span{display:flex;align-items:center;gap:5px;justify-content:space-between;font-size:12px;color:var(--muted)}
.sys-notes svg,#sys-count{flex:none}
#sys-count{font-family:var(--mono)}
#sys-dialog .test-bar{margin:21px 0 0;padding:18px 0 0;border-top:1px solid var(--line);display:flex;justify-content:flex-end;flex-wrap:wrap;gap:10px}
#sys-dialog .test-bar .btn{height:38px;min-width:82px;border-radius:10px}
#sys-dialog #fb-status{order:-1;flex-basis:100%;white-space:normal;overflow-wrap:anywhere;line-height:1.5;height:auto}
@media(max-width:1599px){
 #sys-dock{right:12px}
 #sys-feedback,#sys-dock #about-star-btn{width:78px;height:64px;flex-direction:column;gap:5px}
 #sys-dock span{display:none}
 #sys-dock small{display:block;font-size:11px;font-weight:600}
}
@media(max-width:1399px){
 #sys-feedback,#sys-dock #about-star-btn{width:44px;height:44px}
 #sys-dock small{display:none}
 #sys-dock :is(button,a):is(:hover,:focus-visible) span{display:block;position:absolute;right:calc(100% + 8px);background:var(--navy);color:var(--light);padding:8px 12px;border-radius:8px;white-space:nowrap;box-shadow:var(--shadow-pop)}
 #sys-feedback{position:relative}
}
@media(max-width:1100px){
 #view-system>.card{padding:18px}
 #more-products-grid .more-product-card{padding:15px}
 #about-info-list{padding:8px 18px}
 #about-social-row{margin:0 18px}
 #sec-about-card .about-brand-head{padding:20px 18px}
 #about-social-row .social-pill{font-size:11px;padding:6px 8px}
}
@media(max-width:960px){
 #view-system{grid-template-columns:minmax(0,1fr)}
 #more-products-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 #more-products-grid .more-product-card,#more-products-grid .more-product-card.sys-app,#more-products-grid .more-product-card:is(.sys-span-2,.sys-span-3,.sys-span-6){grid-column:span 1}
 #more-products-grid .more-product-card:last-child:nth-child(odd){grid-column:1/-1}
}

@media(max-width:1359px){
 main.container{padding-right:70px}
}
@media(min-width:1360px) and (max-width:1420px){main.container{padding-right:74px}}
@media(max-height:830px) and (min-width:1080px){
 #view-system{gap:14px}
 #view-system #sec-ui-card{padding:16px 22px}
 #sec-ui-card .toggle-row{padding:9px 0}
 #sec-ui-card .toggle-row:last-child{padding-bottom:0}
 #sec-ui-card .toggle-sub{margin-top:2px}
 #sec-about-card .about-brand-head{min-height:96px;padding-block:18px}
 #about-info-list .about-info-row{padding:12px 0}
 #view-system #sec-more-products-card{padding-block:16px}
 #sec-more-products-card .more-products-head{margin-bottom:12px}
 #more-products-grid .more-product-card.sys-app{padding-block:14px;gap:10px;min-height:166px}
 #more-products-grid .more-product-desc{margin-top:6px!important}
 .sys-art{width:82px;bottom:4px}
}
@media(max-width:760px){
 #sec-ui-card .toggle-row:has(>button),#sec-ui-card .toggle-row:has(>div:last-child){display:grid;grid-template-columns:minmax(0,1fr)}
 #sec-ui-card .toggle-row>div:last-child{max-width:100%;justify-content:flex-start}
 #more-products-grid{grid-template-columns:minmax(0,1fr)}
 #more-products-grid .more-product-card:last-child:nth-child(odd){grid-column:span 1}
 #about-info-list{grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))}
}
@media(prefers-reduced-motion:reduce){#sys-dialog[open]{animation:none}#more-products-grid .more-product-card,.sys-art{transition:none}}
#more-products-grid .sys-app .more-product-desc{text-wrap:balance}
@media(min-width:1360px) and (max-width:1399px){
 #sys-dock{right:9px}
 #sys-feedback,#sys-dock #about-star-btn{width:60px;height:60px}
 #sys-dock small{display:block;font-size:10px}
 #sys-dock :is(button,a):is(:hover,:focus-visible) span{display:none}
}
@media(min-width:1080px) and (max-height:750px){
 #sec-ui-card .toggle-row{padding:7px 0}
 #view-system #sec-ui-card{padding-block:12px}
 #sec-more-products-card .more-products-head{margin-bottom:10px}
 #view-system #sec-more-products-card{padding-block:12px}
 #view-system{gap:12px}
}
/* GitHub invitation. Keep the hit area still while the star moves. */
:root{--star-spark:#fff1b1;--star-glow:#ffc55080;--star-glint:#ffe8ad40}
#sys-dock #about-star-btn{isolation:isolate;position:relative;transition:border-color .24s,box-shadow .24s}
#sys-dock #about-star-btn:is(:hover,:focus-visible){transform:none;border-color:var(--sys-gold);box-shadow:var(--shadow-pop),0 0 0 3px color-mix(in srgb,var(--sys-gold) 16%,transparent)}
#sys-dock #about-star-btn:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
#sys-dock #about-star-btn svg{overflow:visible;flex:none}
#about-star-btn svg>path,#about-star-btn .star-fleck{transform-box:fill-box;transform-origin:center}
#about-star-btn .star-fleck{opacity:0;fill:var(--star-spark);stroke:none}
#about-star-btn::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;pointer-events:none;background:linear-gradient(111deg,transparent 39%,var(--star-glint) 49%,transparent 59%) 120% 50% / 290% 100% no-repeat}
@media(prefers-reduced-motion:no-preference){
 #about-star-btn:not(.star-visited){--star-cycle:7s cubic-bezier(.3,.05,.27,1) 1.1s infinite}
 #about-star-btn:not(.star-visited)::before{animation:ab-glint var(--star-cycle)}
 #about-star-btn:not(.star-visited) svg>path{animation:ab-star var(--star-cycle)}
 #about-star-btn:not(.star-visited) .star-fleck{animation:ab-spark var(--star-cycle)}
 #about-star-btn:is(:hover,:focus-visible)::before{animation:ab-hover-glint .85s ease-out}
 #about-star-btn:is(:hover,:focus-visible) svg>path{animation:ab-nod .62s ease-out both}
 #about-star-btn:is(:hover,:focus-visible) .star-fleck{animation:ab-hover-spark .7s ease-out both}
 #about-star-btn:active svg{transform:scale(.89)}
 body:has(#sys-dialog[open]) #about-star-btn::before,body:has(#sys-dialog[open]) #about-star-btn svg *{animation-play-state:paused}
}
@keyframes ab-star{
 0%,17%,100%{transform:none;filter:none}
 3%{transform:translateY(1px) rotate(-9deg) scale(.91)}
 7%{transform:translateY(-2px) rotate(9deg) scale(1.23);filter:drop-shadow(0 0 4px var(--star-glow))}
 11%{transform:rotate(-4deg) scale(.99)}
 14%{transform:scale(1.05)}
}
@keyframes ab-glint{0%,2%{background-position:120% 50%}17%,100%{background-position:-20% 50%}}
@keyframes ab-spark{
 0%,5%,16%,100%{opacity:0}
 5%{transform:translate(calc(var(--sx)*-.35),calc(var(--sy)*-.35)) scale(.15)}
 8%{opacity:1;transform:scale(1)}
 16%{transform:translate(calc(var(--sx)*.32),calc(var(--sy)*.32)) scale(.25)}
}
@keyframes ab-hover-glint{from{background-position:120% 50%}to{background-position:-20% 50%}}
@keyframes ab-nod{
 0%{transform:none}
 36%{transform:translateY(-1px) scale(1.27) rotate(-12deg)}
 68%{transform:scale(1.12) rotate(6deg)}
 100%{transform:scale(1.16);filter:drop-shadow(0 0 4px var(--star-glow))}
}
@keyframes ab-hover-spark{
 0%{opacity:0;transform:translate(calc(var(--sx)*-.4),calc(var(--sy)*-.4)) scale(.12)}
 42%{opacity:1;transform:scale(1.12)}
 100%{opacity:0;transform:translate(calc(var(--sx)*.36),calc(var(--sy)*.36)) scale(.15)}
}

@media(min-width:1600px){#sys-dock #about-star-btn{gap:14px}}
.console-notice-milestone{border-color:rgba(5,150,105,.32);background:linear-gradient(135deg,rgba(16,185,129,.09),rgba(5,150,105,.03))}
.console-notice-milestone .console-notice-icon{color:#059669}
.doctor-modal-card{max-width:540px;width:92vw;text-align:left}
.doctor-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}
.doctor-summary{font-size:12.5px;color:var(--muted);margin:0 0 14px}
.doctor-list{display:flex;flex-direction:column;gap:9px;margin:0 0 16px;max-height:56vh;overflow-y:auto}
.doctor-item{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:10px;border:1px solid var(--line,rgba(148,163,184,.22));background:var(--surface-2,rgba(148,163,184,.06))}
.doctor-item-main{display:flex;align-items:flex-start;gap:9px;min-width:0}
.doctor-dot{width:9px;height:9px;border-radius:999px;margin-top:5px;flex-shrink:0}
.doctor-dot.pass{background:#10b981}
.doctor-dot.warn{background:#f59e0b}
.doctor-dot.fail{background:#ef4444}
.doctor-item-title{font-size:13px;font-weight:600;color:var(--ink,inherit)}
.doctor-item-detail{font-size:12px;color:var(--muted);margin-top:2px;line-height:1.45}
.doctor-item-fix{flex-shrink:0;white-space:nowrap;font-size:12px;padding:5px 10px}
`;
