# Privacy Policy

**Effective Date:** December 15, 2026  
**Project:** AirBrowse (`@aquelity/airbrowse` & AirBrowse Browser Extension)  
**Repository:** https://github.com/aquelity/AirBrowse

AirBrowse is an open-source (Apache 2.0), local-first browser MCP and browser extension. We do not operate any cloud relay, analytics service, or remote backend, and we do not collect, sell, or transmit your personal data.

## 1. Data Collection

**We do not collect any user data.**

- The AirBrowse browser extension communicates **exclusively** with the AirBrowse local server running on your own machine (`http://127.0.0.1/*` and `http://localhost/*`).
- No browsing history, page contents, cookies, credentials, screenshots, or usage metrics are ever sent to AirBrowse maintainers or any third-party servers by the extension.
- Local usage statistics (such as token and turn savings) are stored strictly on your local disk (`~/.airbrowse/metrics/events.jsonl`) and never leave your device.

## 2. Local Storage

The AirBrowse browser extension uses `chrome.storage.local` solely to store your local preferences on your device:

- Display language (`zh-CN` / `en`)
- Local bridge port (default `19384`) and local pairing token
- Global "Allow AI to use this browser" toggle state
- Onboarding completion state

This data is never synced to external servers and is removed automatically if you uninstall the extension or clear extension storage.

## 3. Browser Permissions

The AirBrowse extension requests only the minimum permissions required for local browser automation:

- **`debugger` (`chrome.debugger`)**: Used strictly to inspect distilled page structure and perform user-initiated AI browser actions (click, type, navigate, screenshot) on managed tabs while global AI control is enabled. You can stop control at any time via Chrome's native debugging banner or the extension popup.
- **`tabs`**: Used to open, switch, list, and close tabs managed during a local AI session and show the managed tab count in the popup.
- **`storage`**: Used only for `chrome.storage.local` preferences listed in Section 2.
- **Host permissions (`http://127.0.0.1/*`, `http://localhost/*`)**: Restricted solely to local loopback communication with your local AirBrowse server.

## 4. Optional User-Configured AI Providers (Local MCP Server)

If you enable Decision AI in your local AirBrowse MCP server using your own API key, your local MCP process (not the extension) sends distilled element summaries directly to the AI provider endpoint you configured (for example, your chosen cloud model API or a local model server). AirBrowse never proxies these requests. As documented in [SECURITY.md](./SECURITY.md), password inputs, masked secrets, OTP/CVV/payment values, and URL query/hash fragments are excluded from distilled candidates.

## 5. User Control & Data Deletion

- Pause AI browser control globally in one click inside the extension popup.
- Detach any managed tab immediately via the extension popup or Chrome's debugging banner.
- Delete all local data at any time by uninstalling the extension and removing `~/.airbrowse` on your machine.

## 6. Changes & Contact

Updates to this Privacy Policy will be published in this file in the public GitHub repository. If you have questions or privacy concerns, please open an issue at:  
https://github.com/aquelity/AirBrowse/issues

---

# 隐私政策（简体中文）

**生效日期：** 2026 年 12 月 15 日  
**适用产品：** AirBrowse（`@aquelity/airbrowse` 及 AirBrowse 浏览器扩展）  
**开源仓库：** https://github.com/aquelity/AirBrowse

AirBrowse 是一款基于 Apache 2.0 协议开源、纯本地优先运行的浏览器 MCP 与浏览器扩展。我们不运营任何云端中转、埋点统计或远程后台服务，不收集、不出售、也不向任何外部服务器上传你的个人数据。

## 1. 数据收集声明

**我们不收集任何用户数据。**

- AirBrowse 浏览器扩展**仅与你本机运行的 AirBrowse 本地服务通信**（`http://127.0.0.1/*` 与 `http://localhost/*`）。
- 扩展不会将任何浏览记录、网页内容、Cookie、账号凭据、截图或使用数据发送到 AirBrowse 维护者或任何第三方服务器。
- 本地统计数据（如节省的 tokens 与轮次）仅保存在你本机磁盘（`~/.airbrowse/metrics/events.jsonl`），不会离开你的设备。

## 2. 本地存储

AirBrowse 浏览器扩展仅使用 `chrome.storage.local` 在你本机保存必要偏好设置：

- 界面语言（`zh-CN` / `en`）
- 本地桥接端口（默认 `19384`）与本地配对 token
- 全局「允许 AI 控制此浏览器」开关状态
- 新手引导完成状态

以上数据不会同步至任何外部服务器，卸载扩展或清除扩展存储即可彻底删除。

## 3. 权限用途说明

- **`debugger`（`chrome.debugger`）**：仅在开启全局 AI 控制时，用于在你本机 AI 会话中提取本地 DOM 蒸馏结构并执行点击、输入、跳转、截图等操作。你可随时通过浏览器顶部原生提示条或扩展弹窗立即断开接管。
- **`tabs`**：用于在本地 AI 会话中新建、切换、查询和关闭受控标签页，并在扩展弹窗中展示当前受控标签页数量。
- **`storage`**：仅用于通过 `chrome.storage.local` 保存上述本地偏好设置。
- **主机权限（`http://127.0.0.1/*`、`http://localhost/*`）**：严格限定于本机回环地址，用于连接你本地运行的 AirBrowse 服务，不申请任何外部网站主机权限。

## 4. 用户自配 AI 服务商说明（本地 MCP 服务端）

如果你在本地 AirBrowse MCP 服务端中自行配置 API Key 并开启判断型 AI，本地 MCP 进程（而非浏览器扩展）会将蒸馏后的精简候选元素信息直接发送到你指定的模型接口（或本地模型服务），AirBrowse 不做任何中转。如 [SECURITY.md](./SECURITY.md) 所述，密码框、遮罩敏感输入、验证码/支付字段及 URL 查询参数与锚点均会被过滤。

## 5. 用户控制与数据删除

- 可在扩展弹窗内一键全局暂停 AI 浏览器控制。
- 可随时通过扩展弹窗或浏览器顶部调试提示条断开当前标签页接管。
- 卸载扩展并删除本机 `~/.airbrowse` 目录即可清除全部本地数据。

## 6. 政策更新与联系方式

本隐私政策的更新将直接发布于本开源仓库的 `PRIVACY.md`。如有任何隐私或合规问题，请通过 GitHub Issues 联系我们：  
https://github.com/aquelity/AirBrowse/issues
