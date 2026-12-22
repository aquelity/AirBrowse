import { getOrCreateBridgeToken, probeExtensionBridge } from '../browser/extension-bridge.js';
import { detectLocalBrowser } from '../browser/manager.js';
import { loadConfig, type ResolvedConfig } from '../config/index.js';
import { createDecisionProvider, NONE_OPTION_ID } from '../decision/index.js';
import { inspectLocalAgents, type SupportedAgentId } from './agent-setup.js';

export type DoctorCheckStatus = 'pass' | 'warn' | 'fail';

export type DoctorFixAction =
  | 'open_extension_guide'
  | 'sync_mcp'
  | 'update_rules'
  | 'open_settings';

export interface DoctorCheckItem {
  id: 'engine_service' | 'extension_bridge' | 'mcp_clients' | 'agent_rules' | 'decision_ai';
  status: DoctorCheckStatus;
  titleZh: string;
  titleEn: string;
  detailZh: string;
  detailEn: string;
  fixAction?: DoctorFixAction;
  targetAgentIds?: SupportedAgentId[];
}

export interface DoctorReport {
  ok: boolean;
  overall: 'healthy' | 'warning' | 'error';
  checkedAt: string;
  durationMs: number;
  summary: {
    pass: number;
    warn: number;
    fail: number;
  };
  checks: DoctorCheckItem[];
}

