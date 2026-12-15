(function (globalScope) {
  const MESSAGES = {
    'zh-CN': {
      appName: 'AirBrowse',
      appSub: '本地浏览器引擎',
      statusConnected: '已连接',
      statusDisconnected: '未连接',
      statusConnecting: '连接中…',
      settingsTitle: '连接设置',
      settingsAdvancedTitle: '高级连接（默认 19384）',
      settingsAdvancedEdit: '修改',
      settingsAdvancedCollapse: '收起',
      settingsPort: '本地桥接端口',
      settingsPortHint: '需与控制台「参数配置 → 浏览器与登录态」中的桥接端口一致',
      settingsToken: '本地配对 Token（可选）',
      settingsTokenPlaceholder: '留空自动鉴权',
      settingsTokenHint: '一般留空即可；如需手动配对可查看 ~/.airbrowse/bridge-token',
      settingsLang: '界面语言',
      settingsSave: '保存并重连',
      settingsSaved: '已保存',
      settingsReplayGuide: '重看安装引导',
      allowAiTitle: '允许 AI 使用此浏览器',
      allowAiSub: 'AI 新开标签页自动接管，关闭即释放全部',
      guideRowTitle: '产品说明与上手引导',
      guideRowSub: '查看工作原理、接入步骤与使用说明',
      guideRowAction: '查看',
      btnAttachTab: '把当前标签页交给 AI',
      btnDetachTab: '停止接管当前标签页',
      btnTabUnsupported: '当前系统页面暂不支持接管',
      currentTabManaged: '当前标签页正由 AI 托管',
      savingsTotalTitle: '累计节省',
      savingsTodayLabel: '今日',
      savingsTag: '看详情 ↗',
      savingsTokensUnit: 'Tokens',
      savingsCostLabel: '约省',
      savingsNoiseLabel: '噪音拦截',
      savingsTurnsLabel: '省下轮次',
      savingsTurnsUnit: '轮',
      savingsTotalEmpty: '发起一次任务即可实时累计收益',
      savingsTodayEmpty: '今日暂无新任务',
      managedTabsCount: (n) => `已托管 ${n} 个标签页`,
      openConsole: '打开控制台 →',
      offlineTitle: '未检测到本地 AirBrowse 服务',
      offlineDesc: 'AirBrowse 100% 纯本地运行（无云端中转）。请先在终端启动本地服务（如已安装旧版请升级至 v1.0.0+）：',
      btnCopyCmd: '复制命令',
      btnCopied: '已复制',
      btnReconnect: '重新连接',
      btnOpenGuide: '打开安装引导',
      // Onboarding
      onbBadgeLocal: '100% 纯本地直连 · 零云端中转',
      onbGithubLink: 'GitHub 主页 ↗',
      onbSwitchLang: 'EN',
      onbNewTitle: '欢迎安装 AirBrowse',
      onbNewSubtitle: '通过本地 DOM 蒸馏过滤 95%+ 网页噪音、压缩 70%+ 多步轮次，让 Claude Code / Codex / Cursor 等 7 大 AI 客户端安全使用你已登录的日常浏览器。',
      onbHowTitle: 'AirBrowse 如何工作（为什么需要启动本地服务？）',
      onbHow1Title: '① AI 客户端发指令',
      onbHow1Desc: '你在 Claude Code、Codex、Cursor 等客户端照常下达网页任务',
      onbHow2Title: '② 本地引擎 DOM 蒸馏',
      onbHow2Desc: '本机 AirBrowse 过滤冗余网页载荷，帮主 AI 省下 95%+ tokens',
      onbHow3Title: '③ 扩展安全执行',
      onbHow3Desc: '仅通过 127.0.0.1 在你的日常 Chrome 中执行，随时可暂停',
      onbValue1Title: '复用现有登录态',
      onbValue1Desc: '直接操作公司后台与 SaaS，告别重复扫码和手敲调试端口。',
      onbValue2Title: '极简权限 · 纯本地',
      onbValue2Desc: '仅连接 127.0.0.1 本地桥接，不申请全站权限，不上传任何页面数据。',
      onbValue3Title: '省 95%+ 上下文',
      onbValue3Desc: '本地 DOM 蒸馏 + 多步轮次压缩，替你的主 AI 省下大量 tokens 与等待时间。',
      onbStep1Title: '第一步：在终端启动本地 AirBrowse',
      onbStep1Desc: '复制下方命令并在任意终端运行（需要 Node.js 20+）：',
      onbStep2Title: '第二步：等待自动连通',
      onbStep2Waiting: '正在监听 127.0.0.1:{port} 心跳… 启动后会自动亮绿灯',
      onbStep2Connected: '已检测到本地 AirBrowse 服务（v{version}）！',
      onbStep3Title: '第三步：固定扩展图标到工具栏',
      onbStep3Desc: '点击浏览器右上角拼图图标，将 AirBrowse 固定（Pin）到工具栏，随时查看今日省钱收益与一键接管标签页。',
      onbExistBadge: '已自动检测到本地 AirBrowse（v{version}）',
      onbExistTitle: 'AirBrowse 已就绪，开始安全接管日常浏览器',
      onbExistSubtitle: '本地桥接已通过 127.0.0.1:{port} 连通，无需任何额外配置。',
      onbQuick1Title: '1. 固定图标到工具栏',
      onbQuick1Desc: '点击右上角拼图图标，将 AirBrowse 固定到工具栏，方便随时查看连接状态与今日收益。',
      onbQuick2Title: '2. 一键交给 AI 或开启自动接管',
      onbQuick2Desc: '点击图标开启「允许 AI 使用此浏览器」，或直接把当前已登录的标签页交给 AI。',
      onbBackConsole: '返回 AirBrowse 控制台 →',
      onbCheckAgain: '立即重新检测',
    },
    en: {
      appName: 'AirBrowse',
      appSub: 'Local Browser Engine',
      statusConnected: 'Connected',
      statusDisconnected: 'Offline',
      statusConnecting: 'Connecting…',
      settingsTitle: 'Connection Settings',
      settingsAdvancedTitle: 'Advanced (Default 19384)',
      settingsAdvancedEdit: 'Edit',
      settingsAdvancedCollapse: 'Hide',
      settingsPort: 'Local Bridge Port',
      settingsPortHint: 'Must match the bridge port in Console → Parameters → Browser & Session',
      settingsToken: 'Local Pairing Token (Optional)',
      settingsTokenPlaceholder: 'Leave blank for auto-auth',
      settingsTokenHint: 'Usually left blank; optional token is stored in ~/.airbrowse/bridge-token',
      settingsLang: 'Language',
      settingsSave: 'Save & Reconnect',
      settingsSaved: 'Saved',
      settingsReplayGuide: 'Replay Setup Guide',
      allowAiTitle: 'Allow AI to use this browser',
      allowAiSub: 'Auto-attach new AI tabs; turn off to release all',
      guideRowTitle: 'Product Guide & Setup',
      guideRowSub: 'How AirBrowse works, setup steps & tips',
      guideRowAction: 'View',
      btnAttachTab: 'Hand Current Tab to AI',
      btnDetachTab: 'Stop Controlling This Tab',
      btnTabUnsupported: 'System pages cannot be attached',
      currentTabManaged: 'Current tab is managed by AI',
      savingsTotalTitle: 'All-Time Saved',
      savingsTodayLabel: 'Today',
      savingsTag: 'Details ↗',
      savingsTokensUnit: 'Tokens',
      savingsCostLabel: 'Est. saved',
      savingsNoiseLabel: 'Noise cut',
      savingsTurnsLabel: 'Turns saved',
      savingsTurnsUnit: 'turns',
      savingsTotalEmpty: 'Run your first task to start tracking savings',
      savingsTodayEmpty: 'No runs today yet',
      managedTabsCount: (n) => `${n} managed ${n === 1 ? 'tab' : 'tabs'}`,
      openConsole: 'Open Console →',
      offlineTitle: 'Local AirBrowse Service Not Detected',
      offlineDesc: 'AirBrowse runs 100% locally with zero cloud relay. Start the local service in your terminal (upgrade to v1.0.0+ if already installed):',
      btnCopyCmd: 'Copy Command',
      btnCopied: 'Copied',
      btnReconnect: 'Reconnect',
      btnOpenGuide: 'Open Setup Guide',
      // Onboarding
      onbBadgeLocal: '100% Local Direct · Zero Cloud',
      onbGithubLink: 'GitHub ↗',
      onbSwitchLang: '中文',
      onbNewTitle: 'Welcome to AirBrowse',
      onbNewSubtitle: 'Filter 95%+ page noise and cut 70%+ turns — let Claude Code, Codex, Cursor, and 4 more AI clients safely use your logged-in browser.',
      onbHowTitle: 'How AirBrowse Works (Why start a local service?)',
      onbHow1Title: '1. Your AI Client Sends a Task',
      onbHow1Desc: 'Ask Claude Code, Codex, or Cursor to read or act on web pages as usual',
      onbHow2Title: '2. Local DOM Distillation',
      onbHow2Desc: 'AirBrowse strips page noise locally, saving 95%+ tokens for your main AI',
      onbHow3Title: '3. Safe Execution in Chrome',
      onbHow3Desc: 'Runs strictly over 127.0.0.1 in your daily browser—pause anytime',
      onbValue1Title: 'Reuse Existing Logins',
      onbValue1Desc: 'Work directly in your logged-in admin panels and SaaS apps without manual debug flags.',
      onbValue2Title: 'Minimal Permissions · Local Only',
      onbValue2Desc: 'Talks only to 127.0.0.1. No <all_urls> permission and zero cloud data transmission.',
      onbValue3Title: '95%+ Less Context',
      onbValue3Desc: 'Local DOM distillation and multi-step batching save massive tokens and wait time.',
      onbStep1Title: 'Step 1: Start AirBrowse locally',
      onbStep1Desc: 'Copy and run this command in your terminal (Node.js 20+ required):',
      onbStep2Title: 'Step 2: Automatic connection',
      onbStep2Waiting: 'Listening for heartbeat on 127.0.0.1:{port}… turns green automatically once started',
      onbStep2Connected: 'Connected to local AirBrowse (v{version})!',
      onbStep3Title: 'Step 3: Pin the icon to your toolbar',
      onbStep3Desc: 'Click the puzzle icon in your browser toolbar and pin AirBrowse for one-click tab handoff and daily savings.',
      onbExistBadge: 'Local AirBrowse Connected (v{version})',
      onbExistTitle: 'AirBrowse Is Ready',
      onbExistSubtitle: 'Connected locally via 127.0.0.1:{port} — no extra configuration needed.',
      onbQuick1Title: '1. Pin to your toolbar',
      onbQuick1Desc: 'Pin AirBrowse from the extensions menu so you can check status and daily savings at a glance.',
      onbQuick2Title: '2. Hand over tabs or enable auto-attach',
      onbQuick2Desc: 'Click the icon to toggle "Allow AI to use this browser" or attach the active logged-in tab.',
      onbBackConsole: 'Back to AirBrowse Console →',
      onbCheckAgain: 'Check Again',
    },
  };

  function detectDefaultLang() {
    const nav = (typeof navigator !== 'undefined' && navigator.language) || 'en';
    return nav.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en';
  }

  function resolveLang(stored) {
    if (stored === 'zh-CN' || stored === 'en') return stored;
    return detectDefaultLang();
  }

  function getDict(lang) {
    return MESSAGES[resolveLang(lang)] || MESSAGES.en;
  }

  function formatCompactNumber(num) {
    const n = Number(num) || 0;
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
    if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
    return n.toLocaleString();
  }

  function formatCurrency(stats, lang) {
    const resolved = resolveLang(lang);
    if (resolved === 'zh-CN') {
      const val = Number(stats && stats.savedCny) || 0;
      if (val > 0 && val < 0.01) return '< ¥0.01';
      return `¥${val.toFixed(2)}`;
    }
    const val = Number(stats && stats.savedUsd) || 0;
    if (val > 0 && val < 0.01) return '< $0.01';
    return `$${val.toFixed(2)}`;
  }

  globalScope.AirBrowseI18n = {
    MESSAGES,
    detectDefaultLang,
    resolveLang,
    getDict,
    formatCompactNumber,
    formatCurrency,
  };
})(typeof window !== 'undefined' ? window : self);
