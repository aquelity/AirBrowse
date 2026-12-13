export const DASHBOARD_STYLES = `    :root {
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
    .dashboard-details { margin-top: 14px; }
    .dashboard-details > summary {
      list-style: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 13px 18px;
      border-radius: var(--r-xl);
      background: var(--glass-list);
      box-shadow: var(--shadow), inset 0 0 0 1px var(--hairline);
      font-size: 13.5px;
      font-weight: 600;
      color: var(--ink);
      user-select: none;
      transition: background-color 0.15s ease;
    }
    .dashboard-details > summary::-webkit-details-marker { display: none; }
    .dashboard-details > summary:hover { background: var(--glass-strong); }
    .dashboard-details-left { display: inline-flex; align-items: center; gap: 8px; }
    .dashboard-details-chevron { transition: transform 0.2s ease; color: var(--muted); }
    .dashboard-details[open] .dashboard-details-chevron { transform: rotate(90deg); }
    .dashboard-details-body { margin-top: 14px; }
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
      overflow: visible;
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
    .whats-new-modal-card { max-width: 520px; text-align: left; padding: 26px 26px 22px; }
    .whats-new-head { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
    .whats-new-head .agent-modal-icon { margin: 0; width: 44px; height: 44px; flex-shrink: 0; }
    .whats-new-title-wrap { min-width: 0; flex: 1; }
    .whats-new-ver-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 3px; }
    .whats-new-title { margin: 0; font-size: 18px; font-weight: 680; letter-spacing: -0.015em; color: var(--ink); }
    .whats-new-sub { margin: 0; font-size: 12.5px; color: var(--muted); }
    .whats-new-list { margin: 0 0 18px; padding: 0; list-style: none; max-height: 320px; overflow-y: auto; display: flex; flex-direction: column; gap: 9px; }
    .whats-new-item { padding: 10px 12px; border-radius: var(--r-md); background: var(--inset-bg); box-shadow: inset 0 0 0 1px var(--hairline); font-size: 12.8px; line-height: 1.55; color: var(--ink); }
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
      padding: 3px 8px;
      margin-bottom: 6px;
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
    @media (max-width: 1024px) {
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .trend-distill-grid, .two-col { grid-template-columns: 1fr; }
      .topbar-inner { grid-template-columns: auto 1fr auto; }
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
    @media (max-width: 640px) {
      .kpi-grid, .provider-grid, .form-grid, .mcp-tool-grid { grid-template-columns: 1fr; }
      .topbar-inner { padding: 8px 14px 0; row-gap: 6px; column-gap: 8px; }
      .brand-sub { display: none; }
      .top-actions { gap: 6px; }
      .status-pill { padding: 4px 9px; font-size: 11.5px; }
      .btn-pill { padding: 4px 9px; font-size: 11.5px; }
      .toolbar .segmented { max-width: 100%; overflow-x: auto; scrollbar-width: none; }
      .toolbar .segmented::-webkit-scrollbar { display: none; }
      .container { padding: 14px 14px 72px; }
    }`;
