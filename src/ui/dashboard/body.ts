export function buildDashboardBody(params: { safeVersion: string }): string {
  const { safeVersion } = params;
  return `</head>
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
        <div class="console-notice-progress" id="update-banner-progress" aria-hidden="true"></div>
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
        <p id="empty-desc" style="max-width:580px;margin:0 auto 8px;"></p>
        <div class="onboarding-steps" id="onboarding-steps">
          <div class="onboarding-step" id="onb-step-1">
            <div>
              <div class="onboarding-step-head">
                <span class="onboarding-step-num">1</span>
                <span class="badge badge-slate" id="onb-step-1-badge"></span>
              </div>
              <div class="onboarding-step-title" id="onb-step-1-title"></div>
              <div class="onboarding-step-desc" id="onb-step-1-desc"></div>
            </div>
            <div><button class="btn" type="button" id="btn-onb-step-1"></button></div>
          </div>
          <div class="onboarding-step" id="onb-step-2">
            <div>
              <div class="onboarding-step-head">
                <span class="onboarding-step-num">2</span>
                <span class="badge badge-slate" id="onb-step-2-badge"></span>
              </div>
              <div class="onboarding-step-title" id="onb-step-2-title"></div>
              <div class="onboarding-step-desc" id="onb-step-2-desc"></div>
            </div>
            <div><button class="btn" type="button" id="btn-onb-step-2"></button></div>
          </div>
          <div class="onboarding-step" id="onb-step-3">
            <div>
              <div class="onboarding-step-head">
                <span class="onboarding-step-num">3</span>
                <span class="badge badge-green" id="onb-step-3-badge"></span>
              </div>
              <div class="onboarding-step-title" id="onb-step-3-title"></div>
              <div class="onboarding-step-desc" id="onb-step-3-desc"></div>
            </div>
            <div><button class="btn btn-primary" type="button" id="btn-empty-demo"></button></div>
          </div>
        </div>
        <div style="margin-bottom:12px;"><span class="badge hidden" id="empty-demo-status"></span></div>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button class="btn" id="btn-empty-setup"></button>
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
                <span class="info-tip" id="tip-kpi-tokens" tabindex="0" aria-label="info">?</span>
              </span>
              <span class="hero-token-tag">Total Saved</span>
            </div>
            <div class="hero-token-stage" id="hero-token-stage">
              <div class="hero-token-num" id="val-saved-tokens-hero">0</div>
            </div>
            <div class="hero-cost-anchor num hidden" id="hero-cost-anchor"></div>
            <div class="hero-token-foot">
              <span class="hero-token-unit">tokens</span>
              <span class="hero-live-pill"><span class="hero-live-dot"></span><span id="lbl-hero-live"></span></span>
            </div>
          </div>

          <div class="card">
            <div class="kpi-head">
              <span class="kpi-label-wrap"><span class="kpi-label" id="lbl-kpi-turns"></span><span class="info-tip" id="tip-kpi-turns" tabindex="0" aria-label="info">?</span></span>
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
              <span class="kpi-label-wrap"><span class="kpi-label" id="lbl-kpi-distill"></span><span class="info-tip" id="tip-kpi-distill" tabindex="0" aria-label="info">?</span></span>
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
              <span class="kpi-label-wrap"><span class="kpi-label" id="lbl-kpi-cost"></span><span class="info-tip" id="tip-kpi-cost" tabindex="0" aria-label="info">?</span></span>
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
              <span class="kpi-label-wrap"><span class="kpi-label" id="lbl-kpi-payload-top"></span><span class="info-tip" id="tip-kpi-payload-top" tabindex="0" aria-label="info">?</span></span>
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
              <span class="kpi-label-wrap"><span class="kpi-label" id="lbl-kpi-payload"></span><span class="info-tip" id="tip-kpi-payload" tabindex="0" aria-label="info">?</span></span>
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

        <!-- Collapsible Detailed Diagnostics & Execution Traces (AB-12) -->
        <details class="dashboard-details" id="dashboard-details-panel">
          <summary class="dashboard-details-summary">
            <span class="dashboard-details-left">
              <svg class="dashboard-details-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
              <span id="lbl-details-summary"></span>
            </span>
            <span class="badge badge-slate num" id="badge-details-count"></span>
          </summary>
          <div class="dashboard-details-body">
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
                <span class="kpi-label-wrap"><span class="kpi-label" id="lbl-status-title" style="font-weight:600;color:var(--ink);"></span><span class="info-tip" id="tip-status-title" tabindex="0" aria-label="info">?</span></span>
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

        <!-- Row 6: Recent Sanitized Execution Trace -->
        <div class="card" id="card-recent-traces" style="margin-top:16px;">
          <div class="table-head-bar">
            <div>
              <h2 class="chart-title" id="lbl-trace-title" style="margin:0;"></h2>
              <p class="chart-sub" id="lbl-trace-sub" style="margin:2px 0 0;"></p>
            </div>
            <div class="segmented" id="trace-filter-control">
              <button class="seg-btn active" data-trace-filter="all"></button>
              <button class="seg-btn" data-trace-filter="issues"></button>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th id="th-trace-time"></th>
                  <th id="th-trace-tool"></th>
                  <th id="th-trace-domain"></th>
                  <th id="th-trace-path"></th>
                  <th class="right" id="th-trace-saved"></th>
                  <th class="right" id="th-trace-latency"></th>
                  <th class="right" id="th-trace-status"></th>
                </tr>
              </thead>
              <tbody id="trace-tbody"></tbody>
            </table>
          </div>
        </div>
          </div>
        </details>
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
          <div class="test-conn-detail hidden" id="test-conn-hint"></div>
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
            <button class="btn hidden" type="button" id="btn-about-whats-new"></button>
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

  <div id="whats-new-modal" class="agent-modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="whats-new-title">
    <div class="agent-modal-card whats-new-modal-card">
      <div class="whats-new-head">
        <div class="agent-modal-icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        </div>
        <div class="whats-new-title-wrap">
          <div class="whats-new-ver-row">
            <h3 class="whats-new-title" id="whats-new-title"></h3>
            <span class="badge badge-green mono" id="whats-new-ver-badge"></span>
          </div>
          <p class="whats-new-sub" id="whats-new-sub"></p>
        </div>
      </div>
      <ul class="whats-new-list" id="whats-new-list"></ul>
      <div class="agent-modal-actions">
        <button class="btn btn-primary" type="button" id="btn-close-whats-new"></button>
      </div>
    </div>
  </div>

  <div class="floating-star-wrap hidden" id="floating-star-wrap">
    <a class="floating-star-btn" id="about-star-btn" target="_blank" rel="noopener noreferrer"></a>
    <button class="floating-star-close" id="btn-close-star" type="button" aria-label="Close">×</button>
  </div>
`;
}
