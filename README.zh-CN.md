<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme-hero-logo.dark.svg">
    <img src="assets/readme-hero-logo.svg" width="340" alt="AirBrowse — Low-Token Browser MCP">
  </picture>
</p>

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

> **AirBrowse** 是专为 AI Agent 打造的浏览器自动化 MCP：通过**本地 DOM 蒸馏、多步轮次压缩与确定性直通（零 AI）**三大核心技术，将无关网页载荷拦截 **99%**、多步任务轮次压缩 **70%+**，仅在复杂语义场景由**零输出判断小模型**低成本兜底；相比直接喂原始页面快照，实测节省 **95% 以上**浏览器上下文 Token，执行更快、更省、不撑爆上下文。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/hero-impact.zh-CN.dark.svg">
    <img src="assets/hero-impact.zh-CN.svg" width="880" alt="AirBrowse 上下文压缩实测：相比原始页面快照节省 95%+ 浏览器上下文 Token、无关网页数据过滤率 99%、多步任务轮次压缩 70%+">
  </picture>
</p>


## 目录

- [3 分钟开始](#3-分钟开始)
- [技术原理](#技术原理)
- [实测效果](#实测效果)
- [和常见方案的区别](#和常见方案的区别)
- [适合谁](#适合谁)
- [版本里程碑](#版本里程碑)
- [进阶文档](#进阶文档)
- [相关项目](#相关项目)
- [反馈与贡献](#反馈与贡献)
- [License / 授权协议](#license--授权协议)
- [关于淡泊湖科技 / Aquelity](#关于淡泊湖科技--aquelity)


## 3 分钟开始

AirBrowse 支持两种纯本地运行模式：既可自动探测并复用本机 Chrome / Edge，也可通过**纯本地 Chrome 扩展**直接接管你已登录的日常浏览器标签页——无需下载 300MB 浏览器，不配 API Key 也能以纯本地两层模式零门槛开跑。

```bash
npx -y @aquelity/airbrowse@latest start
```

1. **打开本地控制台**：命令会自动创建桌面 **AirBrowse Console** 图标并打开独立窗口。
2. **选择模式 & 一键接入**：按需切换「托管浏览器」或「扩展连接模式」（127.0.0.1 纯本地直连，支持 [Chrome 应用商店](https://chromewebstore.google.com/detail/airbrowse/fojleenmhgdfgedfbiagcloakghpojng) 或 [Edge 应用商店](https://microsoftedge.microsoft.com/addons/detail/cfndcoeekgfipjlckgffaaplfjbcpfpa) 一键安装，或本地目录备用加载、弹窗实时看省下的 tokens、支持全局暂停与单页一键断开）；在「参数配置」粘贴免费判断模型 Key（或走免密钥模式），在「MCP 接入」一键接入 **Claude Code、Codex、Cursor、Windsurf、Cline、Roo Code 与 VS Code Copilot** 并写入引导规则。
3. **直接下达网页任务**：照常让 AI 读页、填表、联调或按需局部截图（`browser_read(mode="screenshot")`），在控制台或扩展弹窗实时查看省下的 tokens 与压缩漏斗。

> 需要纯终端向导（`airbrowse init`）、手动 JSON/TOML 配置、从源码构建、Chrome 扩展安装或免费 Key 申请步骤？见 **[安装与配置指南](docs/installation.zh-CN.md)**。


## 技术原理

传统浏览器 MCP 有两笔隐性大账：**整页 DOM 快照撑爆上下文**，以及**每点一下就让主 AI 来回思考一轮**。AirBrowse 把日常调用分成**纯读网页**与**操作网页**两大场景，底层由**三大核心技术**协同把这两笔账一起砍掉。

### 一、两大核心场景（泳道图）

#### 场景 1：纯读网页（`browser_read` · 2 泳道）

读取正文、表格、表单值（密码自动脱敏）、页面报错或局部截图时，全程仅涉及**主 AI** 与 **AirBrowse 本地引擎**：由**本地 DOM 蒸馏**直接剥离无关载荷，1 次往返只回传几 KB 干净数据，**零小模型参与**。

<p align="center">
  <img src="assets/architecture/scenario-read.zh-CN.svg" width="880" alt="AirBrowse 场景一：纯读网页（browser_read）2 泳道架构图">
</p>

#### 场景 2：操作网页（`browser_act` / `browser_run_steps` · 3 泳道）

执行多步点击、填表、上传、等待与校验时，串联**全部三大核心技术**：

1. **主 AI** 一次下发多步意图，**AirBrowse 本地引擎**通过**多步轮次压缩**形成本地多步任务队列并依次派发；
2. 每一步先完成**本地 DOM 蒸馏**，随后直接分流：**规则命中**走**确定性直通（零 AI）**（明确选择器或纯等待免蒸馏直连），**规则未命中**向右交给第三泳道的**判断小模型**做 ≤ 3,500 tokens 单选；
3. 直通定位或小模型「可判断 · 返回单选」的结果汇入单步执行与校验（队列还有下一步则本地循环连跑）；若小模型仍「不可判断」（或免密钥模式），触发**存疑交回**，携带精简候选交回主 AI 拍板重派。

<p align="center">
  <img src="assets/architecture/scenario-act.zh-CN.svg" width="880" alt="AirBrowse 场景二：操作网页（browser_act / browser_run_steps）3 泳道架构图">
</p>

> **当前支持的判断模型（可选 · 第三层）**：原生支持 Google `gemini-decision-1`（默认）、System One `jev-latest`，以及**本地 / 自部署兼容端点**（自定义 `baseUrl`，`127.0.0.1` / `localhost` 可免 API Key）；不配置时自动以纯本地两层免密钥模式运行。

### 二、三大核心技术拆解（有无对比）

#### 1. 本地 DOM 蒸馏（拦截页面载荷）

完整网页始终留在本地浏览器内，AirBrowse 剥离广告、CSS、脚本、不可见节点与冗余嵌套，只回传几百字节到几 KB 结构化数据（**实测拦截 99% 无关网页载荷**）。

<p align="center">
  <img src="assets/architecture/tech-1-dom-distill.zh-CN.gif" width="880" alt="技术一：本地 DOM 蒸馏左右对比动图">
</p>

#### 2. 多步轮次压缩（`browser_run_steps`）

主 AI 一次下发多步意图，AirBrowse 在本地按序连跑填表、点选、上传、等待与校验，跑完只回传极简状态回执与页面 Toast/报错反馈（**实测压缩 70%+ 多步往返轮次**）。

<p align="center">
  <img src="assets/architecture/tech-2-round-compress.zh-CN.gif" width="880" alt="技术二：多步轮次压缩左右对比动图">
</p>

#### 3. 确定性直通（零 AI）+ 小模型按需兜底

本地规则引擎优先按元素角色、文本语义与唯一性打分——**唯一命中直接 0-AI 毫秒执行**（实测覆盖 **60%~78%** 日常步骤，零 Key 也能跑）；仅同名歧义才调用判断小模型或**存疑交回**，绝不盲点。

<p align="center">
  <img src="assets/architecture/tech-3-deterministic-fastpath.zh-CN.gif" width="880" alt="技术三：确定性直通（零 AI）左右对比动图">
</p>


## 实测效果

来自作者真实日常业务操作（10+ 真实站点、222 次调用 / 389 步操作，非人工脚本）的自然累积统计：

| 指标 | 传统逐轮整页基线 | AirBrowse 实测 | 压缩效果 |
| ---- | ---------------- | -------------- | -------- |
| 进入主 AI 的网页载荷 | 36.74 MB（~9.63M tokens） | **353.4 KB（~0.09M tokens）** | **-99.1%** |
| 多步轮次压缩（`browser_run_steps`） | 213 轮 | **59 轮** | **-72.3%（省 154 轮）** |
| 确定性直通（零 AI）步数 | 0 步 | **232 / 389 步（59.6%）** | 0 判断模型消耗 |
| 判断小模型累计估算花费 | — | **$0.0168**（156 次请求） | 仅占免费层单日 1.56% |

<p align="center">
  <img src="assets/screenshots/dashboard-overview.zh-CN.png" width="880" alt="AirBrowse 本地控制台收益看板与成本压缩双漏斗">
</p>

> 查看完整真实业务记录、20 任务公开可复现基准与复现命令 → **[实测数据与可复现基准](docs/benchmarks.zh-CN.md)**。


## 和常见方案的区别

| 方案 | 解决什么 | 上下文与成本特征 | AirBrowse 的差异 |
| ---- | -------- | ---------------- | ---------------- |
| Playwright MCP | 细粒度浏览器原子工具 | 每步回传整页无障碍树，长页易撑爆上下文 | 整页留在本地蒸馏 + 判断分流，载荷压缩 95%~99% |
| Chrome DevTools MCP | 浏览器调试、抓包与性能诊断 | 偏重调试工具集，工具描述与载荷较重 | 专注业务操作，仅暴露 5 个极简工具（~1k tokens 定义） |
| 纯视觉 / Computer Use | 看截图点击，兼容 Canvas/桌面 | 每步传高清截图，延迟高、Token 贵 | 结构化蒸馏 + 零 AI 直通，毫秒响应，仅按需局部截图 |
| **AirBrowse** | **低上下文、高确定性网页自动化** | **99% 载荷拦截 + 70%+ 轮次压缩** | **兼顾省钱、速度、存疑交回与本地可视化收益看板** |

AirBrowse 底层同样基于 `playwright-core`，与 Playwright MCP 并不互斥：日常浏览、填表与后台联调交给 AirBrowse 省下 95%+ 上下文，需要底层调试或抓包时随时切回原有工具即可。


## 适合谁

- **适合**：在 Claude Code、Codex、Cursor、Windsurf 等 AI 编程助手中高频操作管理后台、复杂表单与 SaaS 系统，希望省 tokens、提速、不挤爆代码上下文的开发者与团队。
- **不适合**：像素级视觉回归测试、Canvas / WebGL 游戏操作、深度前端性能 Profiling，或强对抗大规模爬虫采集。


## 版本里程碑

从核心蒸馏引擎到 `v1.1.0` 日常浏览器直连，AirBrowse 每个版本都围绕“更省 tokens、更快执行、更低门槛”持续打磨：

- **`v1.1.0` · Chrome 商店一键安装、扩展自愈诊断与域名保护**：
  - **Chrome 应用商店一键安装**：控制台扩展模式新增 [Chrome 应用商店](https://chromewebstore.google.com/detail/airbrowse/fojleenmhgdfgedfbiagcloakghpojng)一键安装主入口，并保留本地扩展目录手动加载作为备用方式。
  - **扩展连接自愈与新手零摩擦引导**：断连时自动识别旧配对 Token 不匹配、自定义端口偏移或本地端口占用并支持一键自愈；弹窗新增「产品说明与上手引导」直达入口，首次安装引导页始终展示工作原理总览。
  - **轻量域名保护**：支持在扩展弹窗一键保护当前站点或维护受保护域名清单，禁止 AI 打开、跳转或接管网银、邮箱等敏感网站；托管标签页一旦进入受保护域名即自动断开。
  - **控制台与分享图打磨**：第二阶段分流明细默认收拢并保留直通占比，统一 `tokens` 与「判断型 AI」口径，补齐导出 PNG 分享图双漏斗标签与首屏成本锚点。
- **`v1.0.0` · 纯本地 Chrome 扩展与视觉按需补位**：
  - **接管已登录日常浏览器**：通过 `127.0.0.1` 本地回环直连 Chrome 扩展，零云端中转、极简权限，直接在日常标签页执行任务；弹窗实时查看累计与今日节省的 tokens，支持全局暂停与单页一键断开。
  - **按需局部截图**：`browser_read(mode="screenshot")` 支持按需截取局部或整页 JPEG，只在需要确认画面时才消耗视觉上下文。
  - **控制台体验升级**：全新动态产品原理说明页与更清爽的卡片布局，开箱即懂。
- **`v0.4.0` · 10 秒零门槛体验与 7 大客户端一键接入**：内置无需外网与 API Key 的本地沙盒表单任务；一键接入覆盖 **Claude Code、Codex、Cursor、Windsurf、Cline、Roo Code 与 VS Code Copilot**；控制台支持可视化在线升级。
- **`v0.3.0` · 页面诊断与下载回执**：自动捕获控制台报错与失败请求，支持文件下载自动落盘回执，双漏斗收益看板更直观。
- **`v0.2.0` · 免密钥纯本地模式与自部署端点**：第三层判断型 AI 变为可选项，无 API Key 也能跑；支持自定义兼容端点（含本机免密模型）与 `airbrowse init` 交互式向导。
- **`v0.1.x` · 三大核心技术奠基**：确立**本地 DOM 蒸馏**、**多步轮次压缩**与**确定性直通（零 AI）**架构，并推出桌面本地控制台与收益看板。


## 进阶文档

| 文档 | 内容 |
| ---- | ---- |
| **[安装与配置指南](docs/installation.zh-CN.md)** | 3 种安装方式、Claude Code / Codex / Cursor 手动配置、Chrome 伴侣扩展、免费密钥与自部署端点、全局引导规则 |
| **[使用方法、工具参考与安全说明](docs/usage.zh-CN.md)** | 对话示例、本地控制台与 PNG 分享图、多设备统计合并、5 个 MCP 工具表、CLI 命令与隐私安全边界 |
| **[实测数据与可复现基准](docs/benchmarks.zh-CN.md)** | 222 次真实业务完整记录、20 任务可复现本地基准与控制台详情截图 |


## 相关项目

淡泊湖科技 / Aquelity 持续开源面向真实 AI 深度协作的轻量工具与方法论体系，均可独立使用、按需搭配：

- **[淡泊湖科技官网](https://danbohu.com)**：了解淡泊湖科技的全部 AI 工具与产品动态
- **[01 · AI 经验体系](https://github.com/aquelity/AI-experience-system)**：Aquelity AI 驾驭方法论系列首作，将跨项目协作经验、环境偏好与踩坑沉淀为可复用资产
- **[02 · 项目记忆体系](https://github.com/aquelity/project-memory-system)**：面向复杂软件工程的项目级记忆方法论，避免 AI 跨会话失忆


## 反馈与贡献

欢迎通过 [GitHub Issues](https://github.com/aquelity/AirBrowse/issues) 反馈 Bug、分享真实压缩数据或提出建议。代码贡献见 [CONTRIBUTING.md](CONTRIBUTING.md)，安全漏洞披露见 [SECURITY.md](SECURITY.md)，隐私声明见 [PRIVACY.md](PRIVACY.md)。


## License / 授权协议

本项目源代码采用 Apache License 2.0 协议授权，详见 [LICENSE](LICENSE)。“AirBrowse”“Aquelity”“淡泊湖科技”及相关名称、标识和 Logo 不属于本协议授权范围，详见 [NOTICE](NOTICE)。使用本项目不代表获得 Aquelity、淡泊湖科技或上海淡泊湖网络科技有限公司的官方认可、合作、赞助或背书。


## 关于淡泊湖科技 / Aquelity

淡泊湖科技 / Aquelity 关注 AI 与轻量软件工具在真实生活和工作场景中的应用，希望以软件为载体，用科技为平凡生活传递温情。

<a href="https://x.com/AquelityTech"><img alt="X · @AquelityTech" src="https://img.shields.io/badge/X-%40AquelityTech-111827?logo=x&amp;logoColor=white"></a>

<details>
<summary>关注微信服务号「淡泊湖科技」与微博「淡泊湖科技」</summary>

| 微信服务号：淡泊湖科技 | 微博：淡泊湖科技 |
| :---: | :---: |
| <img src="assets/social/wechat-service-danbohu.jpg" width="220" alt="微信服务号：淡泊湖科技"> | <img src="assets/social/weibo-danbohu.png" width="220" alt="微博：淡泊湖科技"> |

</details>
