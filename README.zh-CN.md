<p align="center"><img src="assets/logo.svg" width="84" alt="AirBrowse"></p>

<h1 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/project-title.dark.svg"><img src="assets/project-title.svg" width="360" alt="AirBrowse"></picture></h1>

<p align="center"><strong>专为 AI Agent 打造的执行更快、成本更省的浏览器自动化 MCP</strong></p>

<p align="center"><a href="README.md">English</a> | 简体中文</p>

<p align="center">
  <a href="LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/License-Apache--2.0-0F766E"></a>
  <img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-%3E%3D20-16A34A">
  <img alt="Protocol MCP" src="https://img.shields.io/badge/Protocol-MCP-2563EB">
  <img alt="Languages ZH-CN | EN" src="https://img.shields.io/badge/Languages-ZH--CN%20%7C%20EN-16A34A">
  <img alt="Aquelity Open-Source AI Tools" src="https://img.shields.io/badge/Aquelity-AI%20Tools-EA580C">
  <a href="https://x.com/AquelityTech"><img alt="X · @AquelityTech" src="https://img.shields.io/badge/X-%40AquelityTech-111827?logo=x&amp;logoColor=white"></a>
</p>

<p align="center">Aquelity 开源 AI 工具 · Open-Source AI Tooling</p>

<p align="center">作者：Brooks，<a href="https://danbohu.com">淡泊湖科技</a> / <a href="https://aquelity.com">Aquelity</a> 创始人。</p>

<p align="center"><strong>让更多人愿意尝试、能够驾驭并持续受益于AI</strong></p>

> **AirBrowse** 是专为 AI Agent 打造的浏览器自动化 MCP：通过**本地 DOM 蒸馏、确定性直通与多步短链编排**将无关网页数据过滤 **99%**、多步任务轮次压缩 **70%+**，仅在复杂语义场景由**零输出判断型 AI** 低成本兜底；相比直接喂原始页面快照，实测节省 **95% 以上**浏览器上下文 Token，执行更快、更省、不撑爆上下文。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/hero-impact.zh-CN.dark.svg">
    <img src="assets/hero-impact.zh-CN.svg" width="880" alt="AirBrowse 上下文压缩实测：相比原始页面快照节省 95%+ 浏览器上下文 Token、无关网页数据过滤率 99%、多步任务轮次压缩 70%+">
  </picture>
</p>


## 目录