async function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((resolve) => {
        timer = setTimeout(() => resolve(fallback), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function runSystemDoctor(options?: {
  config?: ResolvedConfig;
  consolePort?: number;
  skipDecisionNetworkPing?: boolean;
}): Promise<DoctorReport> {
  const start = Date.now();
  const config = options?.config ?? loadConfig();
  const bridgePort = config.browser.extensionBridgePort;

  const [engineCheck, bridgeCheck, agentsSnapshot, decisionCheck] = await Promise.all([
    // 1. Local engine service & browser availability
    (async (): Promise<DoctorCheckItem> => {
      const detected = detectLocalBrowser(config.browser.channel);
      const consolePortLabel = options?.consolePort ? `:${options.consolePort}` : '';
      if (!detected.available) {
        return {
          id: 'engine_service',
          status: 'warn',
          titleZh: '本地引擎服务与端口健康度',
          titleEn: 'Local Engine Service & Port Health',
          detailZh: `控制台服务正常${consolePortLabel}（桥接端口 ${bridgePort}），但未检测到本地 Chrome / Edge 浏览器。`,
          detailEn: `Console service healthy${consolePortLabel} (bridge port ${bridgePort}), but local Chrome / Edge was not detected.`,
          fixAction: 'open_settings',
        };
      }
      const browserName = detected.channel === 'msedge' ? 'Microsoft Edge' : 'Google Chrome';
      return {
        id: 'engine_service',
        status: 'pass',
        titleZh: '本地引擎服务与端口健康度',
        titleEn: 'Local Engine Service & Port Health',
        detailZh: `本地服务与端口正常${consolePortLabel}（桥接端口 ${bridgePort}，已就绪：${browserName}）。`,
        detailEn: `Local service & port healthy${consolePortLabel} (bridge port ${bridgePort}, ready: ${browserName}).`,
      };
    })(),

    // 2. Chrome Companion Extension bridge & token consistency
    (async (): Promise<DoctorCheckItem> => {
      const token = getOrCreateBridgeToken(config.homeDir);
      const probe = await withTimeout(
        probeExtensionBridge(bridgePort, token, 1200),
        1500,
        null
      );
      if (!probe || !probe.running) {
        return {
          id: 'extension_bridge',
          status: 'warn',
          titleZh: 'Chrome 伴侣扩展桥接与令牌状态',
          titleEn: 'Companion Extension Bridge & Token',
          detailZh: `本地桥接端口 ${bridgePort} 当前未响应，启动 MCP 或重新连接伴侣扩展后即可接管日常浏览器。`,
          detailEn: `Local bridge port ${bridgePort} is not responding yet. Start MCP or reconnect the Companion Extension to attach your browser.`,
          fixAction: 'open_extension_guide',
        };
      }
      if (!probe.connected) {
        return {
          id: 'extension_bridge',
          status: 'warn',
          titleZh: 'Chrome 伴侣扩展桥接与令牌状态',
          titleEn: 'Companion Extension Bridge & Token',
          detailZh: `本地桥接服务已就绪（端口 ${bridgePort}，令牌已同步），但尚未检测到 Chrome 伴侣扩展上线。`,
          detailEn: `Local bridge is online (port ${bridgePort}, token ready), but the Chrome Companion Extension is not connected yet.`,
          fixAction: 'open_extension_guide',
        };
      }
      const tabCount = Array.isArray(probe.managedTabs) ? probe.managedTabs.length : 0;
      return {
        id: 'extension_bridge',
        status: 'pass',
        titleZh: 'Chrome 伴侣扩展桥接与令牌状态',
        titleEn: 'Companion Extension Bridge & Token',
        detailZh: `伴侣扩展已连接（端口 ${bridgePort}，令牌一致 ${token.slice(0, 6)}…，当前托管 ${tabCount} 个标签页）。`,
        detailEn: `Companion Extension connected (port ${bridgePort}, token synced ${token.slice(0, 6)}…, ${tabCount} managed tabs).`,
      };
    })(),

    // 3 & 4. Installed AI clients MCP & rules version
    Promise.resolve().then(() => inspectLocalAgents()),

    // 5. Decision AI connectivity (if enabled)
    (async (): Promise<DoctorCheckItem> => {
      if (config.decisionEnabled === false) {
        return {
          id: 'decision_ai',
          status: 'pass',
          titleZh: '判断型 AI 连通性',
          titleEn: 'Decision AI Connectivity',
          detailZh: '当前为「两层免密钥模式」（纯确定性直通 + 存疑交回），无需配置判断型 AI 密钥。',
          detailEn: 'Running in Two-Layer Zero-Key Mode (deterministic fast-path + handback); no Decision AI key required.',
        };
      }
      const hasKey =
        config.provider === 'google'
          ? Boolean(config.keys.geminiApiKey)
          : Boolean(config.keys.jevApiKey);
      if (!hasKey) {
        return {
          id: 'decision_ai',
          status: 'fail',
          titleZh: '判断型 AI 连通性',
          titleEn: 'Decision AI Connectivity',
          detailZh: `已开启判断型 AI（${config.provider} / ${config.model}），但尚未配置 API 密钥。`,
          detailEn: `Decision AI is enabled (${config.provider} / ${config.model}), but no API key is configured.`,
          fixAction: 'open_settings',
        };
      }
      if (options?.skipDecisionNetworkPing) {
        return {
          id: 'decision_ai',
          status: 'pass',
          titleZh: '判断型 AI 连通性',
          titleEn: 'Decision AI Connectivity',
          detailZh: `判断型 AI 密钥已就绪（${config.provider} / ${config.model}）。`,
          detailEn: `Decision AI key configured (${config.provider} / ${config.model}).`,
        };
      }
      const provider = createDecisionProvider(config);
      const ping = await withTimeout(
        provider
          .choose({
            stateText: '[e1] button "Save"',
            question: 'Select the Save button.',
            options: [
              { id: 'e1', description: 'button "Save"' },
              { id: NONE_OPTION_ID, description: 'None' },
            ],
            timeoutMs: 2400,
          })
          .then((res) => ({
            ok: typeof res.latencyMs === 'number',
            error: '',
          }))
          .catch((err: unknown) => ({
            ok: false,
            error: err instanceof Error ? err.message : String(err),
          })),
        2600,
        { ok: false, error: 'Connection timed out (>2.6s)' }
      );
      if (!ping.ok) {
        return {
          id: 'decision_ai',
          status: 'fail',
          titleZh: '判断型 AI 连通性',
          titleEn: 'Decision AI Connectivity',
          detailZh: `判断型 AI 探测失败（${config.provider} / ${config.model}）：${ping.error || '请检查网络或密钥'}`,
          detailEn: `Decision AI probe failed (${config.provider} / ${config.model}): ${ping.error || 'Check network or API key'}`,
          fixAction: 'open_settings',
        };
      }
      return {
        id: 'decision_ai',
        status: 'pass',
        titleZh: '判断型 AI 连通性',
        titleEn: 'Decision AI Connectivity',
        detailZh: `判断型 AI 连通正常（${config.provider} / ${config.model}）。`,
        detailEn: `Decision AI reachable (${config.provider} / ${config.model}).`,
      };
    })(),
  ]);

  const installedAgents = agentsSnapshot.filter((a) => a.detected);
  const configuredAgents = installedAgents.filter((a) => a.mcpInstalled);
  const missingMcpAgents = installedAgents.filter((a) => !a.mcpInstalled);

  let mcpCheck: DoctorCheckItem;
  if (installedAgents.length === 0) {
    mcpCheck = {
      id: 'mcp_clients',
      status: 'warn',
      titleZh: '本机 AI 客户端 MCP 配置',
      titleEn: 'Local AI Client MCP Setup',
      detailZh: '未检测到常见 AI 客户端，可在接入指南中复制标准 MCP 配置手动接入。',
      detailEn: 'No supported local AI clients detected; copy the standard MCP snippet from the Guide tab.',
      fixAction: 'open_extension_guide',
    };
  } else if (missingMcpAgents.length > 0) {
    mcpCheck = {
      id: 'mcp_clients',
      status: configuredAgents.length === 0 ? 'fail' : 'warn',
      titleZh: '本机 AI 客户端 MCP 配置',
      titleEn: 'Local AI Client MCP Setup',
      detailZh: `已检测 ${installedAgents.length} 个客户端，其中 ${missingMcpAgents.length} 个尚未写入 AirBrowse MCP（${missingMcpAgents.map((a) => a.name).join('、')}）。`,
      detailEn: `Detected ${installedAgents.length} clients; ${missingMcpAgents.length} missing AirBrowse MCP (${missingMcpAgents.map((a) => a.name).join(', ')}).`,
      fixAction: 'sync_mcp',
      targetAgentIds: missingMcpAgents.map((a) => a.id),
    };
  } else {
    mcpCheck = {
      id: 'mcp_clients',
      status: 'pass',
      titleZh: '本机 AI 客户端 MCP 配置',
      titleEn: 'Local AI Client MCP Setup',
      detailZh: `全部 ${configuredAgents.length} 个已装 AI 客户端均已正确写入 AirBrowse MCP。`,
      detailEn: `All ${configuredAgents.length} installed AI clients have AirBrowse MCP configured.`,
    };
  }

  const ruleCapableConfigured = configuredAgents.filter((a) => a.rulesStatus !== 'unsupported');
  const staleRuleAgents = ruleCapableConfigured.filter(
    (a) => a.rulesStatus === 'outdated' || a.rulesStatus === 'missing'
  );
  let rulesCheck: DoctorCheckItem;
  if (ruleCapableConfigured.length === 0) {
    rulesCheck = {
      id: 'agent_rules',
      status: 'pass',
      titleZh: 'AI 引导规则版本',
      titleEn: 'AI Guidance Rules Version',
      detailZh: '当前无待更新的 AI 引导规则文件。',
      detailEn: 'No AI guidance rule files pending update.',
    };
  } else if (staleRuleAgents.length > 0) {
    rulesCheck = {
      id: 'agent_rules',
      status: 'warn',
      titleZh: 'AI 引导规则版本',
      titleEn: 'AI Guidance Rules Version',
      detailZh: `${staleRuleAgents.length} 个客户端的 AI 引导规则缺失或版本过期（${staleRuleAgents.map((a) => a.name).join('、')}），建议一键更新以最大化省 tokens 效果。`,
      detailEn: `${staleRuleAgents.length} client(s) have missing or outdated AI guidance rules (${staleRuleAgents.map((a) => a.name).join(', ')}).`,
      fixAction: 'update_rules',
      targetAgentIds: staleRuleAgents.map((a) => a.id),
    };
  } else {
    rulesCheck = {
      id: 'agent_rules',
      status: 'pass',
      titleZh: 'AI 引导规则版本',
      titleEn: 'AI Guidance Rules Version',
      detailZh: `全部 ${ruleCapableConfigured.length} 个已接入客户端的 AI 引导规则均为最新版本。`,
      detailEn: `AI guidance rules are up-to-date across all ${ruleCapableConfigured.length} configured clients.`,
    };
  }

  const checks: DoctorCheckItem[] = [
    engineCheck,
    bridgeCheck,
    mcpCheck,
    rulesCheck,
    decisionCheck,
  ];
  const pass = checks.filter((c) => c.status === 'pass').length;
  const warn = checks.filter((c) => c.status === 'warn').length;
  const fail = checks.filter((c) => c.status === 'fail').length;
  const overall = fail > 0 ? 'error' : warn > 0 ? 'warning' : 'healthy';

  return {
    ok: fail === 0,
    overall,
    checkedAt: new Date().toISOString(),
    durationMs: Date.now() - start,
    summary: { pass, warn, fail },
    checks,
  };
}
