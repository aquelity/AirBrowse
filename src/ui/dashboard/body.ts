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
        <button class="nav-tab" id="tab-guide" data-tab="guide"></button>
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
          <details class="ab-notice"><summary class="console-notice-title" id="lbl-console-notice-title"></summary><div class="console-notice-desc" id="lbl-console-notice-desc"></div></details>
        </div>
        <button class="btn" type="button" id="btn-dismiss-console-notice"></button>
      </div>
      <div id="milestone-banner" class="console-notice console-notice-milestone hidden">
        <div class="console-notice-body">
          <svg class="console-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          <div>
            <div class="console-notice-title" id="lbl-milestone-title"></div>
            <div class="console-notice-desc" id="lbl-milestone-desc"></div>
          </div>
        </div>
        <div class="console-notice-actions">
          <button class="btn btn-primary" type="button" id="btn-milestone-share"></button>
          <button class="btn" type="button" id="btn-milestone-dismiss"></button>
        </div>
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
          <button class="btn" id="btn-run-doctor" type="button"></button>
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
        <div class="onb-mode-strip" id="onb-browser-mode-strip">
          <div class="onb-mode-head">
            <span class="onb-mode-hint" id="onb-mode-hint"></span>
            <span class="badge badge-slate" id="onb-ext-status-badge"></span>
          </div>
          <div class="onb-mode-cards">
            <button class="provider-card selected" type="button" id="onb-bmode-managed" data-browser-mode="managed">
              <div class="provider-card-title" id="onb-bmode-managed-title"></div>
              <div class="provider-card-sub" id="onb-bmode-managed-sub"></div>
            </button>
            <button class="provider-card" type="button" id="onb-bmode-extension" data-browser-mode="extension">
              <div class="provider-card-title" id="onb-bmode-extension-title"></div>
              <div class="provider-card-sub" id="onb-bmode-extension-sub"></div>
            </button>
          </div>
        </div>
        <div style="margin-bottom:12px;"><span class="badge hidden" id="empty-demo-status"></span></div>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button class="btn" id="btn-empty-setup"></button>
          <button class="btn hidden" id="btn-empty-refresh"></button>
        </div>
      </div>

      <div id="dashboard-content">
        <!-- Row 1: Unified Full-Width Hero Banner (1/4 Dark-Gold Saved Tokens + 3/4 Three Core Technologies) -->
        <div class="card hero-banner" id="hero-token-card">
          <div class="hero-banner-left"><svg class="stream" viewBox="0 0 920 190" preserveAspectRatio="none" fill="none" aria-hidden="true"><defs><linearGradient id="stream0"><stop stop-color="var(--aqua)" stop-opacity="0"/><stop offset=".32" stop-color="var(--aqua)"/><stop offset=".63" stop-color="var(--mint)"/><stop offset="1" stop-color="var(--aqua)" stop-opacity=".46"/></linearGradient><linearGradient id="stream1"><stop stop-color="var(--cobalt)" stop-opacity="0"/><stop offset=".32" stop-color="var(--cobalt)"/><stop offset=".63" stop-color="var(--ice)"/><stop offset="1" stop-color="var(--cobalt)" stop-opacity=".46"/></linearGradient><pattern id="tinyGrid" width="42" height="38" patternUnits="userSpaceOnUse"><path d="M42 0H0V38" stroke="var(--ice)" stroke-opacity=".08"/><path d="M0 3V0H3M39 0H42V3M0 35V38H3" stroke="var(--ice)" stroke-opacity=".36"/></pattern></defs><path fill="url(#tinyGrid)" d="M0 0H920V190H0Z"/><g class="mist" fill="var(--ice)"><circle cx="243.2" cy="131.8" r="0.5" opacity="0.8"/><circle cx="280" cy="123.3" r="1.4" opacity="0.7"/><circle cx="270.3" cy="100.6" r="0.5" opacity="0.8"/><circle cx="611.8" cy="-7.5" r="0.5" opacity="0.7"/><circle cx="262.1" cy="113.9" r="0.7" opacity="0.5"/><circle cx="275.9" cy="119.3" r="0.5" opacity="0.4"/><circle cx="663.6" cy="-0.9" r="0.5" opacity="0.5"/><circle cx="583.9" cy="130.6" r="1.4" opacity="0.6"/><circle cx="96.2" cy="91.3" r="0.7" opacity="0.6"/><circle cx="74.1" cy="84.4" r="2" opacity="0.4"/><circle cx="815.1" cy="153.3" r="1.9" opacity="0.2"/><circle cx="113.8" cy="156.8" r="0.5" opacity="0.5"/><circle cx="118.8" cy="139.7" r="0.5" opacity="0.6"/><circle cx="153.4" cy="140.2" r="0.5" opacity="0.3"/><circle cx="84.9" cy="183.7" r="0.5" opacity="0.8"/><circle cx="206.7" cy="84.5" r="1" opacity="0.4"/><circle cx="483.1" cy="77.7" r="0.5" opacity="0.8"/><circle cx="383.1" cy="95" r="0.7" opacity="0.2"/><circle cx="764" cy="41" r="0.9" opacity="0.4"/><circle cx="246.2" cy="73.2" r="0.5" opacity="0.8"/><circle cx="24.9" cy="76.5" r="0.8" opacity="0.6"/><circle cx="774.1" cy="23.5" r="2" opacity="0.2"/><circle cx="501.7" cy="119.8" r="0.7" opacity="0.4"/><circle cx="596.1" cy="102.3" r="0.8" opacity="0.7"/><circle cx="713.3" cy="48.8" r="1.6" opacity="0.7"/><circle cx="381" cy="123" r="0.5" opacity="0.2"/><circle cx="456.4" cy="46.4" r="1.8" opacity="0.5"/><circle cx="576.9" cy="179.6" r="0.7" opacity="0.5"/><circle cx="77.7" cy="106.1" r="0.5" opacity="0.6"/><circle cx="828" cy="187.1" r="0.9" opacity="0.2"/><circle cx="497.4" cy="130.3" r="0.5" opacity="0.6"/><circle cx="142.2" cy="147.7" r="1.3" opacity="0.4"/><circle cx="284.2" cy="93.3" r="0.8" opacity="0.2"/><circle cx="586" cy="68.9" r="1.2" opacity="0.8"/><circle cx="881.8" cy="149.2" r="1.3" opacity="0.2"/><circle cx="630.4" cy="65.2" r="0.5" opacity="0.5"/><circle cx="562.2" cy="115.5" r="0.5" opacity="0.4"/><circle cx="348.9" cy="71.7" r="1.8" opacity="0.7"/><circle cx="230.6" cy="136.3" r="0.5" opacity="0.4"/><circle cx="891.4" cy="72.4" r="0.6" opacity="0.3"/><circle cx="731.1" cy="18.8" r="0.5" opacity="0.4"/><circle cx="85.4" cy="80.5" r="0.5" opacity="0.5"/><circle cx="905.4" cy="135.4" r="0.5" opacity="0.3"/><circle cx="812.9" cy="144.6" r="0.9" opacity="0.5"/><circle cx="101.6" cy="126.8" r="0.5" opacity="0.3"/><circle cx="715.1" cy="78.4" r="1.4" opacity="0.2"/><circle cx="510.3" cy="130.9" r="2" opacity="0.2"/><circle cx="222.1" cy="150.6" r="0.5" opacity="0.6"/><circle cx="77.3" cy="146.5" r="1.5" opacity="0.2"/><circle cx="235.6" cy="108" r="0.5" opacity="0.6"/><circle cx="42.8" cy="101.3" r="0.6" opacity="0.8"/><circle cx="562.2" cy="123" r="1.4" opacity="0.3"/><circle cx="281.6" cy="85.2" r="0.9" opacity="0.6"/><circle cx="23.7" cy="108.1" r="0.5" opacity="0.5"/><circle cx="20.9" cy="76.6" r="0.5" opacity="0.7"/><circle cx="94" cy="74.1" r="0.5" opacity="0.6"/><circle cx="233.8" cy="119.9" r="0.5" opacity="0.4"/><circle cx="37.2" cy="62.6" r="1.5" opacity="0.2"/><circle cx="309.6" cy="56" r="1.8" opacity="0.8"/><circle cx="197.7" cy="17.7" r="0.5" opacity="0.7"/><circle cx="101" cy="49.7" r="0.5" opacity="0.5"/><circle cx="491.3" cy="43.1" r="0.5" opacity="0.4"/><circle cx="872.3" cy="181.6" r="0.5" opacity="0.4"/><circle cx="573.8" cy="27.8" r="0.5" opacity="0.2"/><circle cx="524.6" cy="164" r="0.7" opacity="0.3"/><circle cx="760.1" cy="168.7" r="0.6" opacity="0.6"/><circle cx="672.3" cy="15.1" r="0.5" opacity="0.2"/><circle cx="920.4" cy="11" r="0.5" opacity="0.2"/><circle cx="596.6" cy="38.1" r="0.5" opacity="0.7"/><circle cx="128.3" cy="120.6" r="1.6" opacity="0.3"/><circle cx="274.7" cy="96.2" r="0.5" opacity="0.6"/><circle cx="759.5" cy="-10.3" r="0.5" opacity="0.5"/><circle cx="461.5" cy="29.1" r="1.4" opacity="0.2"/><circle cx="392.9" cy="82.3" r="0.5" opacity="0.4"/><circle cx="747.5" cy="155.9" r="0.5" opacity="0.4"/><circle cx="188.2" cy="114.9" r="1.4" opacity="0.4"/><circle cx="217.8" cy="147.5" r="2" opacity="0.6"/><circle cx="139.4" cy="75.6" r="0.8" opacity="0.2"/><circle cx="713.6" cy="114.8" r="1.7" opacity="0.8"/><circle cx="630.9" cy="-4.1" r="1.6" opacity="0.8"/><circle cx="669.4" cy="10.8" r="0.5" opacity="0.7"/><circle cx="118.8" cy="181.2" r="0.5" opacity="0.8"/><circle cx="802.2" cy="59" r="0.7" opacity="0.8"/><circle cx="40.3" cy="145" r="0.8" opacity="0.5"/><circle cx="377.2" cy="98.9" r="0.6" opacity="0.8"/><circle cx="298.6" cy="108.7" r="0.7" opacity="0.5"/><circle cx="700.2" cy="120" r="0.7" opacity="0.5"/><circle cx="124.4" cy="152.6" r="0.5" opacity="0.2"/><circle cx="110.9" cy="13.8" r="0.6" opacity="0.3"/><circle cx="614.8" cy="92" r="1.2" opacity="0.4"/><circle cx="828.8" cy="-8.2" r="0.5" opacity="0.6"/><circle cx="622.8" cy="177.6" r="0.6" opacity="0.8"/><circle cx="825.1" cy="49.1" r="0.6" opacity="0.5"/><circle cx="798.6" cy="132.5" r="0.5" opacity="0.7"/><circle cx="320.6" cy="75.6" r="0.6" opacity="0.4"/><circle cx="58.2" cy="48.8" r="0.7" opacity="0.7"/><circle cx="711.4" cy="99.4" r="2.2" opacity="0.5"/><circle cx="202.4" cy="149.7" r="0.6" opacity="0.5"/><circle cx="545.3" cy="54.2" r="2" opacity="0.3"/><circle cx="188.3" cy="16.6" r="0.8" opacity="0.2"/><circle cx="574.7" cy="87.5" r="1.9" opacity="0.3"/><circle cx="401.7" cy="83.7" r="0.5" opacity="0.6"/><circle cx="311.8" cy="78.3" r="0.6" opacity="0.3"/><circle cx="281.9" cy="117.1" r="0.6" opacity="0.8"/><circle cx="884.5" cy="94.7" r="0.5" opacity="0.3"/><circle cx="396.9" cy="121.2" r="1.1" opacity="0.3"/><circle cx="319.7" cy="112" r="0.5" opacity="0.8"/><circle cx="646" cy="53.5" r="0.5" opacity="0.7"/><circle cx="677.1" cy="72.6" r="0.5" opacity="0.6"/><circle cx="139.2" cy="145" r="0.6" opacity="0.2"/><circle cx="210.8" cy="123.2" r="0.6" opacity="0.5"/><circle cx="601.9" cy="-8.2" r="0.5" opacity="0.4"/><circle cx="156.5" cy="148.1" r="1.1" opacity="0.3"/><circle cx="357.8" cy="66.4" r="0.5" opacity="0.5"/><circle cx="245.7" cy="68.8" r="1.8" opacity="0.8"/><circle cx="162" cy="85" r="0.5" opacity="0.6"/><circle cx="521.4" cy="158.7" r="0.5" opacity="0.4"/><circle cx="536.3" cy="114.3" r="0.5" opacity="0.8"/><circle cx="205.3" cy="96.3" r="0.5" opacity="0.6"/><circle cx="781.2" cy="4.3" r="0.5" opacity="0.8"/><circle cx="91.5" cy="168.4" r="0.5" opacity="0.4"/><circle cx="589" cy="186.4" r="0.5" opacity="0.4"/><circle cx="142.3" cy="127.7" r="0.5" opacity="0.3"/><circle cx="558.7" cy="96.7" r="1.2" opacity="0.3"/><circle cx="609.4" cy="93.3" r="0.5" opacity="0.4"/><circle cx="687.7" cy="126.2" r="1.9" opacity="0.3"/><circle cx="208.1" cy="158.3" r="1" opacity="0.5"/><circle cx="539.4" cy="85.1" r="0.8" opacity="0.6"/><circle cx="591.8" cy="142.9" r="0.6" opacity="0.2"/><circle cx="163.2" cy="7.3" r="0.5" opacity="0.6"/><circle cx="478.9" cy="23.2" r="0.8" opacity="0.3"/><circle cx="840.4" cy="181.8" r="0.7" opacity="0.3"/><circle cx="706" cy="53.1" r="0.5" opacity="0.6"/><circle cx="106.9" cy="92.1" r="0.5" opacity="0.8"/><circle cx="782.6" cy="70" r="1" opacity="0.2"/><circle cx="477.7" cy="35.8" r="0.5" opacity="0.4"/><circle cx="822.2" cy="20.1" r="1.7" opacity="0.8"/><circle cx="422.5" cy="88.4" r="0.5" opacity="0.5"/><circle cx="525.3" cy="71.3" r="1.7" opacity="0.6"/><circle cx="892.9" cy="103.3" r="0.5" opacity="0.4"/><circle cx="763.9" cy="9.4" r="1.3" opacity="0.7"/><circle cx="577" cy="115.1" r="0.5" opacity="0.2"/><circle cx="367.6" cy="77.6" r="0.5" opacity="0.8"/><circle cx="229.2" cy="53.4" r="1.5" opacity="0.8"/><circle cx="135.6" cy="71.1" r="0.5" opacity="0.6"/><circle cx="352.9" cy="93.4" r="0.7" opacity="0.6"/><circle cx="201.5" cy="42.5" r="0.6" opacity="0.5"/><circle cx="558.7" cy="106.3" r="1.9" opacity="0.3"/><circle cx="923.6" cy="45.1" r="0.6" opacity="0.5"/><circle cx="599.6" cy="72.6" r="1.4" opacity="0.5"/><circle cx="827.1" cy="52.2" r="0.5" opacity="0.3"/><circle cx="308.3" cy="90.6" r="0.6" opacity="0.5"/><circle cx="847.9" cy="88" r="0.6" opacity="0.4"/><circle cx="284.8" cy="75.6" r="0.5" opacity="0.4"/><circle cx="78.3" cy="155.4" r="0.5" opacity="0.8"/><circle cx="561.9" cy="115.6" r="1" opacity="0.6"/><circle cx="588.6" cy="171.2" r="0.6" opacity="0.7"/><circle cx="21.1" cy="18.6" r="2" opacity="0.5"/><circle cx="50.6" cy="33" r="0.5" opacity="0.2"/><circle cx="261.3" cy="39.6" r="0.5" opacity="0.7"/><circle cx="837.7" cy="-1.1" r="0.5" opacity="0.4"/><circle cx="42.6" cy="147.8" r="1.8" opacity="0.6"/><circle cx="451.6" cy="140.1" r="0.5" opacity="0.5"/><circle cx="658.3" cy="133.5" r="0.6" opacity="0.3"/><circle cx="275.3" cy="107.3" r="0.7" opacity="0.7"/><circle cx="31.6" cy="187.6" r="0.7" opacity="0.8"/><circle cx="278.1" cy="131.5" r="0.5" opacity="0.5"/><circle cx="515.9" cy="48.3" r="0.5" opacity="0.2"/><circle cx="21.5" cy="56.8" r="2.2" opacity="0.4"/><circle cx="794.9" cy="141.8" r="0.5" opacity="0.4"/><circle cx="417.6" cy="64.9" r="1.6" opacity="0.8"/><circle cx="560.2" cy="38.5" r="0.5" opacity="0.6"/><circle cx="687.9" cy="175.4" r="1" opacity="0.2"/><circle cx="390.5" cy="127.5" r="0.5" opacity="0.8"/><circle cx="699.8" cy="91.3" r="1.1" opacity="0.2"/><circle cx="531.7" cy="167.7" r="0.5" opacity="0.2"/><circle cx="353.8" cy="77.4" r="1.9" opacity="0.3"/><circle cx="429.3" cy="39.8" r="1.1" opacity="0.7"/><circle cx="648.1" cy="111.4" r="0.5" opacity="0.3"/><circle cx="861.8" cy="179.4" r="1.1" opacity="0.8"/><circle cx="868.5" cy="116.1" r="0.5" opacity="0.4"/><circle cx="351.3" cy="70.1" r="0.5" opacity="0.4"/><circle cx="231.4" cy="45.4" r="0.7" opacity="0.2"/><circle cx="649.8" cy="78.2" r="1.2" opacity="0.7"/><circle cx="277" cy="77" r="0.8" opacity="0.3"/><circle cx="27.6" cy="24" r="0.5" opacity="0.8"/><circle cx="615.2" cy="3.9" r="0.9" opacity="0.5"/><circle cx="263.8" cy="43" r="0.5" opacity="0.5"/><circle cx="47.2" cy="70.9" r="0.5" opacity="0.6"/><circle cx="511.7" cy="39.8" r="0.5" opacity="0.6"/><circle cx="288.9" cy="62.6" r="0.5" opacity="0.7"/><circle cx="242.8" cy="65.6" r="0.5" opacity="0.5"/><circle cx="271.2" cy="124.8" r="0.5" opacity="0.5"/><circle cx="166" cy="139.1" r="0.5" opacity="0.6"/><circle cx="441.6" cy="121.4" r="0.6" opacity="0.6"/><circle cx="198.3" cy="34.5" r="0.5" opacity="0.5"/><circle cx="417" cy="90.8" r="1.9" opacity="0.4"/><circle cx="38.5" cy="174.4" r="1.1" opacity="0.5"/><circle cx="163.9" cy="25.6" r="0.5" opacity="0.3"/><circle cx="490.4" cy="95.5" r="0.5" opacity="0.2"/><circle cx="79.6" cy="93.4" r="0.5" opacity="0.8"/><circle cx="914.4" cy="46.1" r="0.5" opacity="0.5"/><circle cx="899.9" cy="0" r="0.5" opacity="0.3"/><circle cx="204.5" cy="33.9" r="0.5" opacity="0.4"/><circle cx="658.5" cy="157.8" r="0.5" opacity="0.2"/><circle cx="367.5" cy="118.1" r="0.6" opacity="0.4"/><circle cx="723.2" cy="101.1" r="0.6" opacity="0.8"/><circle cx="678.3" cy="104.7" r="2" opacity="0.6"/><circle cx="558.3" cy="155.7" r="0.5" opacity="0.5"/><circle cx="912.1" cy="182.8" r="0.5" opacity="0.3"/><circle cx="638.6" cy="51.6" r="0.9" opacity="0.4"/><circle cx="702.9" cy="62.4" r="0.7" opacity="0.3"/><circle cx="565.6" cy="171.8" r="0.5" opacity="0.5"/><circle cx="579" cy="149.6" r="2.2" opacity="0.3"/><circle cx="709" cy="39.9" r="1.2" opacity="0.4"/><circle cx="49.4" cy="28.4" r="0.5" opacity="0.3"/><circle cx="900.9" cy="183.6" r="0.5" opacity="0.4"/><circle cx="142.6" cy="3.9" r="0.5" opacity="0.3"/><circle cx="806.4" cy="17.2" r="1.2" opacity="0.4"/><circle cx="220.8" cy="105.7" r="0.5" opacity="0.7"/><circle cx="119.8" cy="182.9" r="1.6" opacity="0.7"/><circle cx="172.1" cy="147.2" r="1.8" opacity="0.4"/><circle cx="438.9" cy="48.1" r="0.5" opacity="0.8"/><circle cx="578" cy="106.7" r="1.1" opacity="0.7"/><circle cx="489.5" cy="103.8" r="0.5" opacity="0.8"/><circle cx="858.3" cy="108.8" r="0.5" opacity="0.4"/><circle cx="427.2" cy="66" r="0.9" opacity="0.2"/><circle cx="17" cy="-9.2" r="0.5" opacity="0.7"/><circle cx="415.6" cy="114.3" r="0.5" opacity="0.3"/><circle cx="915.1" cy="66.6" r="1.3" opacity="0.6"/><circle cx="881" cy="25.7" r="0.5" opacity="0.4"/><circle cx="495" cy="64.2" r="0.5" opacity="0.6"/><circle cx="743.6" cy="18.3" r="0.5" opacity="0.8"/><circle cx="181" cy="110" r="0.5" opacity="0.2"/><circle cx="100.7" cy="97.9" r="0.5" opacity="0.2"/><circle cx="382.1" cy="58.2" r="0.5" opacity="0.3"/><circle cx="885.4" cy="146.5" r="2.2" opacity="0.6"/><circle cx="370.7" cy="96.1" r="1.1" opacity="0.5"/><circle cx="878.7" cy="117.9" r="0.5" opacity="0.6"/><circle cx="763" cy="63.7" r="0.7" opacity="0.7"/><circle cx="495.9" cy="108.9" r="0.9" opacity="0.5"/><circle cx="276.5" cy="41.7" r="0.5" opacity="0.4"/><circle cx="151.5" cy="175.5" r="0.5" opacity="0.6"/><circle cx="638.3" cy="122.4" r="0.5" opacity="0.8"/><circle cx="224.5" cy="40.4" r="1.6" opacity="0.6"/><circle cx="220.4" cy="97.4" r="0.5" opacity="0.2"/><circle cx="850.8" cy="152.6" r="0.5" opacity="0.2"/><circle cx="451.3" cy="42" r="0.8" opacity="0.5"/></g><g class="ribbons"><path id="ab-w-0-0" d="M-10 184 C170 200 200 -100 352 82 C485 186 551 199 703 70 S846 40 944 8" stroke="url(#stream0)" stroke-width="1.38" opacity="0.20"/><path id="ab-w-0-1" d="M-10 179.2 C170 192.9 200 -91.3 352 82.7 C485 185 551 191.6 703 72.1 S846 46.8 944 11.8" stroke="url(#stream0)" stroke-width="0.82" opacity="0.20"/><path id="ab-w-0-2" d="M-10 174.4 C170 185.7 200 -82.6 352 83.3 C485 184 551 184.3 703 74.1 S846 53.6 944 15.6" stroke="url(#stream0)" stroke-width="0.82" opacity="0.22"/><path id="ab-w-0-3" d="M-10 169.7 C170 178.6 200 -73.8 352 84 C485 183 551 176.9 703 76.2 S846 60.3 944 19.3" stroke="url(#stream0)" stroke-width="0.82" opacity="0.23"/><path id="ab-w-0-4" d="M-10 164.9 C170 171.4 200 -65.1 352 84.7 C485 182 551 169.6 703 78.2 S846 67.1 944 23.1" stroke="url(#stream0)" stroke-width="0.82" opacity="0.26"/><path id="ab-w-0-5" d="M-10 160.1 C170 164.3 200 -56.4 352 85.3 C485 181 551 162.2 703 80.3 S846 73.9 944 26.9" stroke="url(#stream0)" stroke-width="0.82" opacity="0.29"/><path id="ab-w-0-6" d="M-10 155.3 C170 157.2 200 -47.7 352 86 C485 180 551 154.8 703 82.3 S846 80.7 944 30.7" stroke="url(#stream0)" stroke-width="0.82" opacity="0.32"/><path id="ab-w-0-7" d="M-10 150.6 C170 150 200 -38.9 352 86.7 C485 179 551 147.5 703 84.4 S846 87.4 944 34.4" stroke="url(#stream0)" stroke-width="0.82" opacity="0.36"/><path id="ab-w-0-8" d="M-10 145.8 C170 142.9 200 -30.2 352 87.3 C485 178 551 140.1 703 86.4 S846 94.2 944 38.2" stroke="url(#stream0)" stroke-width="0.82" opacity="0.41"/><path id="ab-w-0-9" d="M-10 141 C170 135.8 200 -21.5 352 88 C485 177 551 132.8 703 88.5 S846 101 944 42" stroke="url(#stream0)" stroke-width="1.38" opacity="0.45"/><path id="ab-w-0-10" d="M-10 136.2 C170 128.6 200 -12.8 352 88.7 C485 176 551 125.4 703 90.6 S846 107.8 944 45.8" stroke="url(#stream0)" stroke-width="0.82" opacity="0.49"/><path id="ab-w-0-11" d="M-10 131.4 C170 121.5 200 -4.1 352 89.3 C485 175 551 118 703 92.6 S846 114.6 944 49.6" stroke="url(#stream0)" stroke-width="0.82" opacity="0.54"/><path id="ab-w-0-12" d="M-10 126.7 C170 114.3 200 4.7 352 90 C485 174 551 110.7 703 94.7 S846 121.3 944 53.3" stroke="url(#stream0)" stroke-width="0.82" opacity="0.57"/><path id="ab-w-0-13" d="M-10 121.9 C170 107.2 200 13.4 352 90.7 C485 173 551 103.3 703 96.7 S846 128.1 944 57.1" stroke="url(#stream0)" stroke-width="0.82" opacity="0.61"/><path id="ab-w-0-14" d="M-10 117.1 C170 100.1 200 22.1 352 91.3 C485 172 551 95.9 703 98.8 S846 134.9 944 60.9" stroke="url(#stream0)" stroke-width="0.82" opacity="0.64"/><path id="ab-w-0-15" d="M-10 112.3 C170 92.9 200 30.8 352 92 C485 171 551 88.6 703 100.8 S846 141.7 944 64.7" stroke="url(#stream0)" stroke-width="0.82" opacity="0.67"/><path id="ab-w-0-16" d="M-10 107.6 C170 85.8 200 39.6 352 92.7 C485 170 551 81.2 703 102.9 S846 148.4 944 68.4" stroke="url(#stream0)" stroke-width="0.82" opacity="0.68"/><path id="ab-w-0-17" d="M-10 102.8 C170 78.6 200 48.3 352 93.3 C485 169 551 73.9 703 104.9 S846 155.2 944 72.2" stroke="url(#stream0)" stroke-width="0.82" opacity="0.70"/><path id="ab-w-0-18" d="M-10 98 C170 71.5 200 57 352 94 C485 168 551 66.5 703 107 S846 162 944 76" stroke="url(#stream0)" stroke-width="1.38" opacity="0.70"/><path id="ab-w-0-19" d="M-10 93.2 C170 64.4 200 65.7 352 94.7 C485 167 551 59.1 703 109.1 S846 168.8 944 79.8" stroke="url(#stream0)" stroke-width="0.82" opacity="0.70"/><path id="ab-w-0-20" d="M-10 88.4 C170 57.2 200 74.4 352 95.3 C485 166 551 51.8 703 111.1 S846 175.6 944 83.6" stroke="url(#stream0)" stroke-width="0.82" opacity="0.68"/><path id="ab-w-0-21" d="M-10 83.7 C170 50.1 200 83.2 352 96 C485 165 551 44.4 703 113.2 S846 182.3 944 87.3" stroke="url(#stream0)" stroke-width="0.82" opacity="0.67"/><path id="ab-w-0-22" d="M-10 78.9 C170 42.9 200 91.9 352 96.7 C485 164 551 37.1 703 115.2 S846 189.1 944 91.1" stroke="url(#stream0)" stroke-width="0.82" opacity="0.64"/><path id="ab-w-0-23" d="M-10 74.1 C170 35.8 200 100.6 352 97.3 C485 163 551 29.7 703 117.3 S846 195.9 944 94.9" stroke="url(#stream0)" stroke-width="0.82" opacity="0.61"/><path id="ab-w-0-24" d="M-10 69.3 C170 28.7 200 109.3 352 98 C485 162 551 22.3 703 119.3 S846 202.7 944 98.7" stroke="url(#stream0)" stroke-width="0.82" opacity="0.58"/><path id="ab-w-0-25" d="M-10 64.6 C170 21.5 200 118.1 352 98.7 C485 161 551 15 703 121.4 S846 209.4 944 102.4" stroke="url(#stream0)" stroke-width="0.82" opacity="0.54"/><path id="ab-w-0-26" d="M-10 59.8 C170 14.4 200 126.8 352 99.3 C485 160 551 7.6 703 123.4 S846 216.2 944 106.2" stroke="url(#stream0)" stroke-width="0.82" opacity="0.49"/><path id="ab-w-0-27" d="M-10 55 C170 7.3 200 135.5 352 100 C485 159 551 0.3 703 125.5 S846 223 944 110" stroke="url(#stream0)" stroke-width="1.38" opacity="0.45"/><path id="ab-w-0-28" d="M-10 50.2 C170 0.1 200 144.2 352 100.7 C485 158 551 -7.1 703 127.6 S846 229.8 944 113.8" stroke="url(#stream0)" stroke-width="0.82" opacity="0.41"/><path id="ab-w-0-29" d="M-10 45.4 C170 -7 200 152.9 352 101.3 C485 157 551 -14.5 703 129.6 S846 236.6 944 117.6" stroke="url(#stream0)" stroke-width="0.82" opacity="0.36"/><path id="ab-w-0-30" d="M-10 40.7 C170 -14.2 200 161.7 352 102 C485 156 551 -21.8 703 131.7 S846 243.3 944 121.3" stroke="url(#stream0)" stroke-width="0.82" opacity="0.32"/><path id="ab-w-0-31" d="M-10 35.9 C170 -21.3 200 170.4 352 102.7 C485 155 551 -29.2 703 133.7 S846 250.1 944 125.1" stroke="url(#stream0)" stroke-width="0.82" opacity="0.29"/><path id="ab-w-0-32" d="M-10 31.1 C170 -28.4 200 179.1 352 103.3 C485 154 551 -36.6 703 135.8 S846 256.9 944 128.9" stroke="url(#stream0)" stroke-width="0.82" opacity="0.26"/><path id="ab-w-0-33" d="M-10 26.3 C170 -35.6 200 187.8 352 104 C485 153 551 -43.9 703 137.8 S846 263.7 944 132.7" stroke="url(#stream0)" stroke-width="0.82" opacity="0.23"/><path id="ab-w-0-34" d="M-10 21.6 C170 -42.7 200 196.6 352 104.7 C485 152 551 -51.3 703 139.9 S846 270.4 944 136.4" stroke="url(#stream0)" stroke-width="0.82" opacity="0.22"/><path id="ab-w-0-35" d="M-10 16.8 C170 -49.9 200 205.3 352 105.3 C485 151 551 -58.6 703 141.9 S846 277.2 944 140.2" stroke="url(#stream0)" stroke-width="0.82" opacity="0.20"/><path id="ab-w-0-36" d="M-10 12 C170 -57 200 214 352 106 C485 150 551 -66 703 144 S846 284 944 144" stroke="url(#stream0)" stroke-width="1.38" opacity="0.20"/><path id="ab-w-1-0" d="M-10 126 C150 94 212 4 350 87 S502 208 650 110 S792 51 940 166" stroke="url(#stream1)" stroke-width="1.38" opacity="0.20"/><path id="ab-w-1-1" d="M-10 124 C150 97.4 212 8.8 350 87.6 S502 201.9 650 109.3 S792 54.4 940 160.4" stroke="url(#stream1)" stroke-width="0.82" opacity="0.20"/><path id="ab-w-1-2" d="M-10 122 C150 100.8 212 13.5 350 88.2 S502 195.7 650 108.6 S792 57.9 940 154.8" stroke="url(#stream1)" stroke-width="0.82" opacity="0.22"/><path id="ab-w-1-3" d="M-10 120 C150 104.3 212 18.3 350 88.8 S502 189.6 650 107.8 S792 61.3 940 149.2" stroke="url(#stream1)" stroke-width="0.82" opacity="0.23"/><path id="ab-w-1-4" d="M-10 118 C150 107.7 212 23 350 89.4 S502 183.4 650 107.1 S792 64.8 940 143.6" stroke="url(#stream1)" stroke-width="0.82" opacity="0.26"/><path id="ab-w-1-5" d="M-10 116 C150 111.1 212 27.8 350 90.1 S502 177.3 650 106.4 S792 68.2 940 137.9" stroke="url(#stream1)" stroke-width="0.82" opacity="0.29"/><path id="ab-w-1-6" d="M-10 114 C150 114.5 212 32.5 350 90.7 S502 171.2 650 105.7 S792 71.7 940 132.3" stroke="url(#stream1)" stroke-width="0.82" opacity="0.32"/><path id="ab-w-1-7" d="M-10 112 C150 117.9 212 37.3 350 91.3 S502 165 650 104.9 S792 75.1 940 126.7" stroke="url(#stream1)" stroke-width="0.82" opacity="0.36"/><path id="ab-w-1-8" d="M-10 110 C150 121.3 212 42 350 91.9 S502 158.9 650 104.2 S792 78.6 940 121.1" stroke="url(#stream1)" stroke-width="0.82" opacity="0.41"/><path id="ab-w-1-9" d="M-10 108 C150 124.8 212 46.8 350 92.5 S502 152.8 650 103.5 S792 82 940 115.5" stroke="url(#stream1)" stroke-width="1.38" opacity="0.45"/><path id="ab-w-1-10" d="M-10 106 C150 128.2 212 51.5 350 93.1 S502 146.6 650 102.8 S792 85.4 940 109.9" stroke="url(#stream1)" stroke-width="0.82" opacity="0.49"/><path id="ab-w-1-11" d="M-10 104 C150 131.6 212 56.3 350 93.7 S502 140.5 650 102.1 S792 88.9 940 104.3" stroke="url(#stream1)" stroke-width="0.82" opacity="0.54"/><path id="ab-w-1-12" d="M-10 102 C150 135 212 61 350 94.3 S502 134.3 650 101.3 S792 92.3 940 98.7" stroke="url(#stream1)" stroke-width="0.82" opacity="0.57"/><path id="ab-w-1-13" d="M-10 100 C150 138.4 212 65.8 350 94.9 S502 128.2 650 100.6 S792 95.8 940 93.1" stroke="url(#stream1)" stroke-width="0.82" opacity="0.61"/><path id="ab-w-1-14" d="M-10 98 C150 141.8 212 70.5 350 95.6 S502 122.1 650 99.9 S792 99.2 940 87.4" stroke="url(#stream1)" stroke-width="0.82" opacity="0.64"/><path id="ab-w-1-15" d="M-10 96 C150 145.3 212 75.3 350 96.2 S502 115.9 650 99.2 S792 102.7 940 81.8" stroke="url(#stream1)" stroke-width="0.82" opacity="0.67"/><path id="ab-w-1-16" d="M-10 94 C150 148.7 212 80 350 96.8 S502 109.8 650 98.4 S792 106.1 940 76.2" stroke="url(#stream1)" stroke-width="0.82" opacity="0.68"/><path id="ab-w-1-17" d="M-10 92 C150 152.1 212 84.8 350 97.4 S502 103.6 650 97.7 S792 109.6 940 70.6" stroke="url(#stream1)" stroke-width="0.82" opacity="0.70"/><path id="ab-w-1-18" d="M-10 90 C150 155.5 212 89.5 350 98 S502 97.5 650 97 S792 113 940 65" stroke="url(#stream1)" stroke-width="1.38" opacity="0.70"/><path id="ab-w-1-19" d="M-10 88 C150 158.9 212 94.3 350 98.6 S502 91.4 650 96.3 S792 116.4 940 59.4" stroke="url(#stream1)" stroke-width="0.82" opacity="0.70"/><path id="ab-w-1-20" d="M-10 86 C150 162.3 212 99 350 99.2 S502 85.2 650 95.6 S792 119.9 940 53.8" stroke="url(#stream1)" stroke-width="0.82" opacity="0.68"/><path id="ab-w-1-21" d="M-10 84 C150 165.8 212 103.8 350 99.8 S502 79.1 650 94.8 S792 123.3 940 48.2" stroke="url(#stream1)" stroke-width="0.82" opacity="0.67"/><path id="ab-w-1-22" d="M-10 82 C150 169.2 212 108.5 350 100.4 S502 72.9 650 94.1 S792 126.8 940 42.6" stroke="url(#stream1)" stroke-width="0.82" opacity="0.64"/><path id="ab-w-1-23" d="M-10 80 C150 172.6 212 113.2 350 101.1 S502 66.8 650 93.4 S792 130.2 940 36.9" stroke="url(#stream1)" stroke-width="0.82" opacity="0.61"/><path id="ab-w-1-24" d="M-10 78 C150 176 212 118 350 101.7 S502 60.7 650 92.7 S792 133.7 940 31.3" stroke="url(#stream1)" stroke-width="0.82" opacity="0.58"/><path id="ab-w-1-25" d="M-10 76 C150 179.4 212 122.8 350 102.3 S502 54.5 650 91.9 S792 137.1 940 25.7" stroke="url(#stream1)" stroke-width="0.82" opacity="0.54"/><path id="ab-w-1-26" d="M-10 74 C150 182.8 212 127.5 350 102.9 S502 48.4 650 91.2 S792 140.6 940 20.1" stroke="url(#stream1)" stroke-width="0.82" opacity="0.49"/><path id="ab-w-1-27" d="M-10 72 C150 186.3 212 132.3 350 103.5 S502 42.3 650 90.5 S792 144 940 14.5" stroke="url(#stream1)" stroke-width="1.38" opacity="0.45"/><path id="ab-w-1-28" d="M-10 70 C150 189.7 212 137 350 104.1 S502 36.1 650 89.8 S792 147.4 940 8.9" stroke="url(#stream1)" stroke-width="0.82" opacity="0.41"/><path id="ab-w-1-29" d="M-10 68 C150 193.1 212 141.8 350 104.7 S502 30 650 89.1 S792 150.9 940 3.3" stroke="url(#stream1)" stroke-width="0.82" opacity="0.36"/><path id="ab-w-1-30" d="M-10 66 C150 196.5 212 146.5 350 105.3 S502 23.8 650 88.3 S792 154.3 940 -2.3" stroke="url(#stream1)" stroke-width="0.82" opacity="0.32"/><path id="ab-w-1-31" d="M-10 64 C150 199.9 212 151.3 350 105.9 S502 17.7 650 87.6 S792 157.8 940 -7.9" stroke="url(#stream1)" stroke-width="0.82" opacity="0.29"/><path id="ab-w-1-32" d="M-10 62 C150 203.3 212 156 350 106.6 S502 11.6 650 86.9 S792 161.2 940 -13.6" stroke="url(#stream1)" stroke-width="0.82" opacity="0.26"/><path id="ab-w-1-33" d="M-10 60 C150 206.8 212 160.8 350 107.2 S502 5.4 650 86.2 S792 164.7 940 -19.2" stroke="url(#stream1)" stroke-width="0.82" opacity="0.23"/><path id="ab-w-1-34" d="M-10 58 C150 210.2 212 165.5 350 107.8 S502 -0.7 650 85.4 S792 168.1 940 -24.8" stroke="url(#stream1)" stroke-width="0.82" opacity="0.22"/><path id="ab-w-1-35" d="M-10 56 C150 213.6 212 170.3 350 108.4 S502 -6.9 650 84.7 S792 171.6 940 -30.4" stroke="url(#stream1)" stroke-width="0.82" opacity="0.20"/><path id="ab-w-1-36" d="M-10 54 C150 217 212 175 350 109 S502 -13 650 84 S792 175 940 -36" stroke="url(#stream1)" stroke-width="1.38" opacity="0.20"/><use href="#ab-w-0-2" class="wave-glint" stroke="url(#stream0)" stroke-linecap="round" stroke-width="2.1" style="--delay:-3.95s;--lap:8.79s"/><use href="#ab-w-0-8" class="wave-glint" stroke="url(#stream0)" stroke-linecap="round" stroke-width="2.1" style="--delay:-2.35s;--lap:10.41s"/><use href="#ab-w-0-14" class="wave-glint" stroke="url(#stream0)" stroke-linecap="round" stroke-width="2.1" style="--delay:-3.02s;--lap:10.65s"/><use href="#ab-w-0-20" class="wave-glint" stroke="url(#stream0)" stroke-linecap="round" stroke-width="2.1" style="--delay:-5.00s;--lap:6.89s"/><use href="#ab-w-0-26" class="wave-glint" stroke="url(#stream0)" stroke-linecap="round" stroke-width="2.1" style="--delay:-5.90s;--lap:6.97s"/><use href="#ab-w-0-32" class="wave-glint" stroke="url(#stream0)" stroke-linecap="round" stroke-width="2.1" style="--delay:-2.78s;--lap:6.98s"/><use href="#ab-w-1-2" class="wave-glint" stroke="url(#stream1)" stroke-linecap="round" stroke-width="2.1" style="--delay:-1.04s;--lap:6.41s"/><use href="#ab-w-1-8" class="wave-glint" stroke="url(#stream1)" stroke-linecap="round" stroke-width="2.1" style="--delay:-8.49s;--lap:6.40s"/><use href="#ab-w-1-14" class="wave-glint" stroke="url(#stream1)" stroke-linecap="round" stroke-width="2.1" style="--delay:-6.54s;--lap:8.80s"/><use href="#ab-w-1-20" class="wave-glint" stroke="url(#stream1)" stroke-linecap="round" stroke-width="2.1" style="--delay:-1.02s;--lap:6.56s"/><use href="#ab-w-1-26" class="wave-glint" stroke="url(#stream1)" stroke-linecap="round" stroke-width="2.1" style="--delay:-5.62s;--lap:10.32s"/><use href="#ab-w-1-32" class="wave-glint" stroke="url(#stream1)" stroke-linecap="round" stroke-width="2.1" style="--delay:-8.66s;--lap:9.60s"/></g></svg><button type="button" class="ab-pause" aria-pressed="false"><svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor"><path class="ab-stop" d="M5 4h3v12H5zM12 4h3v12h-3z"/><path class="ab-play" d="M5 3l12 7-12 7z"/></svg></button>
            <div class="hero-token-head">
              <span class="hero-token-title">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                <span id="lbl-kpi-tokens"></span>
                <span class="info-tip" id="tip-kpi-tokens" tabindex="0" aria-label="info">?</span>
              </span>
              <span class="hero-token-tag">Total Saved</span>
            </div>
            <div class="hero-token-stage" id="hero-token-stage">
              <div class="hero-token-num" id="val-saved-tokens-hero">0</div><span class="ab-unit">tokens</span>
            </div>
            <div class="hero-cost-anchor num hidden" id="hero-cost-anchor"></div>
          </div>

          <div class="hero-pillars">
            <div class="hero-pillar" id="pillar-dom-distill">
              <div class="kpi-head">
                <span class="kpi-label-wrap"><span class="kpi-label" id="lbl-kpi-payload"></span><span class="info-tip" id="tip-kpi-payload" tabindex="0" aria-label="info">?</span></span>
                <span class="kpi-tag">DOM DISTILL</span>
              </div>
              <div class="pillar-main-ring">
                <div>
                  <div class="kpi-value num" id="val-reduction-pct">0.0%</div>
                  <div class="kpi-sub num" id="sub-saved-bytes" style="margin-top:4px;font-weight:600;color:var(--emerald-ink);"></div>
                </div>
                <div id="ring-payload" style="width:62px;height:62px;flex-shrink:0;"></div>
              </div>
              <div class="kpi-sub num" id="sub-kpi-payload"></div>
            </div>

            <div class="hero-pillar" id="pillar-turns">
              <div class="kpi-head">
                <span class="kpi-label-wrap"><span class="kpi-label" id="lbl-kpi-turns"></span><span class="info-tip" id="tip-kpi-turns" tabindex="0" aria-label="info">?</span></span>
                <span class="kpi-tag">TURNS</span>
              </div>
              <div class="kpi-main">
                <span class="kpi-value num" id="val-saved-turns">0</span>
                <span class="badge badge-green num" id="val-turns-pct">-0%</span>
              </div>
              <div id="spark-turns" style="height:24px;margin-bottom:6px;"></div>
              <div class="kpi-sub num" id="sub-kpi-turns"></div>
            </div>

            <div class="hero-pillar" id="pillar-fastpath">
              <div class="kpi-head">
                <span class="kpi-label-wrap"><span class="kpi-label" id="lbl-kpi-fastpath"></span><span class="info-tip" id="tip-kpi-fastpath" tabindex="0" aria-label="info">?</span></span>
                <span class="kpi-tag">FAST-PATH</span>
              </div>
              <div class="kpi-main">
                <span class="kpi-value num" id="val-det-rate">0.0%</span>
                <span class="badge badge-green num" id="val-det-steps-badge">0/0</span>
              </div>
              <div class="pillar-split-bar"><div class="pillar-split-det" id="bar-det-pct" style="width:0%"></div><div class="pillar-split-ai" id="bar-ai-pct" style="width:0%"></div></div>
              <div class="kpi-sub num" id="sub-kpi-fastpath"></div>
            </div>
          </div>
        </div>

        <!-- Row 2: End-to-End Execution & Savings Storyline Pipeline -->
        <div class="card funnel-card" id="funnel-card">
          <div class="chart-head" style="margin-bottom:4px;">
            <div>
              <h2 class="chart-title" id="funnel-title"></h2>
              <p class="chart-sub" id="funnel-sub"></p>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="badge badge-green num" id="funnel-badge-turns"></span>
              <span class="badge badge-green num" id="funnel-badge-noise"></span>
            </div>
          </div>
          <div class="flow-pipeline" id="flow-pipeline-host"></div>
        </div>

        <!-- Row 3: Full-Width Trend Chart -->
        <div class="card trend-card-full" id="card-trend-main">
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

        <!-- Row 4: Decision AI Usage (Bars + Calls Line) + Execution & Ambiguity Handoff Outcomes -->
        <div class="two-col" id="row-distill-turns">
          <div class="card" id="card-distill-chart">
            <div class="chart-head">
              <div>
                <h2 class="chart-title" id="distill-chart-title"></h2>
                <p class="chart-sub num" id="distill-chart-sub"></p>
              </div>
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <div class="chart-legend" id="distill-legend"></div>
                <span class="badge badge-green num" id="val-distill-avg-pill"></span>
              </div>
            </div>
            <div class="chart-wrap">
              <div id="distill-svg-host"></div>
              <div class="chart-tooltip num" id="distill-tooltip"></div>
            </div>
          </div>

          <div class="card" id="card-turns-status" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div class="kpi-head" style="margin-bottom:4px;">
                <span class="kpi-label-wrap"><span class="chart-title" id="lbl-status-title" style="margin:0;"></span><span class="info-tip" id="tip-status-title" tabindex="0" aria-label="info">?</span></span>
                <span class="kpi-sub num" id="lbl-status-total"></span>
              </div>
              <div class="outcome-bars" id="status-bars-host"></div>
            </div>
            <div class="card-footer-line" style="margin-top:16px;">
              <span class="num" id="lbl-status-footer"></span>
              <span class="badge badge-green num" id="val-receipt-pill"></span>
            </div>
          </div>
        </div>

        <!-- Row 5: Active Environment Summary -->
        <div class="card env-bar-card" id="card-env-summary">
          <div class="env-bar-head">
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="chart-title" id="lbl-env-title" style="margin:0;"></span>
              <span class="badge badge-slate mono">LOCAL</span>
              <span class="mono" style="font-size:11.5px;color:var(--text-3);" id="lbl-env-rev"></span>
            </div>
            <button class="link-btn" id="btn-goto-settings"></button>
          </div>
          <div class="env-bar-grid" id="env-summary-list"></div>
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
            <div class="provider-card" id="prov-google" data-provider="google"><span aria-hidden="true" class="ab-brand ab-google"><img width="32" height="32" alt="" src="data:image/svg+xml;base64,PHN2ZyBoZWlnaHQ9IjQ4IiBzdHlsZT0iZmxleDpub25lO2xpbmUtaGVpZ2h0OjEiIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjQ4IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjx0aXRsZT5HZW1pbmk8L3RpdGxlPjxwYXRoIGQ9Ik0yMC42MTYgMTAuODM1YTE0LjE0NyAxNC4xNDcgMCAwMS00LjQ1LTMuMDAxIDE0LjExMSAxNC4xMTEgMCAwMS0zLjY3OC02LjQ1Mi41MDMuNTAzIDAgMDAtLjk3NSAwIDE0LjEzNCAxNC4xMzQgMCAwMS0zLjY3OSA2LjQ1MiAxNC4xNTUgMTQuMTU1IDAgMDEtNC40NSAzLjAwMWMtLjY1LjI4LTEuMzE4LjUwNS0yLjAwMi42NzhhLjUwMi41MDIgMCAwMDAgLjk3NWMuNjg0LjE3MiAxLjM1LjM5NyAyLjAwMi42NzdhMTQuMTQ3IDE0LjE0NyAwIDAxNC40NSAzLjAwMSAxNC4xMTIgMTQuMTEyIDAgMDEzLjY3OSA2LjQ1My41MDIuNTAyIDAgMDAuOTc1IDBjLjE3Mi0uNjg1LjM5Ny0xLjM1MS42NzctMi4wMDNhMTQuMTQ1IDE0LjE0NSAwIDAxMy4wMDEtNC40NSAxNC4xMTMgMTQuMTEzIDAgMDE2LjQ1My0zLjY3OC41MDMuNTAzIDAgMDAwLS45NzUgMTMuMjQ1IDEzLjI0NSAwIDAxLTIuMDAzLS42Nzh6IiBmaWxsPSIjMzE4NkZGIj48L3BhdGg+PHBhdGggZD0iTTIwLjYxNiAxMC44MzVhMTQuMTQ3IDE0LjE0NyAwIDAxLTQuNDUtMy4wMDEgMTQuMTExIDE0LjExMSAwIDAxLTMuNjc4LTYuNDUyLjUwMy41MDMgMCAwMC0uOTc1IDAgMTQuMTM0IDE0LjEzNCAwIDAxLTMuNjc5IDYuNDUyIDE0LjE1NSAxNC4xNTUgMCAwMS00LjQ1IDMuMDAxYy0uNjUuMjgtMS4zMTguNTA1LTIuMDAyLjY3OGEuNTAyLjUwMiAwIDAwMCAuOTc1Yy42ODQuMTcyIDEuMzUuMzk3IDIuMDAyLjY3N2ExNC4xNDcgMTQuMTQ3IDAgMDE0LjQ1IDMuMDAxIDE0LjExMiAxNC4xMTIgMCAwMTMuNjc5IDYuNDUzLjUwMi41MDIgMCAwMC45NzUgMGMuMTcyLS42ODUuMzk3LTEuMzUxLjY3Ny0yLjAwM2ExNC4xNDUgMTQuMTQ1IDAgMDEzLjAwMS00LjQ1IDE0LjExMyAxNC4xMTMgMCAwMTYuNDUzLTMuNjc4LjUwMy41MDMgMCAwMDAtLjk3NSAxMy4yNDUgMTMuMjQ1IDAgMDEtMi4wMDMtLjY3OHoiIGZpbGw9InVybCgjbG9iZS1pY29ucy1nZW1pbmktMC1fUl8wXykiPjwvcGF0aD48cGF0aCBkPSJNMjAuNjE2IDEwLjgzNWExNC4xNDcgMTQuMTQ3IDAgMDEtNC40NS0zLjAwMSAxNC4xMTEgMTQuMTExIDAgMDEtMy42NzgtNi40NTIuNTAzLjUwMyAwIDAwLS45NzUgMCAxNC4xMzQgMTQuMTM0IDAgMDEtMy42NzkgNi40NTIgMTQuMTU1IDE0LjE1NSAwIDAxLTQuNDUgMy4wMDFjLS42NS4yOC0xLjMxOC41MDUtMi4wMDIuNjc4YS41MDIuNTAyIDAgMDAwIC45NzVjLjY4NC4xNzIgMS4zNS4zOTcgMi4wMDIuNjc3YTE0LjE0NyAxNC4xNDcgMCAwMTQuNDUgMy4wMDEgMTQuMTEyIDE0LjExMiAwIDAxMy42NzkgNi40NTMuNTAyLjUwMiAwIDAwLjk3NSAwYy4xNzItLjY4NS4zOTctMS4zNTEuNjc3LTIuMDAzYTE0LjE0NSAxNC4xNDUgMCAwMTMuMDAxLTQuNDUgMTQuMTEzIDE0LjExMyAwIDAxNi40NTMtMy42NzguNTAzLjUwMyAwIDAwMC0uOTc1IDEzLjI0NSAxMy4yNDUgMCAwMS0yLjAwMy0uNjc4eiIgZmlsbD0idXJsKCNsb2JlLWljb25zLWdlbWluaS0xLV9SXzBfKSI+PC9wYXRoPjxwYXRoIGQ9Ik0yMC42MTYgMTAuODM1YTE0LjE0NyAxNC4xNDcgMCAwMS00LjQ1LTMuMDAxIDE0LjExMSAxNC4xMTEgMCAwMS0zLjY3OC02LjQ1Mi41MDMuNTAzIDAgMDAtLjk3NSAwIDE0LjEzNCAxNC4xMzQgMCAwMS0zLjY3OSA2LjQ1MiAxNC4xNTUgMTQuMTU1IDAgMDEtNC40NSAzLjAwMWMtLjY1LjI4LTEuMzE4LjUwNS0yLjAwMi42NzhhLjUwMi41MDIgMCAwMDAgLjk3NWMuNjg0LjE3MiAxLjM1LjM5NyAyLjAwMi42NzdhMTQuMTQ3IDE0LjE0NyAwIDAxNC40NSAzLjAwMSAxNC4xMTIgMTQuMTEyIDAgMDEzLjY3OSA2LjQ1My41MDIuNTAyIDAgMDAuOTc1IDBjLjE3Mi0uNjg1LjM5Ny0xLjM1MS42NzctMi4wMDNhMTQuMTQ1IDE0LjE0NSAwIDAxMy4wMDEtNC40NSAxNC4xMTMgMTQuMTEzIDAgMDE2LjQ1My0zLjY3OC41MDMuNTAzIDAgMDAwLS45NzUgMTMuMjQ1IDEzLjI0NSAwIDAxLTIuMDAzLS42Nzh6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtZ2VtaW5pLTItX1JfMF8pIj48L3BhdGg+PGRlZnM+PGxpbmVhckdyYWRpZW50IGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0ibG9iZS1pY29ucy1nZW1pbmktMC1fUl8wXyIgeDE9IjciIHgyPSIxMSIgeTE9IjE1LjUiIHkyPSIxMiI+PHN0b3Agc3RvcC1jb2xvcj0iIzA4Qjk2MiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzA4Qjk2MiIgc3RvcC1vcGFjaXR5PSIwIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJsb2JlLWljb25zLWdlbWluaS0xLV9SXzBfIiB4MT0iOCIgeDI9IjExLjUiIHkxPSI1LjUiIHkyPSIxMSI+PHN0b3Agc3RvcC1jb2xvcj0iI0Y5NDU0MyI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0Y5NDU0MyIgc3RvcC1vcGFjaXR5PSIwIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJsb2JlLWljb25zLWdlbWluaS0yLV9SXzBfIiB4MT0iMy41IiB4Mj0iMTcuNSIgeTE9IjEzLjUiIHkyPSIxMiI+PHN0b3Agc3RvcC1jb2xvcj0iI0ZBQkMxMiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iLjQ2IiBzdG9wLWNvbG9yPSIjRkFCQzEyIiBzdG9wLW9wYWNpdHk9IjAiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48L3N2Zz4="/></span>
              <div class="provider-card-title">Google Gemini Decision 1</div>
              <div class="provider-card-sub" id="prov-google-sub"></div>
            </div>
            <div class="provider-card" id="prov-system-one" data-provider="system-one"><span aria-hidden="true" class="ab-brand ab-system-one"><img width="32" height="32" alt="" src="data:image/png;base64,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"/></span>
              <div class="provider-card-title">TypeSafe JEV / System One</div>
              <div class="provider-card-sub" id="prov-system-one-sub"></div>
            </div>
          </div>
          <div class="form-grid">
            <div class="form-field full">
              <label class="form-label" for="inp-api-key"><span id="lbl-api-key"></span><span class="form-hint" id="hint-api-key"></span></label>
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
        <div class="provider-grid" id="browser-mode-grid">
          <div class="provider-card selected" id="bmode-managed" data-browser-mode="managed" role="button" tabindex="0">
            <div class="provider-card-title" id="bmode-managed-title"></div>
            <div class="provider-card-sub" id="bmode-managed-sub"></div>
          </div>
          <div class="provider-card" id="bmode-extension" data-browser-mode="extension" role="button" tabindex="0">
            <div class="provider-card-title" id="bmode-extension-title"></div>
            <div class="provider-card-sub" id="bmode-extension-sub"></div>
          </div>
        </div>
        <div class="ext-mode-panel hidden" id="extension-mode-panel">
          <div class="ext-panel-head">
            <div class="ext-panel-status">
              <span class="toggle-title" id="lbl-ext-status-title"></span>
              <span class="badge badge-slate" id="ext-status-badge"></span>
              <span class="badge badge-slate hidden" id="ext-managed-tabs-badge"></span>
            </div>
            <button class="btn" type="button" id="btn-refresh-ext-status"></button>
          </div>
          <div class="form-grid" style="margin-top:12px;">
            <div class="form-field full">
              <label class="form-label"><span id="lbl-bridge-port"></span><span class="form-hint mono" id="hint-bridge-port"></span></label>
              <input class="input mono" type="number" id="inp-bridge-port" min="1024" max="65535" step="1" value="19384" />
            </div>
          </div>
          <div class="ext-install-box">
            <div class="toggle-title" id="lbl-ext-install-title"></div>
            <div class="toggle-sub" id="txt-ext-install-desc" style="margin-top:4px;"></div>
            <ol class="ext-steps" id="ext-install-steps"></ol>
            <div class="ext-panel-actions">
              <a class="btn btn-primary" id="btn-install-ext-store" href="https://chromewebstore.google.com/detail/airbrowse/fojleenmhgdfgedfbiagcloakghpojng" target="_blank" rel="noopener noreferrer" style="text-decoration:none;"></a>
              <a class="btn btn-primary" id="btn-install-ext-edge" href="https://microsoftedge.microsoft.com/addons/detail/cfndcoeekgfipjlckgffaaplfjbcpfpa" target="_blank" rel="noopener noreferrer" style="text-decoration:none;"></a>
              <button class="btn" type="button" id="btn-open-ext-folder"></button>
              <span class="form-hint mono" id="ext-folder-path"></span>
            </div>
          </div>
        </div>
        <div id="managed-mode-fields">
          <div class="form-grid">
            <div class="form-field full">
              <label class="form-label" id="lbl-browser-channel"></label>
              <select class="input" id="inp-channel">
                <option value="auto">Auto (Chrome / Edge)</option>
                <option value="chrome">Google Chrome</option>
                <option value="msedge">Microsoft Edge</option>
                <option value="chromium">Playwright Chromium</option>
              </select>
            </div>
            <div class="form-field hidden">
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
        <div class="ab-mcp-head"><h3 id="mcp-oneclick-title"></h3><span id="ab-mcp-count"></span></div>
        <p class="settings-desc" id="mcp-oneclick-desc"></p>
        <div class="agent-rules-toggle">
          <div>
            <div class="toggle-title" id="lbl-include-rules"></div>
            <div class="toggle-sub" id="sub-include-rules"></div>
          </div>
          <label class="switch"><input type="checkbox" id="inp-include-rules" checked aria-labelledby="lbl-include-rules" /><span class="slider"></span></label>
        </div>
        <div class="agent-list" id="agent-install-list"></div>
        <div style="margin-top:6px;"><span class="badge badge-green hidden" id="agent-install-status"></span></div>
      </div>

      <div class="card settings-card" id="mcp-first-prompt-card">
        <div id="mcp-first-prompt-head">
          <h3 id="mcp-first-prompt-title"></h3>
          <span class="badge badge-green first-prompt-pill hidden" id="mcp-first-prompt-detected"></span>
        </div>
        <p class="settings-desc" id="mcp-first-prompt-desc"></p>
        <div class="segmented" id="mcp-first-prompt-mode" style="margin-bottom:12px;">
          <button class="seg-btn active" type="button" id="mcp-first-mode-coding" data-mode="coding"></button>
          <button class="seg-btn" type="button" id="mcp-first-mode-chat" data-mode="chat"></button>
        </div>
        <pre class="code-box" id="mcp-first-prompt-code"></pre>
        <div class="test-bar">
          <button class="btn btn-primary" type="button" id="btn-copy-first-prompt"></button>
        </div>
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
            <div class="form-hint">Chain multi-step browser flows in 1 Main AI turn</div>
          </div>
          <div class="mcp-tool-item">
            <div class="mono" style="font-weight:600;margin-bottom:4px;">browser_read</div>
            <div class="form-hint">Read bounded text, structured data, diagnostic elements, or targeted screenshots (mode: &quot;screenshot&quot;)</div>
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

    <section id="view-guide" class="guide-wrap hidden"></section>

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

  <div id="doctor-modal" class="agent-modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="doctor-modal-title">
    <div class="agent-modal-card doctor-modal-card">
      <div class="doctor-head">
        <h3 class="agent-modal-title" id="doctor-modal-title" style="margin:0;"></h3>
        <button class="btn" type="button" id="btn-doctor-rerun"></button>
      </div>
      <p class="doctor-summary" id="doctor-modal-summary"></p>
      <div class="doctor-list" id="doctor-check-list"></div>
      <div class="agent-modal-actions">
        <button class="btn btn-primary" type="button" id="btn-close-doctor"></button>
      </div>
    </div>
  </div>

  <div class="floating-star-wrap hidden" id="floating-star-wrap">
    <a class="floating-star-btn" id="about-star-btn" target="_blank" rel="noopener noreferrer"></a>
    <button class="floating-star-close" id="btn-close-star" type="button" aria-label="Close">×</button>
  </div>

`;
}
