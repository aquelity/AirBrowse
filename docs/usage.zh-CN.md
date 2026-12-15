<p><a href="../README.zh-CN.md">← 返回 AirBrowse 中文主文档</a></p>

# 使用方法、工具参考与安全说明

## 目录

- [场景一：在 AI 编程助手中日常自动化与接管浏览器](#场景一在-ai-编程助手中日常自动化与接管浏览器)
- [场景二：本地控制台看板、参数配置与 PNG 分享图](#场景二本地控制台看板参数配置与-png-分享图)
- [场景三：多台电脑统计导出与去重合并](#场景三多台电脑统计导出与去重合并)
- [5 个核心 MCP 工具一览](#5-个核心-mcp-工具一览)
- [常用 CLI 命令](#常用-cli-命令)
- [安全边界与隐私说明](#安全边界与隐私说明)

## 场景一：在 AI 编程助手中日常自动化与接管浏览器

接入后直接用自然语言下达网页任务即可（可在控制台切换「托管浏览器」或「Chrome 伴侣扩展」模式，后者直接复用你当前日常 Chrome 的登录态与标签页），例如：

- “打开中台后台，帮我把这 5 个表单项填好并保存，顺便看看有没有报错提示”
- “用 Edge 打开这个测试页，检查一下当前表单里所有字段的值和按钮状态”
- “截取页面里销售趋势图表的局部截图，帮我看看有没有样式错位”
- “连我本机 9222 端口的浏览器，帮我点开导出按钮”

## 场景二：本地控制台看板、参数配置与 PNG 分享图

运行 `airbrowse start`（或双击桌面 **AirBrowse Console** 图标）即可打开本地控制台：

- **收益看板**：实时滚动查看累计节省 Tokens、成本压缩双漏斗、15/30 天载荷拦截趋势、单次蒸馏健康度与多维排行，点击「导出分享图」可一键生成不含密钥与敏感信息的脱敏 PNG 报告；
- **参数配置**：切换 Google Gemini / System One / 自部署判断端点、切换托管浏览器或伴侣扩展模式、在线测试连通性、调整蒸馏上限与置信度阈值，保存后立即生效；
- **桌面快捷方式**：运行 `airbrowse start` 时会自动创建（也可在「系统设置」中随时重新创建），以后双击图标即可打开无地址栏独立窗口。

<p align="center">
  <img src="../assets/screenshots/settings-grid.zh-CN.png" width="880" alt="AirBrowse 可视化参数配置：判断模型、浏览器登录态、隐私统计与滑块调优">
</p>

## 场景三：多台电脑统计导出与去重合并

在公司电脑和个人电脑上同时使用 AirBrowse 时，可以在「系统设置 → 多设备统计导出与合并」或通过命令行把两台设备的收益记录无缝合在一起：

```bash
airbrowse stats export ./office-events.jsonl
airbrowse stats import ./office-events.jsonl --mode append
```

## 5 个核心 MCP 工具一览

| 工具名 | 职责 |
| ------ | ---- |
| `browser_open` | 打开 URL 或复用标签页（支持可选 `browser` / `cdpUrl` 动态切换浏览器），仅返回轻量元信息 |
| `browser_act` | 单步语义或精确动作（`click` / `fill` / `select` / `check` / `press` / `scroll` / `wait` / `upload`；支持 `dryRun` 只定位不执行） |
| `browser_run_steps` | 多步轮次压缩执行，主 AI 1 轮完成多步流程，返回精简回执与页面 Toast/报错反馈，遇歧义或失败立刻存疑交回 |
| `browser_read` | 按需局部读取正文、结构化表格、表单状态（`mode: "form"`，密码自动脱敏）、紧凑诊断视图或局部/视口截图（`mode: "screenshot"`） |
| `browser_session` | 会话与标签页管理（`list` / `select` / `close` / `reset` / `status`） |

## 常用 CLI 命令

```bash
airbrowse init                               # 启动 4 步交互式初始化向导（语言、模式、密钥、一键接入客户端）
airbrowse init --non-interactive             # 非交互模式，直接输出可复制的 MCP 配置片段
airbrowse start                              # 创建桌面快捷方式并打开独立窗口控制台
airbrowse start --no-open                    # 仅创建或刷新桌面快捷方式
airbrowse doctor --live                      # 体检本机浏览器、配置与判断模型连通性（免密钥模式自动跳过 API 探测）
airbrowse stats                              # 在终端打印本地省 Token 与轮次汇总
```

## 安全边界与隐私说明

- **防误点护栏**：所有点击与提交均可指定 `dryRun: true` 仅定位不执行；遇到同名歧义、元素过期、禁用态或预期验证未达时立刻**存疑交回**，绝不猜测点击。
- **本地统计零隐私落盘**：本地收益统计只记录纯数值指标与脱敏主机名，绝不落盘网页正文、表单内容、密码或 Cookie；`browser_read(mode="form")` 读取密码框时自动脱敏；伴侣扩展仅通过 `127.0.0.1` 本地通信，零云端上报。
- **模型提供方提示**：Google AI Studio 免费层默认可能将输入用于其产品改进；操作敏感内部系统时，建议切换付费层、关闭第三层走纯本地免密钥模式，或接入本地 / 自部署判断端点。
