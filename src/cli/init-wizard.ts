import readline from 'node:readline/promises';
import { stdin as defaultInput, stdout as defaultOutput } from 'node:process';
import { detectLocalBrowser } from '../browser/manager.js';
import {
  getActiveProviderKey,
  loadConfig,
  maskSecret,
  patchConfigFile,
  type ConfigPatch,
  type LangSetting,
  type ProviderName,
  type ResolvedLang,
} from '../config/index.js';
import { resolveLang } from '../i18n/index.js';
import {
  inspectLocalAgents,
  installAgentIntegration,
  type SupportedAgentId,
} from '../ui/agent-setup.js';

export interface WizardIO {
  ask: (prompt: string) => Promise<string>;
  print: (line?: string) => void;
}

export interface InitWizardOptions {
  langFlag?: LangSetting;
  io?: WizardIO;
  env?: NodeJS.ProcessEnv;
}

export interface InitWizardResult {
  lang: ResolvedLang;
  decisionEnabled: boolean;
  provider: ProviderName;
  installedAgents: SupportedAgentId[];
  configPath: string;
}

function parseYesNo(raw: string, defaultValue: boolean): boolean {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return defaultValue;
  if (trimmed === 'y' || trimmed === 'yes' || trimmed === '1' || trimmed === '是') return true;
  if (trimmed === 'n' || trimmed === 'no' || trimmed === '0' || trimmed === '否') return false;
  return defaultValue;
}

function parseAgentSelection(raw: string, ids: SupportedAgentId[]): SupportedAgentId[] {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed === '0' || trimmed === 's' || trimmed === 'skip' || trimmed === 'n') {
    return [];
  }
  if (trimmed === 'a' || trimmed === 'all' || trimmed === '*') {
    return [...ids];
  }
  const picked: SupportedAgentId[] = [];
  for (const part of trimmed.split(/[,\s]+/)) {
    const idx = Number(part) - 1;
    if (Number.isInteger(idx) && idx >= 0 && idx < ids.length) {
      const id = ids[idx];
      if (!picked.includes(id)) {
        picked.push(id);
      }
    }
  }
  return picked;
}

