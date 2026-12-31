export function buildScriptI18n(params: { safeToken: string; safeLang: string }): string {
  const { safeToken, safeLang } = params;
  return `    const TOKEN = ${safeToken};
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
    let traceFilter = 'all';
    let mcpClientPreset = 'claude-code';
    let firstPromptMode = 'coding';
    let firstPromptModeManual = false;
    let latestStats = null;
    let latestSeries = [];
    let latestRecentDistill = [];
    let latestRecentTraces = [];
    let latestEnv = null;
    let lastStatsFingerprint = '';
    let lastHeroTokenText = '';
    let lastHeroTokenValue = null;
    let serverConfig = null;
    let observedRevision = 0;
    let dirty = false;
    let latestAgents = [];
    let latestExtStatus = null;

    const DICT = {
      'zh-CN': {
        tabDashboard: '数据大屏',
        tabSettings: '参数配置',
        tabMcp: 'MCP 接入',
        tabSystem: '系统设置',
        tabGuide: '产品说明',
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
        milestoneTokensTitle: '里程碑达成：已累计省下 10 万+ 主 AI tokens',
        milestoneTokensDesc: (tokens) => '本地 DOM 蒸馏已为你累计省下 ' + tokens + ' tokens，生成一张高清 PNG 战绩卡留念吧。',
        milestoneDetTitle: '里程碑达成：累计 10+ 步确定性直通（零 AI）',
        milestoneDetDesc: (steps) => '已有 ' + steps + ' 步操作实现确定性直通（零判断型 AI 调用），生成一张高清 PNG 战绩卡分享成果吧。',
        btnMilestoneShare: '生成我的战绩卡',
        btnMilestoneDismiss: '不再提示',
        btnDoctor: '一键体检',
        doctorTitle: '全链路体检（Doctor）',
        doctorRunning: '正在并行检查本地服务、伴侣扩展、MCP 客户端、引导规则与判断型 AI…',
        doctorSummaryHealthy: (ms) => '全部 5 项核心节点绿灯通过（耗时 ' + ms + 'ms）',
        doctorSummaryIssues: (pass, warn, fail, ms) => pass + ' 项正常 · ' + warn + ' 项待优化 · ' + fail + ' 项异常（' + ms + 'ms）',
        doctorRerun: '重新体检',
        doctorClose: '关闭',
        doctorFixMcp: '一键写入 MCP',
        doctorFixRules: '一键更新规则',
        doctorFixGuide: '前往接入指南',
        doctorFixSettings: '前往参数配置',
        doctorFixing: '修复中…',
        doctorFixedToast: (n) => '已自动修复 ' + n + ' 个客户端配置，正在复检…',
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
        emptyTitle: '尚未配置判断小模型密钥',
        emptyDesc: '在参数配置填写 1 个免费 Gemini API 密钥，即可开启低上下文浏览器自动化并记录本地收益',
        emptySetup: '前往配置密钥',
        emptyReadyBadge: '环境已就绪',
        emptyReadyTitle: '配置已生效，等待首次浏览器任务',
        emptyReadyDesc: '你的判断小模型密钥已启用；在 Codex / Claude Code 中用 AirBrowse 完成 1 次网页任务后，刷新即可查看压缩率与收益图表',
        emptyReadyBtn: '查看 MCP 接入指南',
        emptyRefreshBtn: '刷新数据',
        onbStepDone: '已完成',
        onbStepPending: '待配置',
        onbStepOptional: '可选体验',
        onbStep1Title: '准备运行模式',
        onbStep1DescReady: '已就绪（已配密钥或开启双层免密钥模式），可随时开始任务。',
        onbStep1DescPending: '填入 1 个免费 Gemini 密钥，或在参数页切换双层免密钥模式。',
        onbStep1Btn: '参数配置',
        onbStep2Title: '一键接入 AI 客户端',
        onbStep2DescReady: (n) => '已检测到 ' + n + ' 个已接入 AirBrowse 的客户端，重启后即可使用。',
        onbStep2DescPending: '支持 Claude Code、Codex、Cursor、Windsurf、Cline、Roo Code 与 VS Code Copilot。',
        onbStep2Btn: '一键接入',
        onbStep3Title: '10 秒一键体验省 Token',
        onbStep3Desc: '在内置本地沙盒表单连续完成 5 步操作（零外网、免密钥），立即点亮收益图表。',
        onbDemoBtn: '▶ 10 秒一键体验',
        onbDemoRunning: '正在本地沙盒执行 5 步任务…',
        onbDemoSuccess: (pct, tok, ms) => '体验完成！拦截 ' + pct + '% 噪音（约省 ' + tok + ' tokens · ' + ms + 'ms）',
        onbDemoErrBrowser: '未检测到本机 Chrome / Edge，请先安装浏览器后再试',
        detailsSummaryTitle: '展开详细分析、环境摘要与最近执行记录',
        detailsSummaryCount: (calls, traces) => calls + ' 次调用 · ' + traces + ' 条脱敏记录',
        kpiTokens: '累计节省 tokens',
        heroLive: '实时同步',
        heroCostAnchor: (cny) => '按 ¥21/M 主 AI 参考价 · 约省 ¥' + cny,
        heroCostAnchorSmall: '按 ¥21/M 主 AI 参考价 · 已省 < ¥0.01',
        tipKpiTokens: '按「(原始网页载荷 - 传给主 AI 的精简回执) ÷ 4」估算；判断型 AI 兜底消耗在三层明细中单独透明展示，不与主 AI 节省混算。',
        tipKpiTurns: '把原本需要来回问好几轮的点击、输入、翻页合并成 1 次连续执行，直接减少主 AI 对话轮次与重复上下文。',
        tipKpiFastpath: '按步统计：无需调用任何 AI、纯靠本地规则直接命中并完成操作的比例，毫秒级响应且 0 tokens 消耗。',
        tipKpiPayload: '本地 DOM 蒸馏将原始网页噪音拦在本地，计算公式：(原始载荷 - 传给主 AI 载荷) ÷ 原始载荷，即主 AI 载荷节省率。',
        tipStatusTitle: '「存疑交回」指遇到同名按钮或把握不足时主动停手防误点，交回主 AI 决策；「预期未达拦截」指操作后页面未按预期变化时及时提醒。',
        kpiTurns: '省下主 AI 轮次',
        kpiTurnsUnit: '轮',
        kpiTurnsSub: (saved, calls, base) => base + ' 轮 → ' + calls + ' 轮（多步合并，少问 ' + saved + ' 轮）',
        kpiPayload: '本地 DOM 蒸馏',
        kpiSavedBytes: (b) => b + ' 已拦截',
        kpiPayloadSub: (raw, ret) => '原始 ' + raw + ' → 主 AI 输入 ' + ret,
        kpiFastpath: '确定性直通（零 AI）',
        kpiFastpathSteps: (det, total) => det + ' / ' + total + ' 步',
        kpiFastpathSub: (det) => det + ' 步本地规则直通 · 0 判断型 AI tokens 消耗',
        kpiFastpathSubTwoLayer: '100% 本地规则直通 · 0 判断型 AI tokens 消耗',
        distillAvgPill: (avg, calls) => '单次平均 ' + avg + ' tokens · 累计 ' + calls + ' 次',
        receiptPill: (avg) => '平均回执 ' + avg + ' tokens',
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
        legendDecisionTok: '输入 tokens',
        legendDecisionCalls: '调用次数',
        distillChartTitle: '判断型 AI 调用数据',
        distillChartSub: '近 15 天每日输入 tokens（柱）与调用次数（折线）',
        distillNoCalls: '近 15 天暂无判断型 AI 调用（全部走确定性直通）',
        turnsCompareBase: '多步任务逐轮基线（单步原子）',
        turnsCompareUnit: '轮',
        statusTitle: '执行结果与存疑交回分布',
        statusCompleted: '一次完成',
        statusEarlyStop: '存疑交回（防误点）',
        statusVerifyFail: '预期未达拦截',
        statusOther: '其他异常',
        statusFooter: (ms, ok) => '平均耗时 ' + ms + 'ms · 一次完成率 ' + ok + '%',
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
        providerDeterministic: '确定性直通（零 AI）',
        dimDomain: '按脱敏域名',
        thName: '名称',
        thCalls: '调用次数',
        thSaved: '拦截载荷',
        thRatio: '压缩率',
        thTime: '平均耗时',
        traceTitle: '最近执行记录（脱敏）',
        traceSub: '展示最近 30 次调用的脱敏域名、执行路径与存疑交回状态，便于快速排障（零正文落盘）',
        traceFilterAll: '全部',
        traceFilterIssues: '仅异常 / 存疑交回',
        thTraceTime: '时间',
        thTraceTool: '工具',
        thTraceDomain: '脱敏域名',
        thTracePath: '执行路径',
        thTraceSaved: '拦截载荷',
        thTraceLatency: '耗时',
        thTraceStatus: '状态',
        tracePathDet: '确定性直通',
        tracePathMix: (det, ai) => '混合 (' + det + '直通/' + ai + 'AI)',
        tracePathAi: (n) => '判断 AI (' + n + '次)',
        tracePathAiFailed: '判断 AI（失败）',
        traceEmptyAll: '当前时间范围暂无执行记录',
        traceEmptyIssues: '当前时间范围无异常或存疑交回记录',
        traceStatusOk: '成功',
        traceStatusAmbiguous: '存疑交回',
        traceStatusNoMatch: '未找到元素',
        traceStatusStale: '元素失效',
        traceStatusVerify: '预期未达',
        traceStatusBudget: '达步数上限',
        traceStatusActionFailed: '操作失败',
        traceStatusNoKey: '未配密钥',
        traceStatusProviderErr: '判断服务异常',
        traceExpandHint: '点击展开单次任务对比',
        traceDetailTitle: '单次任务 tokens 节省对比',
        traceDetailNative: '原生全量快照（估算）',
        traceDetailAirbrowse: 'AirBrowse 本地 DOM 蒸馏',
        traceDetailSaved: (saved, pct) => '本次省下 ' + saved + ' tokens（压缩 ' + pct + '%）',
        traceDetailSavedTurns: (n) => '省下主 AI 轮次：' + n + ' 轮',
        dirtyBadge: '有未保存修改',
        anchorProvider: '模型与密钥',
        anchorBrowser: '浏览器与登录态',
        anchorUi: '界面与统计隐私',
        anchorTuning: '进阶调优',
        settingsNoticeTitle: '参数配置说明',
        settingsNoticeDesc: '非专业用户仅需填写 1 个 API 密钥即可开箱即用，其余参数均已内置最优默认值。',
        settingsNoticeBtn: '知道了，不再提示',
        secProviderTitle: '判断小模型与 API 密钥',
        provGoogleSub: '免费层每天 10,000 次请求 · 0 输出 Token（推荐）',
        provSystemOneSub: '支持 TypeSafe JEV 及本地 / 自建兼容接口（127.0.0.1 免密钥）',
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
        testErrRawPrefix: '原始返回：',
        testErrMap: {
          missing_key: { title: '未填写 API 密钥', hint: '请先在上方粘贴并确认 1 个 API 密钥，再点击测试连通性。', action: '去填密钥', target: 'inp-api-key' },
          invalid_key: { title: 'API 密钥无效或无权限', hint: '请检查是否复制完整、有无多余空格，或前往服务商控制台重新生成密钥。', action: '检查密钥', target: 'inp-api-key' },
          quota_exceeded: { title: '触发频率或配额限制（429）', hint: '免费层当前额度已触顶；可稍等片刻重试，或在下方进阶调优中调小「单次最大蒸馏 Token」，或切换至付费层 / System One。' },
          network_or_proxy: { title: '网络连接失败或当前地区受限', hint: '无法直连判断模型接口（常见于网络超时或 Google AI Studio 地区限制）。请检查本机系统网络 / VPN 连通性，或切换至 System One / 本地兼容接口后重试。' },
          model_or_endpoint: { title: '模型名称或接口地址不可用（404）', hint: '当前模型名或 Base URL 不存在，请核对拼写或恢复默认地址后重试。', action: '检查模型', target: 'inp-model' },
          unknown: { title: '连通测试失败', hint: '请查看下方原始报错信息，或核对网络与密钥设置后重试。' },
        },
        secBrowserTitle: '浏览器与登录态',
        secBrowserDesc: '优先复用本机 Chrome / Edge，默认开启持久 Profile 登录一次长期免登。',
        lblChannel: '浏览器引擎',
        consoleNoticeTitle: '控制台仅用于查看数据与修改配置，平时可直接关闭',
        consoleNoticeDesc: '使用 AirBrowse MCP 时无需保持此窗口打开。关闭控制台不会影响 AI 调用浏览器，也不会停止本地省 Token 数据统计；需要看数据或调配置时再从桌面图标打开即可。',
        consoleNoticeBtn: '知道了，不再提示',
        updateBannerTitle: '发现 AirBrowse 新版本 v{latest}',
        updateBannerDesc: '当前版本 v{current}，点击更新将自动升级本地控制台与 MCP 服务（升级完成后，请重启控制台及已接入的 AI 客户端以生效）。',
        updateBannerUpgradingDesc: '正在后台安装 AirBrowse v{latest}（{pct}%），通常需要 10–30 秒，请稍候…',
        updateBtnNow: '立即更新',
        whatsNewTitle: 'AirBrowse 已升级至新版本',
        whatsNewSub: '本次更新为你带来了这些实用改进：',
        whatsNewBtnClose: '知道了，开始使用',
        whatsNewBtnOpen: '新版本特性',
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
        onbModeHint: '选择 AI 操作浏览器的方式（随时可在「参数配置」切换）',
        bmodeManagedTitle: '独立专用浏览器（推荐默认）',
        bmodeManagedSub: 'AirBrowse 自动拉起独立 Profile 的 Chrome / Edge，与日常标签页完全隔离',
        bmodeExtTitle: '接管当前日常浏览器（伴侣扩展）',
        bmodeExtSub: '通过 100% 本地直连伴侣扩展复用你日常已登录的标签页，无需反复扫码',
        extStatusTitle: '伴侣扩展连接状态',
        extStatusConnected: (ver) => '扩展已连接' + (ver ? ' · v' + ver : ''),
        extStatusWaiting: '本地桥接已就绪 · 等待扩展连接',
        extStatusOffline: '本地桥接未启动',
        extManagedTabs: (n) => '已托管 ' + n + ' 个标签页',
        btnRefreshExt: '刷新状态',
        lblBridgePort: '本地桥接端口（仅 127.0.0.1 回环监听）',
        hintBridgePort: (port, mask) => '127.0.0.1:' + port + (mask ? ' · Token ' + mask : ''),
        extInstallTitle: '如何安装 AirBrowse 伴侣扩展',
        extInstallDesc: '纯本地直连零云端，推荐直接从 Chrome 或 Edge 应用商店一键安装；如无法访问商店，也可使用下方备用手动加载：',
        btnInstallExtStore: 'Chrome 应用商店一键安装 ↗',
        btnInstallExtEdge: 'Edge 应用商店一键安装 ↗',
        btnOpenExtFolder: '备用：打开本地扩展目录手动加载',
        extFolderOpened: '已打开本地扩展目录，请在浏览器扩展页点击「加载已解压的扩展程序」',
        extInstallSteps: [
          '推荐方式：点击下方「Chrome 应用商店一键安装」或「Edge 应用商店一键安装」，在商店页点击添加扩展',
          '备用方式（若无法访问应用商店）：在 chrome://extensions 或 edge://extensions 开启「开发者模式」，点击下方「备用：打开本地扩展目录手动加载」并通过「加载已解压的扩展程序」加载',
          '点击浏览器右上角拼图图标固定 AirBrowse 伴侣扩展，亮起绿灯即完成配对',
        ],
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
          minConfidence: '模型有多把握才自动执行；怕误点重要按钮可调高，频繁“存疑交回”可适当调低。',
          minMargin: '要求第一名与第二名概率拉开差距；同名按钮多时调高防点错，太保守时可调低。',
          defaultMaxSteps: '限制单次连续执行（browser_run_steps）的步数；长表单可调大，需频繁接手可调小。',
          decisionTimeoutMs: '等待判断模型响应的最长时间；走代理或网络慢时可调大，想快速交回主模型可调小。',
          actionTimeoutMs: '等待元素可见、可点击及结果验证生效的超时；加载较慢的重型后台可适当调大。',
        },
        providerKeyLinksHtml: '<div>获取密钥：<a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio（免费，无需绑卡）</a> · 免费层每天 10,000 次请求 / 50,000 TPM / 0 输出 Token</div><div>备用 / 自建：<a href="https://console.typesafe.ai" target="_blank" rel="noopener noreferrer">TypeSafe Console（System One / JEV）</a> · 约 ¥0.3/M 输入 Token，亦支持本地 / 自建兼容接口（127.0.0.1 / localhost 免密钥）</div>',
        mcpOneclickTitle: '一键安装到本地 AI 客户端',
        mcpOneclickDesc: '自动写入本地客户端 MCP 配置（修改前自动留存 .airbrowse.bak 备份），并可选同时写入全局引导规则，让 AI 优先调用 AirBrowse',
        lblIncludeRules: '同时写入全局引导规则（CLAUDE.md / AGENTS.md / Windsurf）',
        subIncludeRules: '使用带版本号的幂等标记块安全追加，不覆盖你现有的全局规则；支持 Claude Code、Codex 与 Windsurf 自动检测与更新',
        agentStatusInstalled: '已接入 MCP',
        agentStatusNotInstalled: '未接入',
        agentStatusDetected: '已检测到',
        agentStatusRulesOn: '规则最新',
        agentStatusRulesOutdated: '规则可更新',
        agentStatusRulesMissing: '未写规则',
        agentBtnInstall: '一键安装',
        agentBtnUpdate: '更新配置',
        agentBtnUpToDate: '已是最新',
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
        mcpToolsDesc: '主 AI 只需调用这 5 个精简工具即可完成浏览、读取、单步、多步连续自动化与会话管理',
        mcpCliTitle: '常用本地命令行指令',
        copyMcp: '复制配置片段',
        mcpFirstPromptTitle: '首条测试提示词（按客户端定制）',
        mcpFirstPromptDesc: '配置完成后，直接将下方提示词发给主 AI，立即验证 AirBrowse 是否已生效。',
        mcpFirstPromptDetected: (names) => '已识别：' + names,
        mcpFirstPromptModeCoding: '开发调试（IDE / CLI）',
        mcpFirstPromptModeChat: '网页阅读（对话客户端）',
        mcpFirstPromptCoding: '用 AirBrowse 打开我本地正在调试的页面（例如 http://localhost:3000），读取 Console 报错和失败的 Network 请求，帮我总结根因和修复建议。',
        mcpFirstPromptChat: '用 AirBrowse 打开 https://news.ycombinator.com，直接提取首页前 5 条热门主题的标题、核心看点和链接，用简明中文总结给我。',
        copyFirstPrompt: '复制测试提示词',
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
        funnelTitle: '任务执行与降本全链路',
        funnelSub: '按一次任务的真实流转顺序：主 AI 打包下发 → 本地蒸馏与分流 → 精简回执交回',
        funnelBadgeNoise: (pct) => '拦截噪音 ' + pct + '%',
        funnelBadgeTurns: (pct) => '多步轮次压缩 ' + pct + '%',
        funnelLeftTitle: '三层 tokens 压缩漏斗',
        funnelRightTitle: '多步轮次与分流漏斗',
        funnelRawLbl: '原始网页载荷',
        funnelFinalLbl: '主 AI 实际输入',
        funnelFinalLblTwoLayer: '主 AI 实际输入（免密钥）',
        funnelCallsLbl: 'AirBrowse 多步合并调用',
        flowStep1Title: '主 AI 打包下发',
        flowStep1Desc: '把连续操作打包成一次下发，不再逐轮来回问主 AI',
        flowBaseTurnsLbl: '传统逐轮',
        flowBatchedTurnsLbl: '多步合并',
        flowStep1Callout: (saved, pct) => '少问主 AI <strong>' + saved + ' 轮</strong> · 压缩 <strong>-' + pct + '%</strong>',
        flowStep2Title: '本地蒸馏与分流',
        flowStep2Desc: '先在本地滤掉网页噪音，再由规则直通或判断型 AI 兜底',
        funnelDistillLbl: '本地 DOM 蒸馏',
        funnelDistillLblTwoLayer: '本地 DOM 蒸馏（免密钥）',
        flowDistillFlow: (raw, dist) => '原始 ' + raw + ' → ' + dist + ' tokens',
        flowDetRouteLbl: '全程确定性直通（零 AI）',
        funnelDecLbl: '判断型 AI 兜底',
        funnelDecLblTwoLayer: '存疑交回主 AI',
        flowStep2Callout: (pct) => '本地先过滤 <strong>' + pct + '%</strong> 原始网页噪音',
        flowStep3Title: '精简回执交回主 AI',
        flowStep3Desc: '本地校验完成后，仅把精简结果交回主 AI，保护上下文',
        flowFinalPctBadge: (pct) => '仅占原始 ' + pct + '%',
        flowRawCompareLbl: '原始网页总量',
        flowFinalCompareLbl: '主 AI 实际输入',
        flowStep3Callout: (pct, avg) => '总计拦截 <strong>' + pct + '%</strong> · 平均回执 <strong>' + avg + ' tokens</strong>',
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
        tabGuide: 'How It Works',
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
        milestoneTokensTitle: 'Milestone Unlocked: 100K+ Main AI Tokens Saved',
        milestoneTokensDesc: (tokens) => 'Local DOM distillation has saved ' + tokens + ' tokens so far. Generate a crisp PNG achievement card!',
        milestoneDetTitle: 'Milestone Unlocked: 10+ Deterministic (Zero-AI) Steps',
        milestoneDetDesc: (steps) => steps + ' steps completed via deterministic zero-AI execution. Generate a crisp PNG share card!',
        btnMilestoneShare: 'Generate Share Card',
        btnMilestoneDismiss: 'Don’t Show Again',
        btnDoctor: 'Doctor',
        doctorTitle: 'System Health Doctor',
        doctorRunning: 'Checking local service, extension bridge, MCP clients, rules & Decision AI…',
        doctorSummaryHealthy: (ms) => 'All 5 core checks passed (' + ms + 'ms)',
        doctorSummaryIssues: (pass, warn, fail, ms) => pass + ' passed · ' + warn + ' warnings · ' + fail + ' failed (' + ms + 'ms)',
        doctorRerun: 'Re-run',
        doctorClose: 'Close',
        doctorFixMcp: 'Fix MCP',
        doctorFixRules: 'Update Rules',
        doctorFixGuide: 'Open Guide',
        doctorFixSettings: 'Open Settings',
        doctorFixing: 'Fixing…',
        doctorFixedToast: (n) => 'Fixed ' + n + ' client(s), re-checking…',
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
        onbStepDone: 'Done',
        onbStepPending: 'Pending',
        onbStepOptional: '10s Sandbox',
        onbStep1Title: 'Choose Run Mode',
        onbStep1DescReady: 'Ready (API key active or 2-layer zero-key mode enabled).',
        onbStep1DescPending: 'Add 1 free Gemini API key or switch to 2-layer zero-key mode.',
        onbStep1Btn: 'Open Settings',
        onbStep2Title: 'Connect Your AI Client',
        onbStep2DescReady: (n) => n + ' local client(s) already connected — restart your client to use AirBrowse.',
        onbStep2DescPending: 'One-click setup for Claude Code, Codex, Cursor, Windsurf, Cline, Roo Code & VS Code Copilot.',
        onbStep2Btn: 'Connect Client',
        onbStep3Title: 'Try 10-Second Local Demo',
        onbStep3Desc: 'Runs a real 5-step form task on a built-in local sandbox (no internet or API key needed) to light up live charts.',
        onbDemoBtn: '▶ Run 10s Demo Task',
        onbDemoRunning: 'Running 5-step local sandbox demo…',
        onbDemoSuccess: (pct, tok, ms) => 'Demo complete! Blocked ' + pct + '% noise (~' + tok + ' tokens saved · ' + ms + 'ms)',
        onbDemoErrBrowser: 'No local Chrome or Edge detected. Install Chrome/Edge to run the sandbox demo.',
        detailsSummaryTitle: 'Show Detailed Breakdown, Environment & Recent Traces',
        detailsSummaryCount: (calls, traces) => calls + ' calls · ' + traces + ' traces',
        kpiTokens: 'Total Saved Tokens',
        heroLive: 'Live',
        heroCostAnchor: (usd) => 'Est. ~$' + usd + ' saved (@ $3/M Main AI ref)',
        heroCostAnchorSmall: 'Est. < $0.01 saved (@ $3/M Main AI ref)',
        tipKpiTokens: 'Estimated Main AI input tokens saved via (Raw Payload - Returned Payload) / 4. Local decision-model fallback tokens are disclosed transparently and not subtracted.',
        tipKpiTurns: 'Chains multiple clicks and form fills into 1 tool call, cutting back-and-forth Main AI turns and repeated context.',
        tipKpiFastpath: 'Step-level share matched and executed purely by local rules with millisecond latency and zero AI tokens.',
        tipKpiPayload: 'Local DOM Distillation strips page noise locally. Formula: (Raw Payload - Returned to Main AI) / Raw Payload.',
        tipStatusTitle: 'Ambiguity Handoff pauses on ambiguous targets to prevent misclicks and hands control back to your Main AI; Verify Guard catches unmet post-action checks.',
        kpiTurns: 'Main AI Turns Saved',
        kpiTurnsUnit: '',
        kpiTurnsSub: (saved, calls, base) => base + ' → ' + calls + ' turns (saved ' + saved + ' via batching)',
        kpiPayload: 'Local DOM Distillation',
        kpiSavedBytes: (b) => b + ' filtered',
        kpiPayloadSub: (raw, ret) => 'Raw ' + raw + ' → Main AI ' + ret,
        kpiFastpath: 'Deterministic Fast-Path (0-AI)',
        kpiFastpathSteps: (det, total) => det + ' / ' + total + ' steps',
        kpiFastpathSub: (det) => det + ' steps matched locally · 0 Decision AI tokens',
        kpiFastpathSubTwoLayer: '100% local rule match · 0 Decision AI tokens',
        distillAvgPill: (avg, calls) => 'Avg ' + avg + ' tokens · ' + calls + ' calls',
        receiptPill: (avg) => 'Avg Receipt ' + avg + ' tokens',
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
        legendDecisionTok: 'Input Tokens',
        legendDecisionCalls: 'Calls',
        distillChartTitle: 'Decision AI Usage',
        distillChartSub: 'Last 15 days: input tokens (bars) & calls (line)',
        distillNoCalls: 'No decision AI calls in the last 15 days (100% deterministic fast-path)',
        turnsCompareBase: 'Multi-Step Baseline (1 Action / Turn)',
        turnsCompareUnit: 'turns',
        statusTitle: 'Execution & Ambiguity Handoff Outcomes',
        statusCompleted: 'Completed',
        statusEarlyStop: 'Ambiguity Handoff',
        statusVerifyFail: 'Verify Guard',
        statusOther: 'Other',
        statusFooter: (ms, ok) => 'Avg latency ' + ms + 'ms · Completion ' + ok + '%',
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
        providerDeterministic: 'Deterministic (0-AI)',
        dimDomain: 'By Domain',
        thName: 'Name',
        thCalls: 'Calls',
        thSaved: 'Saved',
        thRatio: 'Reduction',
        thTime: 'Avg Time',
        traceTitle: 'Recent Execution Trace (Sanitized)',
        traceSub: 'Last 30 calls with hostname, execution path, and handoff status for quick debugging (zero page content)',
        traceFilterAll: 'All',
        traceFilterIssues: 'Issues / Handoff',
        thTraceTime: 'Time',
        thTraceTool: 'Tool',
        thTraceDomain: 'Domain',
        thTracePath: 'Path',
        thTraceSaved: 'Saved',
        thTraceLatency: 'Latency',
        thTraceStatus: 'Status',
        tracePathDet: '0-AI Fast-Path',
        tracePathMix: (det, ai) => 'Mixed (' + det + ' fast/' + ai + ' AI)',
        tracePathAi: (n) => 'Decision AI (' + n + ')',
        tracePathAiFailed: 'Decision AI (Failed)',
        traceEmptyAll: 'No execution records in this window',
        traceEmptyIssues: 'No issues or handoffs in this window',
        traceStatusOk: 'Completed',
        traceStatusAmbiguous: 'Ambiguity Handoff',
        traceStatusNoMatch: 'No Element Match',
        traceStatusStale: 'Stale Target',
        traceStatusVerify: 'Verify Failed',
        traceStatusBudget: 'Budget Cap',
        traceStatusActionFailed: 'Action Failed',
        traceStatusNoKey: 'No API Key',
        traceStatusProviderErr: 'AI Unavailable',
        traceExpandHint: 'Click to inspect token comparison',
        traceDetailTitle: 'Per-Task Token Savings Comparison',
        traceDetailNative: 'Native Full Snapshot (est.)',
        traceDetailAirbrowse: 'AirBrowse Local DOM Distill',
        traceDetailSaved: (saved, pct) => 'Saved ' + saved + ' tokens (' + pct + '% reduction)',
        traceDetailSavedTurns: (n) => 'Saved Main AI turns: ' + n,
        dirtyBadge: 'Unsaved Changes',
        anchorProvider: 'Provider & Key',
        anchorBrowser: 'Browser & Session',
        anchorUi: 'Interface & Privacy',
        anchorTuning: 'Advanced Tuning',
        settingsNoticeTitle: 'Quick Start Note',
        settingsNoticeDesc: 'Only 1 API key is required to start. All other parameters come with calibrated defaults.',
        settingsNoticeBtn: "Got it, don't show again",
        secProviderTitle: 'Decision Model & API Key',
        provGoogleSub: 'Free 10,000 RPD · 0 output tokens (Recommended)',
        provSystemOneSub: 'Supports TypeSafe JEV & local/self-hosted compatible endpoints (127.0.0.1 keyless)',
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
        testErrRawPrefix: 'Raw error: ',
        testErrMap: {
          missing_key: { title: 'API Key Missing', hint: 'Paste and confirm an API key above before testing the connection.', action: 'Focus Key', target: 'inp-api-key' },
          invalid_key: { title: 'Invalid API Key or Permission Denied', hint: 'Double-check for typos or extra spaces, or regenerate the key in your provider console.', action: 'Check Key', target: 'inp-api-key' },
          quota_exceeded: { title: 'Rate Limit or Quota Reached (429)', hint: 'Free-tier quota is temporarily saturated; wait a moment, lower "Max Distill Tokens" below, or switch to a paid tier / System One.' },
          network_or_proxy: { title: 'Network or Region Unreachable', hint: 'Could not reach the provider endpoint (timeout or regional restriction). Check your system network/VPN connectivity, or switch to System One / a local endpoint and retry.' },
          model_or_endpoint: { title: 'Model or Endpoint Not Found (404)', hint: 'Verify the model name and Base URL above, or reset them to defaults and retry.', action: 'Check Model', target: 'inp-model' },
          unknown: { title: 'Connection Test Failed', hint: 'Inspect the raw error details below, or verify your network and API key settings.' },
        },
        secBrowserTitle: 'Browser & Session',
        secBrowserDesc: 'Auto-detects local Chrome/Edge with persistent login profiles by default.',
        lblChannel: 'Browser Channel',
        consoleNoticeTitle: 'Console is optional — feel free to close it anytime',
        consoleNoticeDesc: 'AirBrowse MCP runs independently in the background. Closing this window will not affect browser automation or stop local token-savings tracking—reopen it from your desktop shortcut whenever you want to view stats or change settings.',
        consoleNoticeBtn: "Got it, don't show again",
        updateBannerTitle: 'AirBrowse v{latest} is available',
        updateBannerDesc: 'You are on v{current}. Click Update to upgrade both the local Console and MCP server (restart the Console and your AI clients afterward to apply).',
        updateBannerUpgradingDesc: 'Installing AirBrowse v{latest} in the background ({pct}%) — usually takes 10–30s…',
        updateBtnNow: 'Update Now',
        whatsNewTitle: 'AirBrowse Has Been Updated',
        whatsNewSub: 'Here is what is new in this release:',
        whatsNewBtnClose: 'Got it',
        whatsNewBtnOpen: "What's New",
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
        onbModeHint: 'Choose how AI drives your browser (switch anytime in Parameters)',
        bmodeManagedTitle: 'Dedicated Isolated Browser (Default)',
        bmodeManagedSub: 'AirBrowse launches an isolated Chrome / Edge profile separate from your daily tabs',
        bmodeExtTitle: 'Attach to Daily Browser (Companion Extension)',
        bmodeExtSub: 'Reuse your existing logged-in browser tabs via 100% local bridge — zero cloud',
        extStatusTitle: 'Companion Extension Status',
        extStatusConnected: (ver) => 'Extension Connected' + (ver ? ' · v' + ver : ''),
        extStatusWaiting: 'Local Bridge Ready · Waiting for Extension',
        extStatusOffline: 'Local Bridge Offline',
        extManagedTabs: (n) => n + ' managed tab(s)',
        btnRefreshExt: 'Refresh Status',
        lblBridgePort: 'Local Bridge Port (127.0.0.1 loopback only)',
        hintBridgePort: (port, mask) => '127.0.0.1:' + port + (mask ? ' · Token ' + mask : ''),
        extInstallTitle: 'How to Install the Companion Extension',
        extInstallDesc: '100% local direct bridge with zero cloud — install in one click from the Chrome Web Store or Microsoft Edge Add-ons, or use the local folder fallback below:',
        btnInstallExtStore: 'Install from Chrome Web Store ↗',
        btnInstallExtEdge: 'Install from Edge Add-ons ↗',
        btnOpenExtFolder: 'Fallback: Open Local Extension Folder',
        extFolderOpened: 'Opened extension folder — choose Load unpacked in chrome://extensions or edge://extensions',
        extInstallSteps: [
          'Recommended: Click Install from Chrome Web Store or Install from Edge Add-ons below and add the extension',
          'Fallback (if stores are unreachable): Open chrome://extensions or edge://extensions, enable Developer mode, click Fallback: Open Local Extension Folder, and load via Load unpacked',
          'Pin AirBrowse Companion from the toolbar puzzle icon — a green status dot means it is paired',
        ],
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
        providerKeyLinksHtml: '<div>Get API Key: <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio (Free, no card required)</a> · 10,000 RPD / 50,000 TPM / 0 output tokens</div><div>Alternative / Local: <a href="https://console.typesafe.ai" target="_blank" rel="noopener noreferrer">TypeSafe Console (System One / JEV)</a> · ~$0.042/M input tokens, or local/self-hosted compatible endpoints (127.0.0.1 / localhost keyless)</div>',
        mcpOneclickTitle: 'One-Click Local Agent Setup',
        mcpOneclickDesc: 'Automatically registers AirBrowse in your local AI client (saves a .airbrowse.bak backup first) and optionally appends global guidance rules',
        lblIncludeRules: 'Also append global guidance rules (CLAUDE.md / AGENTS.md / Windsurf)',
        subIncludeRules: 'Safely upserts a versioned marker block without overwriting existing rules for Claude Code, Codex, and Windsurf',
        agentStatusInstalled: 'MCP Active',
        agentStatusNotInstalled: 'Not Configured',
        agentStatusDetected: 'Detected',
        agentStatusRulesOn: 'Rules Current',
        agentStatusRulesOutdated: 'Rules Update Available',
        agentStatusRulesMissing: 'No Rules',
        agentBtnInstall: 'One-Click Install',
        agentBtnUpdate: 'Update Config',
        agentBtnUpToDate: 'Up to Date',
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
        mcpToolsDesc: 'Your Main AI only needs these 5 tools for navigation, reading, single-step, chained automation, and session management',
        mcpCliTitle: 'Common Local CLI Commands',
        copyMcp: 'Copy Snippet',
        mcpFirstPromptTitle: 'First Test Prompt (Tailored to Your Client)',
        mcpFirstPromptDesc: 'After connecting, paste this prompt into your Main AI to verify AirBrowse right away.',
        mcpFirstPromptDetected: (names) => 'Detected: ' + names,
        mcpFirstPromptModeCoding: 'Dev & Debug (IDE / CLI)',
        mcpFirstPromptModeChat: 'Web Reading (Chat Client)',
        mcpFirstPromptCoding: 'Use AirBrowse to open my local dev page (e.g. http://localhost:3000), inspect Console errors and failed Network requests, and summarize the root cause and fix.',
        mcpFirstPromptChat: 'Use AirBrowse to open https://news.ycombinator.com, extract the top 5 front-page stories with links, and give me a concise summary.',
        copyFirstPrompt: 'Copy Test Prompt',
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
        funnelTitle: 'End-to-End Execution & Savings Flow',
        funnelSub: 'Following a real task left to right: Main AI batch dispatch → local distill & routing → compact receipt',
        funnelBadgeNoise: (pct) => pct + '% noise blocked',
        funnelBadgeTurns: (pct) => 'Multi-step -' + pct + '% turns',
        funnelLeftTitle: '3-Layer Tokens Compression',
        funnelRightTitle: 'Multi-Step Turns & Routing',
        funnelRawLbl: 'Raw Page Payload',
        funnelFinalLbl: 'Main AI Input',
        funnelFinalLblTwoLayer: 'Main AI Input (Zero-Key)',
        funnelCallsLbl: 'AirBrowse Batched Calls',
        flowStep1Title: 'Main AI Batch Dispatch',
        flowStep1Desc: 'Packs multi-step actions into one call instead of asking turn-by-turn',
        flowBaseTurnsLbl: 'Turn-by-Turn Baseline',
        flowBatchedTurnsLbl: 'Batched Calls',
        flowStep1Callout: (saved, pct) => 'Saved <strong>' + saved + ' turns</strong> · <strong>-' + pct + '%</strong>',
        flowStep2Title: 'Local Distill & Routing',
        flowStep2Desc: 'Strips DOM noise locally, then routes via local rules or Decision AI',
        funnelDistillLbl: 'Local DOM Distill',
        funnelDistillLblTwoLayer: 'Local DOM Distill (Zero-Key)',
        flowDistillFlow: (raw, dist) => 'Raw ' + raw + ' → ' + dist + ' tokens',
        flowDetRouteLbl: '0-AI Local Fast-Path',
        funnelDecLbl: 'Decision AI Fallback',
        funnelDecLblTwoLayer: 'Ambiguity Handoff to Main AI',
        flowStep2Callout: (pct) => '<strong>' + pct + '%</strong> raw page noise stripped locally',
        flowStep3Title: 'Compact Receipt to Main AI',
        flowStep3Desc: 'After local verification, only a compact receipt returns to Main AI',
        flowFinalPctBadge: (pct) => pct + '% of raw',
        flowRawCompareLbl: 'Raw Page Total',
        flowFinalCompareLbl: 'Main AI Input',
        flowStep3Callout: (pct, avg) => '<strong>' + pct + '%</strong> total blocked · Avg <strong>' + avg + ' tokens</strong>',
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
    function fmtGroupedInt(n) {
      const val = Math.round(Number(n) || 0);
      const sign = val < 0 ? '-' : '';
      const s = String(Math.abs(val));
      const step = lang === 'zh-CN' ? 4 : 3;
      let out = '';
      for (let i = s.length; i > 0; i -= step) {
        const chunk = s.slice(Math.max(0, i - step), i);
        out = out ? (chunk + ',' + out) : chunk;
      }
      return sign + out;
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
      const tabGuideEl = document.getElementById('tab-guide');
      if (tabGuideEl) tabGuideEl.textContent = L.tabGuide;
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
      const btnDoctor = document.getElementById('btn-run-doctor');
      if (btnDoctor) btnDoctor.textContent = L.btnDoctor;
      const docTitle = document.getElementById('doctor-modal-title');
      if (docTitle) docTitle.textContent = L.doctorTitle;
      const docRerun = document.getElementById('btn-doctor-rerun');
      if (docRerun) docRerun.textContent = L.doctorRerun;
      const docClose = document.getElementById('btn-close-doctor');
      if (docClose) docClose.textContent = L.doctorClose;
      document.getElementById('lbl-desktop-shortcut-title').textContent = L.desktopShortcutTitle;
      document.getElementById('sub-desktop-shortcut').textContent = L.desktopShortcutSub;
      document.getElementById('btn-install-desktop').textContent = L.btnInstallDesktop;
      document.getElementById('lbl-console-notice-title').textContent = L.consoleNoticeTitle;
      document.getElementById('lbl-console-notice-desc').textContent = L.consoleNoticeDesc;
      document.getElementById('btn-dismiss-console-notice').textContent = L.consoleNoticeBtn;
      if (typeof renderUpdateUi === 'function') renderUpdateUi();
      if (typeof renderWhatsNewUi === 'function') renderWhatsNewUi();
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
      document.getElementById('lbl-kpi-tokens').textContent = L.kpiTokens.replace(/ Tokens$/i, '');
      document.getElementById('lbl-kpi-payload').textContent = L.kpiPayload;
      document.getElementById('lbl-kpi-turns').textContent = L.kpiTurns;
      document.getElementById('lbl-kpi-fastpath').textContent = L.kpiFastpath;
      const tipBindings = [
        ['tip-kpi-tokens', L.tipKpiTokens],
        ['tip-kpi-payload', L.tipKpiPayload],
        ['tip-kpi-turns', L.tipKpiTurns],
        ['tip-kpi-fastpath', L.tipKpiFastpath],
        ['tip-status-title', L.tipStatusTitle],
      ];
      tipBindings.forEach(([id, txt]) => {
        const tipEl = document.getElementById(id);
        if (tipEl) tipEl.setAttribute('data-tip', txt);
      });
      document.querySelector('[data-mode="bytes"]').textContent = L.trendModeBytes;
      document.querySelector('[data-mode="rate"]').textContent = L.trendModeRate;
      document.querySelectorAll('[data-days="15"]').forEach((b) => { b.textContent = L.days15; });
      document.querySelectorAll('[data-days="30"]').forEach((b) => { b.textContent = L.days30; });
      document.getElementById('lbl-status-title').textContent = L.statusTitle;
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
      document.getElementById('lbl-trace-title').textContent = L.traceTitle;
      document.getElementById('lbl-trace-sub').textContent = L.traceSub;
      document.querySelector('[data-trace-filter="all"]').textContent = L.traceFilterAll;
      document.querySelector('[data-trace-filter="issues"]').textContent = L.traceFilterIssues;
      document.getElementById('th-trace-time').textContent = L.thTraceTime;
      document.getElementById('th-trace-tool').textContent = L.thTraceTool;
      document.getElementById('th-trace-domain').textContent = L.thTraceDomain;
      document.getElementById('th-trace-path').textContent = L.thTracePath;
      document.getElementById('th-trace-saved').textContent = L.thTraceSaved;
      document.getElementById('th-trace-latency').textContent = L.thTraceLatency;
      document.getElementById('th-trace-status').textContent = L.thTraceStatus;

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
      document.getElementById('onb-mode-hint').textContent = L.onbModeHint;
      document.getElementById('onb-bmode-managed-title').textContent = L.bmodeManagedTitle;
      document.getElementById('onb-bmode-managed-sub').textContent = L.bmodeManagedSub;
      document.getElementById('onb-bmode-extension-title').textContent = L.bmodeExtTitle;
      document.getElementById('onb-bmode-extension-sub').textContent = L.bmodeExtSub;
      document.getElementById('bmode-managed-title').textContent = L.bmodeManagedTitle;
      document.getElementById('bmode-managed-sub').textContent = L.bmodeManagedSub;
      document.getElementById('bmode-extension-title').textContent = L.bmodeExtTitle;
      document.getElementById('bmode-extension-sub').textContent = L.bmodeExtSub;
      document.getElementById('lbl-ext-status-title').textContent = L.extStatusTitle;
      document.getElementById('btn-refresh-ext-status').textContent = L.btnRefreshExt;
      document.getElementById('lbl-bridge-port').textContent = L.lblBridgePort;
      document.getElementById('lbl-ext-install-title').textContent = L.extInstallTitle;
      document.getElementById('txt-ext-install-desc').textContent = L.extInstallDesc;
      const storeBtn = document.getElementById('btn-install-ext-store');
      if (storeBtn) storeBtn.textContent = L.btnInstallExtStore;
      const edgeStoreBtn = document.getElementById('btn-install-ext-edge');
      if (edgeStoreBtn) edgeStoreBtn.textContent = L.btnInstallExtEdge;
      document.getElementById('btn-open-ext-folder').textContent = L.btnOpenExtFolder;
      const stepsEl = document.getElementById('ext-install-steps');
      if (stepsEl && Array.isArray(L.extInstallSteps)) {
        stepsEl.innerHTML = L.extInstallSteps.map((s) => '<li>' + esc(s) + '</li>').join('');
      }
      if (typeof renderExtensionStatus === 'function') renderExtensionStatus();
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
      const fpTitle = document.getElementById('mcp-first-prompt-title');
      if (fpTitle) fpTitle.textContent = L.mcpFirstPromptTitle;
      const fpDesc = document.getElementById('mcp-first-prompt-desc');
      if (fpDesc) fpDesc.textContent = L.mcpFirstPromptDesc;
      const fpCoding = document.getElementById('mcp-first-mode-coding');
      if (fpCoding) fpCoding.textContent = L.mcpFirstPromptModeCoding;
      const fpChat = document.getElementById('mcp-first-mode-chat');
      if (fpChat) fpChat.textContent = L.mcpFirstPromptModeChat;
      const fpCopy = document.getElementById('btn-copy-first-prompt');
      if (fpCopy && !fpCopy.classList.contains('btn-copied')) fpCopy.textContent = L.copyFirstPrompt;
      if (typeof renderFirstTestPrompt === 'function') renderFirstTestPrompt();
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
      const toolHints=['打开网址或复用标签页，返回精简的页面信息。','执行单个操作并校验结果。','将多步浏览器操作合并为主 AI 的一轮调用。','按需读取文本、结构化数据或诊断信息，也可截取指定区域。','查看、切换、检查或关闭浏览器标签页。'];
      document.querySelectorAll('.mcp-tool-item .form-hint').forEach((el,i)=>{
        if(!el.dataset.en)el.dataset.en=el.textContent;
        el.textContent=lang==='zh-CN'&&toolHints[i]?toolHints[i]:el.dataset.en;
      });
      document.getElementById('mcp-tools-desc').textContent = L.mcpToolsDesc;
      document.getElementById('mcp-cli-title').textContent = L.mcpCliTitle;
      document.getElementById('btn-copy-mcp').textContent = L.copyMcp;
      document.getElementById('btn-discard').textContent = L.discard;
      document.getElementById('btn-save-config').textContent = L.saveConfig;
    }

    function getChartPalette() {
      return {
        grid:'var(--line)',tick:'var(--text-3)',tickActive:'var(--ink)',ringTrack:'var(--track)',
        ringStroke:'var(--emerald)',ringText:'var(--ink)',ringSub:'var(--muted)',emptyBar:'var(--track)',
        callBar:'var(--indigo)',lineGreen:'var(--emerald)',dotFill:'var(--paper)',guard:'var(--accent)'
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

`;
}