- [3 分钟开始](#3-分钟开始)
- [典型示例：填写 10 字段管理后台表单](#典型示例填写-10-字段管理后台表单)
- [适合谁](#适合谁)
- [为什么需要 AirBrowse](#为什么需要-airbrowse)
- [和常见方案的区别](#和常见方案的区别)
- [项目亮点](#项目亮点)
- [实测数据](#实测数据)
- [安装方式](#安装方式)
- [使用方法](#使用方法)
- [安全边界与隐私说明](#安全边界与隐私说明)
- [相关项目](#相关项目)
- [反馈与贡献](#反馈与贡献)
- [License / 授权协议](#license--授权协议)
- [关于淡泊湖科技 / Aquelity](#关于淡泊湖科技--aquelity)


## 3 分钟开始

AirBrowse 会自动探测复用你本机已安装的 Chrome / Edge（无需首次下载 300MB 浏览器），所有 API 密钥、浏览器偏好与调优参数统一保存在本地 `~/.airbrowse/config.json`，客户端 MCP 配置文件里无需写入明文密钥。

1. **可选（推荐）：1 分钟领取免费判断模型密钥**（[Google AI Studio](https://aistudio.google.com/app/apikey)，无需绑卡，每天免费 10,000 次请求；完整说明见下方[前置准备](#前置准备可选配置判断型-ai-密钥推荐1-分钟)）。如果暂时不想配 Key，也可以在引导或控制台里关闭第三层判断型 AI，以**双层免密钥模式**直接零门槛开跑（本地 DOM 噪音过滤与多步轮次压缩照常生效）。
2. **创建桌面图标并打开可视化控制台**（或直接运行 `npx -y @aquelity/airbrowse@latest init` 走纯终端交互向导）：

```bash
npx -y @aquelity/airbrowse@latest start
```

控制台打开后（以后随时双击桌面 **AirBrowse Console** 图标），在「参数配置」粘贴 API Key（或关闭判断型 AI 切为免密钥模式），再切到「MCP 接入」页**点击按钮一键接入 Claude Code / Codex / Cursor**（并自动写入全局引导规则）。

3. **照常向 AI 下达网页任务**（如“打开管理后台，帮我新建一条商品配置并提交”）；随时在控制台看板查看实时滚动的累计省下 Token、**成本压缩双漏斗**与免费层额度余量。


## 典型示例：填写 10 字段管理后台表单

假设你正在 Claude Code / Codex 里调试一个中台管理后台，让 AI 打开页面、填写 8 个表单项、上传 1 张图片并点击保存：

| 执行环节 | 传统整页快照浏览器 MCP | AirBrowse |
| -------- | ------------------- | --------- |
| 打开页面并定位控件 | 每步回传整页无障碍树（动辄 20K~50K tokens） | 整页 DOM 留在工具内部，本地三段式蒸馏至 1,000~3,500 tokens |
| 执行 10 步表单操作 | 主模型来回思考 10 轮，每轮重放之前所有整页快照 | `browser_run_steps` 合并为 **1 轮调用**，唯一控件走 0-AI 确定性直通 |
| 回传给主模型的结果 | 累计塞入数十万 tokens 网页噪音，极易触发上下文压缩 | 仅返回几百字节精简回执 + URL 变化 / Toast 报错反馈 |
| 遇到禁用按钮或同名按钮 | 往往盲点或卡死 8~30 秒超时 | 350ms 预检快败或歧义早停，立刻把精准现场交回主模型 |


## 适合谁

适合：

- 在 Claude Code、Codex、Cursor、Windsurf 等 AI 编程助手中高频操作网页、企业管理后台、复杂表单和 SaaS 系统的开发者与团队
- 被传统浏览器 MCP 整页快照频繁烧干额度、拖慢速度或提前挤爆上下文窗口的用户
- 希望零代码可视化查看真实省 Token 收益、并支持多台电脑汇总统计的实践者

不适合：

- 主要需求是做像素级视觉回归测试、Canvas / WebGL 游戏画面操作或深度前端性能 Profiling 的场景（这类场景更适合视觉 Agent 或 Chrome DevTools）
- 强对抗反爬与大规模无头爬虫采集任务


## 为什么需要 AirBrowse

在真实使用 AI Agent 操作网页时，传统浏览器 MCP 有两笔极容易被忽略、但叠加起来极其惊人的隐性大账：

1. **上下文噪音滚雪球**：一个中台后台或现代 SaaS 页面动辄包含数百个节点，单次快照就是 20K~50K tokens。在多轮对话里，历史工具返回会在后续每一轮被反复重放，几步操作就能吃掉数十万 tokens，直接拖慢推理、飙升账单，并提前触发自动上下文压缩，把你原本正在改的代码上下文和需求细节压丢。
2. **主模型高频往返税**：哪怕网页只回传很少的数据，每点一个按钮都要让昂贵的主模型出场思考一轮——在 Codex / Claude Code 这类已经背着几万 token 代码上下文的会话里，每多一轮往返都要重读一遍历史上下文并支付昂贵的输出思考 Token。

**AirBrowse 用“架构级双漏斗”同时砍掉这两笔账**：

- **第一重：上下文噪音过滤（砍掉 99% 网页载荷）**：将完整 DOM 快照留在工具内部，经三段式本地蒸馏压缩到 **1,500~3,500 tokens**，交由零输出 Token 的轻量判断模型（Google Gemini Decision 1 或 JEV / System One）完成语义选择，只把几百字节精简结果与页面反馈交回主模型。
- **第二重：多步轮次压缩（多步任务轮次压缩 70%+）**：通过有界短链（`browser_run_steps`）把多步填表、点选、上传、等待与验证编排成主模型 1 轮调用；能唯一确定性匹配的控件直接 0 AI 调用执行，大幅压缩端到端耗时与主模型出场费。


## 和常见方案的区别

| 方案 | 解决什么 | 上下文与成本特征 | AirBrowse 的差异 |
| ---- | -------- | ---------------- | ---------------- |
| Playwright MCP | 给 Agent 暴露细粒度浏览器原子工具 | 每步回传整页无障碍树，长页面易撑爆上下文 | 整页留在工具内部，本地蒸馏 + 判断模型筛选，相比原始页面快照压缩 95%~99% 载荷 |
| Chrome DevTools MCP | 浏览器调试、网络抓包与性能诊断 | 偏重调试工具集，工具描述与页面载荷较重 | 专注业务操作与填表自动化，仅暴露 5 个极简工具（~1k tokens 定义） |
| 纯视觉 / Computer Use | 看截图点击，兼容 Canvas 与桌面界面 | 每步传高清截图，延迟高、Token 成本高 | 结构化 DOM 蒸馏 + 确定性直通，毫秒级响应、极低成本 |
| **AirBrowse** | **低上下文、高确定性的 AI 网页自动化** | **99% 噪音过滤 + 70%+ 多步轮次压缩** | **兼顾省钱、速度与安全早停，自带零依赖本地可视化收益控制台** |

### 我已经有了 Playwright MCP，为什么还需要 AirBrowse？

Playwright MCP 非常成熟稳定，适合偶尔查看完整页面结构或需要精细控制底层事件的场景；但一旦进入**多步填表、复杂管理后台、长列表操作或长对话编程任务**，整页快照带来的 Token 消耗和上下文稀释很快会成为瓶颈。

AirBrowse 底层同样基于 `playwright-core` 驱动，与 Playwright MCP 并不互斥：把日常网页浏览、表单录入、后台联调交给 AirBrowse，相比原始页面快照省下 95%+ 浏览器上下文消耗；遇到需要完整页面调试或底层 DevTools 诊断时，依然可以随时切回原有工具。


## 项目亮点

- **可选第三层判断型 AI（支持免密钥运行）**：默认推荐开启判断型 AI 在复杂页面自动兜底；如暂不配置 API Key，也可一键关闭切换为**双层免密钥模式**，零密钥享受本地 DOM 噪音过滤与多步轮次压缩，遇到歧义元素时自动交回主 Agent 处理。
- **原生双协议判断模型（免费层友好）**：原生直连 Google Gemini Decision 1（免费层提供 10,000 次/天、50,000 TPM、0 输出 Token），同时原生支持 TypeSafe JEV / System One 协议（兼容 OpenRouter 与 LM Studio 本地判断模型）。
- **三段式 DOM 蒸馏 + 确定性零成本直通**：唯一可确定性匹配的控件（内置中英文常见动作词剥离与必填星号清理）直接 0 AI 执行；复杂重度页面交由判断模型在 ≤ 3,500 tokens 安全线内精准选择。
- **有界短链与防误点护栏**：单轮 `browser_run_steps` 串联填表、点选、文件上传（`upload`）、条件等待（`wait`）与预期验证；内置直接选择器 ~350ms 预检快败（禁用/隐藏控件不干等 8 秒）、Toast/告警 `pageFeedback` 自动回传，以及同名歧义、元素过期、验证失败即刻早停。
- **支持对话时动态指定浏览器**：默认自动探测复用本机 Chrome / Edge 并保留持久登录态；同时支持在对话中按你的指令临时切换浏览器（`browser: "chrome" | "msedge" | "chromium"`）或连接指定 `cdpUrl`，并自动隔离不同浏览器的 Profile 目录避免锁冲突。
- **零依赖本地可视化控制台（`airbrowse start`）**：内置「玻璃展柜」浅色与「暗黑金」深色双主题、实时机械翻页省 Token 英雄卡、**成本压缩双漏斗**、每日压缩趋势图、一键导出脱敏 PNG 收益分享图、可视化参数配置与一键复制 MCP 片段。
- **多设备统计合并与桌面独立窗口**：支持将多台电脑的本地统计 JSONL 导出并自动去重合并（纯数值落盘，绝不记录页面正文、密码或 Cookie）；运行 `airbrowse start` 自动创建桌面图标，双击即以无地址栏独立窗口打开控制台。


## 实测数据

### 1. 真实业务任务实测记录（222 次调用 / 389 步操作）

> 以下数据**并非模拟脚本或人工构造的测试用例**，而是作者在真实日常开发与业务操作中（覆盖 10+ 真实站点），由 AirBrowse 本地统计模块自然累积记录的完整数据。

- **运行环境**：AirBrowse `v0.1.0` · 桌面版 Codex（主模型：`GPT 6.1 sol`）· 判断型 AI：`google/gemini-decision-1` · Windows 10 · Google Chrome
- **真实业务场景**：
  1. **公开站点发布与长表单自动填报**：在真实的外部产品发布与报名站点（Product Hunt、SaaSHub、Runware、Daytona 等）中，由 AI 自主识别页面结构、逐项填写多字段信息并完成提交校验。
  2. **中台与业务应用联调配置**：在前后端及中台联调过程中，由 AI 结合当前代码与联调上下文，自主操作高密度企业中台管理后台，完成多组业务参数的查询、修改、新增与保存验证。

| 指标 | 传统逐轮整页基线 | AirBrowse 实测 | 压缩效果 |
| ---- | ---------------- | -------------- | -------- |
| 进入主模型的网页载荷 | 36.74 MB（~9.63M tokens） | **353.4 KB（~0.09M tokens）** | **-99.1%** |
| 多步轮次压缩（`browser_run_steps`） | 213 轮 | **59 轮** | **-72.3%（省 154 轮）** |
| 确定性零成本直通步数 | 0 步 | **232 / 389 步（59.6%）** | 0 判断模型消耗 |
| 判断模型平均蒸馏输入 | — | **1,080 tokens / 次** | 远低于 3,500 安全线 |
| 判断模型累计估算花费 | — | **$0.0168**（156 次请求） | 仅占免费层单日 1.56% 额度 |

<p align="center">
  <img src="assets/screenshots/dashboard-overview.zh-CN.png" width="880" alt="AirBrowse 本地控制台收益看板与成本压缩双漏斗">
</p>

<p align="center">
  <img src="assets/screenshots/dashboard-details.zh-CN.png" width="880" alt="AirBrowse 判断调用 Token 分布、执行分流占比与多维下钻排行">
</p>

### 2. 公开可复现本地业务基准（20 个独立仿真任务）

在 macOS 宿主机（Node.js v24、本机 Chrome、直连 `google/gemini-decision-1`，运行 `pnpm run benchmark`）上实测 20 个覆盖多步表单、10 行同名表、Modal-First 弹窗、无语义 SPA、同源 `iframe`、165+ 控件高密度页与安全早停边界的独立任务：

| 指标 | 传统整页快照基线 | AirBrowse（`gemini-decision-1`） | 变化 |
| ---- | ---------------- | ---------------------------------- | ---- |
| 任务通过率 | — | **20 / 20（100%）** | **0 次误点** |
| 主模型交互轮次 | 39 轮 | **21 轮** | **-46.2%** |
| 传给主模型的页面载荷 | 279.3 KB | **13.5 KB** | **-95.2%** |
| 确定性零成本直通占比 | 0% | **77.8%（28/36 步）** | 0 判断 Token |
| 判断模型真实消耗 | — | **8 次 / 13,228 input tokens** | 均值 1,654 tokens（估算 $0.0013） |

> 口径说明：载荷压缩率统计的是浏览器工具回传给主模型的上下文字节/估算 Token 体积，不代表包含全部代码对话历史在内的主模型总账单压缩比例（总账单还受对话长度与 Prompt Caching 策略影响）。本地基准可使用 `GEMINI_API_KEY="..." pnpm run benchmark` 一键复现。


## 安装方式

环境要求：**Node.js >= 20**，本机已安装 Google Chrome 或 Microsoft Edge（若均未安装，亦支持 Playwright Chromium）。

### 前置准备：可选配置判断型 AI 密钥（推荐，1 分钟）

AirBrowse 的日常简单控件会优先走 **0-AI 确定性直通**；在复杂语义与重度业务页面中，推荐开启**零输出 Token 的轻量判断型 AI** 低成本兜底定位（**默认开启**）。如果暂时不想申请密钥，也可以在 `airbrowse init` 或控制台中关闭判断型 AI，以**双层免密钥模式**直接运行。若开启判断型 AI，以下两种原生协议任选其一即可：

| 判断模型提供方 | 获取密钥入口 | 申请条件与操作路径 | 免费额度 / 费用与限制说明 |
| -------------- | ------------ | ------------------ | -------------------------- |
| **Google Gemini Decision 1**（推荐） | [Google AI Studio API Key](https://aistudio.google.com/app/apikey)（[官方文档](https://aistudio.google.com/docs/api-key)） | 仅需普通 Google 账号登录，**无需绑定信用卡** → 点击 **Create API key** 即可生成 | 免费层提供 **10,000 次/天（RPD）**、**50,000 TPM**、**0 输出 Token**；注意：免费层输入可能被 Google 用于改进产品（操作敏感内部系统建议切换付费层或本地模型），部分网络环境需在控制台配置 HTTP 代理 |
| **TypeSafe JEV / System One** | [TypeSafe Console](https://console.typesafe.ai)（[快速开始](https://docs.typesafe.ai/introduction/quickstart)） | 使用 Google 或邮箱登录 → 进入 **Settings → API keys** 创建密钥 | 按量计费约 **$0.042 / 1M 输入 Token**、**0 输出成本**；同时支持 **OpenRouter**，或通过本地 **LM Studio** 完全离线运行（数据不出本机） |

你可以按自己的使用习惯，从下面 **3 类安装方式**中任选其一：

### 方式一：命令行创建桌面图标 + 可视化一键配置（推荐）

适合希望图形化管理密钥、随时查看省 Token 看板、不想手改 JSON / TOML 配置文件的用户：

```bash
# 创建桌面图标并打开独立窗口控制台（支持 macOS / Windows / Linux）
npx -y @aquelity/airbrowse@latest start
```

1. 等待本地控制台自动打开（以后随时双击桌面的 **AirBrowse Console** 图标即可启动）。
2. 在「**参数配置 → 判断模型与 API 密钥**」粘贴密钥并点击「测试连通性」保存。
3. 切到「**MCP 接入**」页：
   - **一键安装**：支持 **Claude Code、Codex、Cursor**，勾选「同时写入全局引导规则（`CLAUDE.md` / `AGENTS.md`）」后点击按钮即可自动完成注册（修改前会自动留存 `.airbrowse.bak` 备份）。
   - **手动安装**：同一页面也提供各客户端的手动配置片段与引导规则一键复制。

### 方式二：纯命令行交互式接入

适合习惯终端工作流的用户——一条命令启动 4 步交互向导（选语言 → 是否开启第三层判断型 AI → 条件填 Key → 一键写入 Claude Code / Codex / Cursor）：

```bash
npx -y @aquelity/airbrowse@latest init
```

如需手动通过 CLI 或配置文件注册：

```bash
# 注册到 Claude Code
claude mcp add airbrowse -- npx -y @aquelity/airbrowse

# 注册到 Codex（CLI 一行注册）
codex mcp add airbrowse -- npx -y @aquelity/airbrowse
```

配置文件片段：

- **Codex**（追加到 `~/.codex/config.toml`）：

```toml
[mcp_servers.airbrowse]
command = "npx"
args = ["-y", "@aquelity/airbrowse"]
```

- **Cursor / Windsurf 等通用 MCP JSON**：

```json
{
  "mcpServers": {
    "airbrowse": {
      "command": "npx",
      "args": ["-y", "@aquelity/airbrowse"]
    }
  }
}
```

- **最后一步（手动添加引导规则）**：将下方[全局 / 项目引导规则](#全局--项目引导规则claudemd--agentsmd)粘贴到全局规则文件（`~/.claude/CLAUDE.md`、`~/.codex/AGENTS.md`）或项目根目录的 `CLAUDE.md` / `AGENTS.md` 中，确保 AI 优先使用 AirBrowse 批量编排。

<details>
<summary>使用 pnpm 的可选命令</summary>

```bash
pnpm dlx @aquelity/airbrowse@latest start
```

</details>

### 方式三：从源码构建（纯手动）

适合需要二次开发、审阅源码或离线环境部署的开发者：

```bash
git clone https://github.com/aquelity/AirBrowse.git
cd AirBrowse
pnpm install
pnpm build

# 启动本地控制台填写判断模型密钥（或手动编辑 ~/.airbrowse/config.json）
node dist/index.js start
```

将构建产物的绝对路径手动注册到客户端（将 `/path/to/AirBrowse` 替换为你的实际路径）：

```bash
# Claude Code
claude mcp add airbrowse -- node /path/to/AirBrowse/dist/index.js

# Codex
codex mcp add airbrowse -- node /path/to/AirBrowse/dist/index.js
```

或手动写入 JSON / TOML 配置：

```json
{
  "mcpServers": {
    "airbrowse": {
      "command": "node",
      "args": ["/path/to/AirBrowse/dist/index.js"]
    }
  }
}
```

同样请将下方[全局 / 项目引导规则](#全局--项目引导规则claudemd--agentsmd)手动添加到全局或项目配置文件中。

### 全局 / 项目引导规则（`CLAUDE.md` / `AGENTS.md`）

无论采用哪种安装方式，为了让 AI Agent 在拥有多个浏览器工具时优先使用 AirBrowse 并充分利用多步短链省 Token，建议将以下规则写入全局规则文件（Claude Code：`~/.claude/CLAUDE.md`，Codex：`~/.codex/AGENTS.md`）或项目根目录的 `CLAUDE.md` / `AGENTS.md`（使用方式一「可视化一键安装」时可勾选自动写入）：

```markdown
## Browser Automation Rules (AirBrowse)
- 优先使用 AirBrowse MCP（`browser_open` / `browser_run_steps` / `browser_read`）执行网页操作与联调。
- 多步表单填写或连续点击优先使用单次 `browser_run_steps` 批量编排，减少主模型往返轮次。
- 仅在需要检查表单当前值或页面正文时按需调用 `browser_read`，不要反复拉取整页信息。
```


## 使用方法

### 场景一：在 AI 编程助手中日常自动化与动态切浏览器

接入后直接用自然语言下达网页任务即可，例如：

- “打开中台后台，帮我把这 5 个表单项填好并保存，顺便看看有没有报错提示”
- “用 Edge 打开这个测试页，检查一下当前表单里所有字段的值和按钮状态”
- “连我本机 9222 端口的浏览器，帮我点开导出按钮”

如果你同时装了其他浏览器工具，可以把下面几行直接粘贴到项目规则文件（如 `AGENTS.md` 或 `CLAUDE.md`）中：

```markdown
## Browser Automation Rules
- 优先使用 AirBrowse MCP（`browser_open` / `browser_run_steps` / `browser_read`）执行网页操作与联调。
- 多步表单或连续点击优先用单次 `browser_run_steps` 批量编排，减少主模型往返轮次。
- 仅在需要检查表单当前值或页面正文时按需调用 `browser_read`，不要反复拉取整页信息。
```

### 场景二：本地控制台看板、参数配置与 PNG 分享图

运行 `airbrowse start`（或双击桌面 **AirBrowse Console** 图标）即可打开本地控制台：

- **收益看板**：实时滚动查看累计节省 Tokens、成本压缩双漏斗、15/30 天载荷拦截趋势、单次蒸馏健康度与多维排行，点击「导出分享图」可一键生成不含密钥与敏感信息的脱敏 PNG 报告
- **参数配置**：切换 Google Gemini / System One 提供方、在线测试连通性、调整蒸馏上限与置信度阈值，保存后立即生效
- **桌面快捷方式**：运行 `airbrowse start` 时会自动创建（也可在「系统设置」中随时重新创建），以后双击图标即可打开面板

<p align="center">
  <img src="assets/screenshots/settings-grid.zh-CN.png" width="880" alt="AirBrowse 可视化参数配置：判断模型、浏览器登录态、隐私统计与滑块调优">
</p>

### 场景三：多台电脑统计导出与去重合并

在公司电脑和个人电脑上同时使用 AirBrowse 时，可以在「系统设置 → 多设备统计导出与合并」或通过命令行把两台设备的收益记录无缝合在一起：

```bash
airbrowse stats export ./office-events.jsonl
airbrowse stats import ./office-events.jsonl --mode append
```

### 附：5 个核心 MCP 工具与常用 CLI

| 工具名 | 职责 |
| ------ | ---- |
| `browser_open` | 打开 URL 或复用标签页（支持可选 `browser` / `cdpUrl` 动态切换浏览器），仅返回轻量元信息 |
| `browser_act` | 单步语义或精确动作（`click` / `fill` / `select` / `check` / `press` / `scroll` / `wait` / `upload`；支持 `dryRun` 只定位不执行） |
| `browser_run_steps` | 有界短链多步执行，主模型 1 轮完成多步流程，返回精简回执与页面 Toast/报错反馈，遇歧义或失败立刻早停 |
| `browser_read` | 按需局部读取正文、结构化表格、表单状态（`mode: "form"`，密码自动脱敏）或紧凑诊断视图 |
| `browser_session` | 会话与标签页管理（`list` / `select` / `close` / `reset` / `status`） |

```bash
airbrowse init                               # 启动 4 步交互式初始化向导（语言、模式、密钥、一键接入客户端）
airbrowse init --non-interactive             # 非交互模式，直接输出可复制的 MCP 配置片段
airbrowse start                              # 创建桌面快捷方式并打开独立窗口控制台
airbrowse start --no-open                    # 仅创建或刷新桌面快捷方式
airbrowse doctor --live                      # 体检本机浏览器、配置与判断模型连通性（免密钥模式自动跳过 API 探测）
airbrowse stats                              # 在终端打印本地省 Token 与轮次汇总
```


## 安全边界与隐私说明

- **防误点护栏**：所有点击与提交均可指定 `dryRun: true` 仅定位不执行；遇到同名歧义、元素过期、禁用态或预期验证未达时立刻早停，绝不猜测点击。
- **本地统计零隐私落盘**：本地收益统计只记录纯数值指标与脱敏主机名，绝不落盘网页正文、表单内容、密码或 Cookie；`browser_read(mode="form")` 读取密码框时自动脱敏。
- **模型提供方提示**：Google AI Studio 免费层默认可能将输入用于其产品改进；操作敏感内部系统时，建议在控制台切换为付费层或本地 LM Studio / System One 判断模型。


## 相关项目

淡泊湖科技 / Aquelity 持续开源面向真实 AI 深度协作的轻量工具与方法论体系，所有项目均可独立使用、按需搭配：

- **[淡泊湖科技官网](https://danbohu.com)**：了解淡泊湖科技的全部 AI 工具与产品动态
- **[01 · AI 经验体系](https://github.com/aquelity/AI-experience-system)**：Aquelity AI 驾驭方法论系列首作，将跨项目协作经验、环境偏好与踩坑沉淀为可复用、可演进的文件化资产
- **[02 · 项目记忆体系](https://github.com/aquelity/project-memory-system)**：面向复杂软件工程的项目级记忆方法论，将架构决策、演进历史与上下文边界稳定沉淀在仓库中，避免 AI 跨会话失忆


## 反馈与贡献

欢迎通过 [GitHub Issues](https://github.com/aquelity/AirBrowse/issues) 反馈 Bug、分享真实场景下的压缩数据或提出功能建议。参与代码贡献请先阅读 [CONTRIBUTING.md](CONTRIBUTING.md)，安全漏洞披露请参考 [SECURITY.md](SECURITY.md)。


## License / 授权协议

本项目源代码采用 Apache License 2.0 协议授权，详见 [LICENSE](LICENSE)。

“AirBrowse”“Aquelity”“淡泊湖科技”及相关名称、标识和 Logo 不属于本协议授权范围，详见 [NOTICE](NOTICE)。

使用本项目不代表获得 Aquelity、淡泊湖科技或上海淡泊湖网络科技有限公司的官方认可、合作、赞助或背书。


## 关于淡泊湖科技 / Aquelity

淡泊湖科技 / Aquelity 关注 AI 与轻量软件工具在真实生活和工作场景中的应用，希望以软件为载体，用科技为平凡生活传递温情。

AirBrowse 来自真实 AI 深度协作与重度业务系统实践，目标是帮每一位使用 AI Agent 的开发者把浏览器自动化变得更轻、更快、更省钱。

<a href="https://x.com/AquelityTech"><img alt="X · @AquelityTech" src="https://img.shields.io/badge/X-%40AquelityTech-111827?logo=x&amp;logoColor=white"></a>

<details>
<summary>关注微信服务号「淡泊湖科技」与微博「淡泊湖科技」</summary>

| 微信服务号：淡泊湖科技 | 微博：淡泊湖科技 |
| :---: | :---: |
| <img src="assets/social/wechat-service-danbohu.jpg" width="220" alt="微信服务号：淡泊湖科技"> | <img src="assets/social/weibo-danbohu.png" width="220" alt="微博：淡泊湖科技"> |

</details>