export async function runInitWizard(options: InitWizardOptions = {}): Promise<InitWizardResult> {
  const env = options.env ?? process.env;
  let rl: readline.Interface | undefined;
  const io: WizardIO =
    options.io ??
    (() => {
      rl = readline.createInterface({ input: defaultInput, output: defaultOutput });
      return {
        ask: (q: string) => rl!.question(q),
        print: (line = '') => console.log(line),
      };
    })();

  try {
    const existing = loadConfig({ env });
    const defaultLang = resolveLang(options.langFlag ?? existing.ui.lang);

    io.print('AirBrowse Setup Wizard / AirBrowse 初始化向导');
    io.print('='.repeat(56));

    // Step 1: Language selection
    let lang: ResolvedLang = defaultLang;
    if (!options.langFlag) {
      io.print('1) 中文 (zh-CN)');
      io.print('2) English (en)');
      const defaultChoice = defaultLang === 'zh-CN' ? '1' : '2';
      const langAns = await io.ask(`Select language / 选择语言 [${defaultChoice}]: `);
      const normalized = langAns.trim().toLowerCase();
      if (normalized === '1' || normalized === 'zh' || normalized === 'zh-cn') {
        lang = 'zh-CN';
      } else if (normalized === '2' || normalized === 'en') {
        lang = 'en';
      } else {
        lang = defaultLang;
      }
    }

    const isZh = lang === 'zh-CN';
    io.print('');

    // Step 2: Enable Layer-3 Decision AI?
    io.print(
      isZh
        ? '[步骤 2/4] 第三层判断型 AI（推荐开启）'
        : '[Step 2/4] Layer-3 Decision AI (Recommended)'
    );
    io.print(
      isZh
        ? '  开启：三层完整模式（本地噪音过滤 + 多步轮次压缩 + 判断型 AI 精准定位）'
        : '  Enabled : Full 3-layer mode (DOM noise filter + multi-step batching + Decision AI targeting)'
    );
    io.print(
      isZh
        ? '  关闭：双层免密钥模式（无需 API Key，确定性直通 + 精简候选交回你的主 Agent）'
        : '  Disabled: 2-layer Zero-Key mode (no API key needed; deterministic fast-path + compact candidates to your agent)'
    );
    const defaultDecision = existing.decisionEnabled !== false;
    const decisionAns = await io.ask(
      isZh
        ? `是否启用第三层判断型 AI？[${defaultDecision ? 'Y/n' : 'y/N'}]: `
        : `Enable Layer-3 Decision AI? [${defaultDecision ? 'Y/n' : 'y/N'}]: `
    );
    const decisionEnabled = parseYesNo(decisionAns, defaultDecision);

    let provider: ProviderName = existing.provider;
    const patch: ConfigPatch = {
      decisionEnabled,
      ui: { lang },
    };

    // Step 3: Provider & API Key (only when Decision AI is enabled)
    if (decisionEnabled) {
      io.print('');
      io.print(
        isZh
          ? '[步骤 3/4] 选择判断模型提供方与 API 密钥'
          : '[Step 3/4] Decision Provider & API Key'
      );
      io.print(
        isZh
          ? '  1) Google Gemini Decision 1（免费层每天 10,000 次 · 无需绑卡 · 推荐）'
          : '  1) Google Gemini Decision 1 (Free 10,000 RPD · No card required · Recommended)'
      );
      io.print(
        isZh
          ? '  2) TypeSafe JEV / System One（支持 OpenRouter 与本地 LM Studio）'
          : '  2) TypeSafe JEV / System One (Supports OpenRouter & local LM Studio)'
      );
      const defaultProvChoice = existing.provider === 'system-one' ? '2' : '1';
      const provAns = await io.ask(
        isZh
          ? `选择提供方 [${defaultProvChoice}]: `
          : `Choose provider [${defaultProvChoice}]: `
      );
      const provTrim = provAns.trim().toLowerCase();
      if (provTrim === '2' || provTrim === 'system-one') {
        provider = 'system-one';
      } else if (provTrim === '1' || provTrim === 'google') {
        provider = 'google';
      }
      patch.provider = provider;

      const existingKey =
        provider === 'google' ? existing.keys.geminiApiKey : existing.keys.jevApiKey;
      const keyLink =
        provider === 'google'
          ? 'https://aistudio.google.com/app/apikey'
          : 'https://console.typesafe.ai';
      io.print(
        isZh
          ? `  获取密钥：${keyLink}`
          : `  Get API key: ${keyLink}`
      );
      const keyPrompt = existingKey
        ? isZh
          ? `粘贴 API Key（当前已保存 ${maskSecret(existingKey)}，直接回车保持不变）: `
          : `Paste API Key (saved ${maskSecret(existingKey)}, press Enter to keep): `
        : isZh
          ? '粘贴 API Key（直接回车可稍后在控制台或配置文件中补填）: '
          : 'Paste API Key (press Enter to skip for now): ';
      const rawKey = (await io.ask(keyPrompt)).trim();
      if (rawKey) {
        patch.keys = provider === 'google' ? { geminiApiKey: rawKey } : { jevApiKey: rawKey };
      } else if (!existingKey) {
        io.print(
          isZh
            ? '  [提示] 暂未填写密钥，可随时运行 airbrowse start 在控制台补填，或关闭判断型 AI 切换免密钥模式。'
            : '  [Note] Skipped API key for now. You can add it anytime in "airbrowse start" or disable Decision AI.'
        );
      }
    } else {
      io.print(
        isZh
          ? '  ✓ 已选择双层免密钥模式，跳过 API Key 配置。'
          : '  ✓ 2-layer Zero-Key mode selected — skipping API key setup.'
      );
    }

    patchConfigFile(patch, { env });
    const updated = loadConfig({ env });

    // Step 4: One-click local agent integration
    io.print('');
    io.print(
      isZh
        ? '[步骤 4/4] 一键接入本地 AI 客户端（自动写入 MCP 配置与全局引导规则）'
        : '[Step 4/4] One-Click Local AI Agent Setup (MCP config + global guidance rules)'
    );
    const agents = inspectLocalAgents();
    agents.forEach((a, idx) => {
      const status = a.mcpInstalled
        ? isZh
          ? '已接入'
          : 'Installed'
        : isZh
          ? '未接入'
          : 'Not installed';
      io.print(`  ${idx + 1}) ${a.name} [${status}]  (${a.configPath})`);
    });
    const agentAns = await io.ask(
      isZh
        ? '输入编号一键安装（如 1 或 1,2；输入 a 全部安装；直接回车跳过）: '
        : 'Enter numbers to install (e.g. 1 or 1,2; "a" for all; Enter to skip): '
    );
    const selectedIds = parseAgentSelection(
      agentAns,
      agents.map((a) => a.id)
    );
    const installedAgents: SupportedAgentId[] = [];
    for (const id of selectedIds) {
      try {
        const res = installAgentIntegration({ agent: id, includeRules: true, lang });
        installedAgents.push(id);
        io.print(
          isZh
            ? `  ✓ 已完成 ${id} 接入：${res.configPath}${res.rulesInstalled && res.rulesPath ? ` · 规则 ${res.rulesPath}` : ''}`
            : `  ✓ Configured ${id}: ${res.configPath}${res.rulesInstalled && res.rulesPath ? ` · Rules ${res.rulesPath}` : ''}`
        );
      } catch (err) {
        io.print(
          isZh
            ? `  [失败] ${id} 安装失败：${err instanceof Error ? err.message : String(err)}`
            : `  [FAIL] Could not configure ${id}: ${err instanceof Error ? err.message : String(err)}`
        );
      }
    }

    // Final summary
    const detected = detectLocalBrowser(updated.browser.channel);
    io.print('');
    io.print('='.repeat(56));
    io.print(
      isZh ? '初始化完成！当前摘要：' : 'Setup complete! Summary:'
    );
    io.print(
      isZh
        ? `  - 模式：${updated.decisionEnabled ? `三层完整模式（${updated.provider} / ${getActiveProviderKey(updated) ? '密钥已配置' : '待补填密钥'}）` : '双层免密钥模式（判断型 AI 已关闭）'}`
        : `  - Mode: ${updated.decisionEnabled ? `Full 3-layer (${updated.provider} / ${getActiveProviderKey(updated) ? 'key configured' : 'key pending'})` : '2-layer Zero-Key (Decision AI disabled)'}`
    );
    io.print(
      isZh
        ? `  - 浏览器：${detected.available ? detected.label : '未检测到本地 Chrome/Edge'}`
        : `  - Browser: ${detected.available ? detected.label : 'No local Chrome/Edge detected'}`
    );
    if (installedAgents.length > 0) {
      io.print(
        isZh
          ? `  - 已接入客户端：${installedAgents.join(', ')}（请重启对应客户端生效）`
          : `  - Connected agents: ${installedAgents.join(', ')} (restart them to apply)`
      );
    }
    io.print('');
    io.print(
      isZh
        ? `可视化看板与进阶参数：运行 "airbrowse start"`
        : `Visual dashboard & advanced settings: run "airbrowse start"`
    );
    io.print(
      isZh
        ? `开发者直接编辑配置文件：${updated.configPath}`
        : `Edit config directly: ${updated.configPath}`
    );

    return {
      lang,
      decisionEnabled: updated.decisionEnabled,
      provider: updated.provider,
      installedAgents,
      configPath: updated.configPath,
    };
  } finally {
    rl?.close();
  }
}
