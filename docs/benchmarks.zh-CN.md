<p><a href="../README.zh-CN.md">← 返回 AirBrowse 中文主文档</a></p>

# 实测数据与可复现基准

## 1. 真实业务任务实测记录（222 次调用 / 389 步操作）

> 以下数据**并非模拟脚本或人工构造的测试用例**，而是作者在真实日常开发与业务操作中（覆盖 10+ 真实站点），由 AirBrowse 本地统计模块自然累积记录的完整数据。

- **运行环境**：AirBrowse `v0.1.0` · 桌面版 Codex（主 AI：`GPT 6.1 sol`）· 判断小模型：`google/gemini-decision-1` · Windows 10 · Google Chrome
- **真实业务场景**：
  1. **公开站点发布与长表单自动填报**：在真实的外部产品发布与报名站点（Product Hunt、SaaSHub、Runware、Daytona 等）中，由 AI 自主识别页面结构、逐项填写多字段信息并完成提交校验。
  2. **中台与业务应用联调配置**：在前后端及中台联调过程中，由 AI 结合当前代码与联调上下文，自主操作高密度企业中台管理后台，完成多组业务参数的查询、修改、新增与保存验证。

| 指标 | 传统逐轮整页基线 | AirBrowse 实测 | 压缩效果 |
| ---- | ---------------- | -------------- | -------- |
| 进入主 AI 的网页载荷 | 36.74 MB（~9.63M tokens） | **353.4 KB（~0.09M tokens）** | **-99.1%** |
| 多步轮次压缩（`browser_run_steps`） | 213 轮 | **59 轮** | **-72.3%（省 154 轮）** |
| 确定性直通（零 AI）步数 | 0 步 | **232 / 389 步（59.6%）** | 0 判断模型消耗 |
| 判断小模型平均蒸馏输入 | — | **1,080 tokens / 次** | 远低于 3,500 安全线 |
| 判断小模型累计估算花费 | — | **$0.0168**（156 次请求） | 仅占免费层单日 1.56% 额度 |

<p align="center">
  <img src="../assets/screenshots/dashboard-overview.zh-CN.png" width="880" alt="AirBrowse 本地控制台收益看板与成本压缩双漏斗">
</p>

<p align="center">
  <img src="../assets/screenshots/dashboard-details.zh-CN.png" width="880" alt="AirBrowse 判断调用 Token 分布、执行分流占比与多维下钻排行">
</p>

## 2. 公开可复现本地业务基准（20 个独立仿真任务）

在 macOS 宿主机（Node.js v24、本机 Chrome、直连 `google/gemini-decision-1`，运行 `pnpm run benchmark`）上实测 20 个覆盖多步表单、10 行同名表、Modal-First 弹窗、无语义 SPA、同源 `iframe`、165+ 控件高密度页与存疑交回边界的独立任务：

| 指标 | 传统整页快照基线 | AirBrowse（`gemini-decision-1`） | 变化 |
| ---- | ---------------- | ---------------------------------- | ---- |
| 任务通过率 | — | **20 / 20（100%）** | **0 次误点** |
| 主 AI 交互轮次 | 39 轮 | **21 轮** | **-46.2%** |
| 传给主 AI 的页面载荷 | 279.3 KB | **13.5 KB** | **-95.2%** |
| 确定性直通（零 AI）占比 | 0% | **77.8%（28/36 步）** | 0 判断 Token |
| 判断小模型真实消耗 | — | **8 次 / 13,228 input tokens** | 均值 1,654 tokens（估算 $0.0013） |

> 口径说明：载荷压缩率统计的是浏览器工具回传给主 AI 的上下文字节/估算 Token 体积，不代表包含全部代码对话历史在内的主 AI 总账单压缩比例（总账单还受对话长度与 Prompt Caching 策略影响）。本地基准可使用以下命令一键复现：
>
> ```bash
> GEMINI_API_KEY="your-key" pnpm run benchmark
> ```
