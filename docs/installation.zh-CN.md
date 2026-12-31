<p><a href="../README.zh-CN.md">← 返回 AirBrowse 中文主文档</a></p>

# 安装与配置指南

环境要求：**Node.js >= 20**，本机已安装 Google Chrome 或 Microsoft Edge（若均未安装，亦支持 Playwright Chromium）。所有 API 密钥、浏览器偏好与调优参数统一保存在本地 `~/.airbrowse/config.json`，客户端 MCP 配置文件里无需写入明文密钥。

## 目录

- [前置准备：可选配置判断小模型密钥（推荐，1 分钟）](#前置准备可选配置判断小模型密钥推荐1-分钟)
- [方式一：桌面图标 + 可视化一键配置（推荐）](#方式一桌面图标--可视化一键配置推荐)
- [方式二：纯命令行交互式接入 / 手动配置](#方式二纯命令行交互式接入--手动配置)
- [方式三：从源码构建（纯手动）](#方式三从源码构建纯手动)
- [可选：安装 Chrome 伴侣扩展（直接接管日常浏览器）](#可选安装-chrome-伴侣扩展直接接管日常浏览器)
- [全局 / 项目引导规则（CLAUDE.md / AGENTS.md）](#全局--项目引导规则claudemd--agentsmd)

## 前置准备：可选配置判断小模型密钥（推荐，1 分钟）

AirBrowse 的日常简单控件会优先走 **0-AI 确定性直通**；在复杂语义与同名歧义页面中，推荐开启**零输出 Token 的轻量判断小模型**低成本兜底定位（**默认开启**）。如果暂时不想申请密钥，也可以在 `airbrowse init` 或控制台中关闭第三层判断小模型，以**纯本地两层免密钥模式**直接运行（未命中规则时自动存疑交回主 AI）。

若开启判断小模型，以下接入方式任选其一即可：

| 判断模型提供方 | 获取密钥入口 | 申请条件与操作路径 | 免费额度 / 费用与说明 |
| -------------- | ------------ | ------------------ | --------------------- |
| **Google Gemini Decision 1**（默认推荐） | [Google AI Studio API Key](https://aistudio.google.com/app/apikey)（[官方文档](https://aistudio.google.com/docs/api-key)） | 普通 Google 账号登录，**无需绑卡** → 点击 **Create API key** | 免费层提供 **10,000 次/天（RPD）**、**50,000 TPM**、**0 输出 Token**；注意免费层输入可能被用于产品改进（敏感内部系统建议切换付费层或自部署端点），部分网络环境需在控制台配置 HTTP 代理 |
| **TypeSafe JEV / System One** | [TypeSafe Console](https://console.typesafe.ai)（[快速开始](https://docs.typesafe.ai/introduction/quickstart)） | Google 或邮箱登录 → 进入 **Settings → API keys** 创建密钥 | 按量计费约 **$0.042 / 1M 输入 Token**、**0 输出成本** |
| **本地 / 自部署兼容端点** | 在控制台「参数配置」填写自定义 `baseUrl` | 指向兼容 `/v1/systemone` 或 `/decisions` 协议的本地/内网判断服务 | 当 `baseUrl` 为 `127.0.0.1` / `localhost` 时可**免填 API Key**，数据完全不出本机 |

## 方式一：桌面图标 + 可视化一键配置（推荐）

适合希望图形化管理密钥、随时查看省 Token 看板、不想手改 JSON / TOML 配置文件的用户：

```bash
# 创建桌面图标并打开独立窗口控制台（支持 macOS / Windows / Linux）
npx -y @aquelity/airbrowse@latest start
```

1. 等待本地控制台自动打开（以后随时双击桌面的 **AirBrowse Console** 图标即可启动）。
2. 在「**参数配置 → 判断模型与 API 密钥**」粘贴密钥并点击「测试连通性」保存（或关闭第三层判断小模型切为免密钥模式）。
3. 切到「**MCP 接入**」页：
   - **一键安装**：支持 **Claude Code、Codex、Cursor**，勾选「同时写入全局引导规则（`CLAUDE.md` / `AGENTS.md`）」后点击按钮即可自动完成注册（修改前会自动留存 `.airbrowse.bak` 备份）。
   - **手动安装**：同一页面也提供各客户端的手动配置片段与引导规则一键复制。

<details>
<summary>使用 pnpm 的可选命令</summary>

```bash
pnpm dlx @aquelity/airbrowse@latest start
```

</details>

## 方式二：纯命令行交互式接入 / 手动配置

适合习惯终端工作流的用户——一条命令启动 4 步交互向导（选语言 → 是否开启第三层判断小模型 → 条件填 Key → 一键写入 Claude Code / Codex / Cursor）：

```bash
npx -y @aquelity/airbrowse@latest init
```

如需手动通过 CLI 注册：

```bash
# 注册到 Claude Code
claude mcp add airbrowse -- npx -y @aquelity/airbrowse

# 注册到 Codex（CLI 一行注册）
codex mcp add airbrowse -- npx -y @aquelity/airbrowse
```

或手动写入配置文件片段：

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

手动配置完成后，请将下方[全局 / 项目引导规则](#全局--项目引导规则claudemd--agentsmd)添加到对应规则文件中。

## 方式三：从源码构建（纯手动）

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

或手动写入 JSON 配置：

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

## 可选：安装 Chrome 伴侣扩展（直接接管日常浏览器）

除默认的「托管浏览器」模式与 `cdpUrl` 外，AirBrowse 支持 **100% 本地伴侣扩展模式**（仅通过 `127.0.0.1:19384` 与本机通信，零云端、最小权限），免开远程调试端口即可直接操作你日常已登录的 Chrome 标签页：

1. 打开 `airbrowse start` 控制台 → 进入「参数配置」→ 将浏览器模式切换为 **伴侣扩展模式（Extension）**；
2. **推荐**：前往 **[Chrome 应用商店](https://chromewebstore.google.com/detail/airbrowse/fojleenmhgdfgedfbiagcloakghpojng)** 或 **[Edge 应用商店](https://microsoftedge.microsoft.com/addons/detail/cfndcoeekgfipjlckgffaaplfjbcpfpa)** 一键安装。*（备用方式，若无法访问商店：在控制台或 GitHub Release 下载伴侣扩展包并解压，源码构建可运行 `pnpm run pack:extension`，打开 `chrome://extensions/` 或 `edge://extensions/` 开启「开发者模式」→ 点击「加载已解压的扩展程序」选中扩展目录。）*
3. 浏览器右上角点击 AirBrowse 图标确认显示已连接本机桥接，即可在日常标签页上直接使用。

## 全局 / 项目引导规则（`CLAUDE.md` / `AGENTS.md`）

为了让主 AI 在拥有多个浏览器工具时优先使用 AirBrowse 并充分利用多步轮次压缩省 Token，建议将以下规则写入全局规则文件（Claude Code：`~/.claude/CLAUDE.md`，Codex：`~/.codex/AGENTS.md`）或项目根目录的 `CLAUDE.md` / `AGENTS.md`（使用方式一「可视化一键安装」时可勾选自动写入）：

```markdown
## Browser Automation Rules (AirBrowse)
- 优先使用 AirBrowse MCP（`browser_open` / `browser_run_steps` / `browser_read`）执行网页操作与联调。
- 多步表单填写或连续点击优先使用单次 `browser_run_steps` 批量编排，减少主 AI 往返轮次。
- 仅在需要检查表单当前值、页面正文或局部视觉图表时按需调用 `browser_read`（含 `mode: "screenshot"`），不要反复拉取整页信息。
```
