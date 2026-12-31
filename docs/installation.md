<p><a href="../README.md">← Back to AirBrowse README</a></p>

# Installation & Setup Guide

Requirements: **Node.js >= 20** and a local installation of Google Chrome or Microsoft Edge (Playwright Chromium is also supported if neither is installed). All API keys, browser preferences, and tuning parameters are stored locally in `~/.airbrowse/config.json`—never in plaintext inside your MCP client config files.

## Contents

- [Prerequisite: Optional Decision Model Key (Recommended, 1 Min)](#prerequisite-optional-decision-model-key-recommended-1-min)
- [Option 1: Desktop Shortcut + Visual One-Click Setup (Recommended)](#option-1-desktop-shortcut--visual-one-click-setup-recommended)
- [Option 2: Interactive CLI Wizard / Manual Config](#option-2-interactive-cli-wizard--manual-config)
- [Option 3: Build from Source (Manual)](#option-3-build-from-source-manual)
- [Optional: Chrome Companion Extension (Drive Your Everyday Browser)](#optional-chrome-companion-extension-drive-your-everyday-browser)
- [Global / Project Agent Rules (CLAUDE.md / AGENTS.md)](#global--project-agent-rules-claudemd--agentsmd)

## Prerequisite: Optional Decision Model Key (Recommended, 1 Min)

Simple, unique controls automatically use AirBrowse's **Zero-AI Deterministic Fast-Path**. For complex semantics or duplicate controls, we recommend enabling a **zero-output decision model** as a low-cost fallback (**enabled by default**). If you prefer not to set up an API key yet, simply disable Layer 3 in `airbrowse init` or the Console to run in **pure local 2-layer keyless mode** (unmatched steps automatically trigger Ambiguity Handoff to your Main AI).

If you enable Layer 3, pick any one provider below:

| Decision Model Provider | Where to Get a Key | Setup Steps | Free Tier / Pricing & Notes |
| ----------------------- | ------------------ | ----------- | --------------------------- |
| **Google Gemini Decision 1** (Default) | [Google AI Studio API Key](https://aistudio.google.com/app/apikey) ([Docs](https://aistudio.google.com/docs/api-key)) | Sign in with a standard Google account (**no credit card required**) → click **Create API key** | Free tier offers **10,000 RPD**, **50,000 TPM**, **0 output tokens**; note that free-tier inputs may be used to improve Google products (use paid tier or a self-hosted endpoint for sensitive internal systems); configure HTTP proxy in Console if needed |
| **TypeSafe JEV / System One** | [TypeSafe Console](https://console.typesafe.ai) ([Quickstart](https://docs.typesafe.ai/introduction/quickstart)) | Sign in with Google or email → **Settings → API keys** | Pay-as-you-go at ~**$0.042 / 1M input tokens**, **$0 output cost** |
| **Local / Self-Hosted Compatible Endpoint** | Set custom `baseUrl` in Console **Settings** | Point to a local or intranet service compatible with `/v1/systemone` or `/decisions` | When `baseUrl` points to `127.0.0.1` / `localhost`, **no API key is required** and data never leaves your machine |

## Option 1: Desktop Shortcut + Visual One-Click Setup (Recommended)

Best if you want graphical key management, live token-savings dashboards, and zero hand-editing of JSON/TOML files:

```bash
# Creates a desktop shortcut and opens the standalone Console (macOS / Windows / Linux)
npx -y @aquelity/airbrowse@latest start
```

1. Wait for the local Console window to open (afterward, double-click the **AirBrowse Console** desktop shortcut anytime).
2. In **Settings → Decision Model & API Key**, paste your key and click **Test Connection** to save (or toggle Layer 3 off for keyless mode).
3. Switch to the **MCP Setup** tab:
   - **One-Click Install**: Supports **Claude Code, Codex, and Cursor**. Check **Also write global guidance rules (`CLAUDE.md` / `AGENTS.md`)** and click install (an `.airbrowse.bak` backup is created automatically before any edit).
   - **Manual Snippets**: Copy-ready config snippets and rules are also provided on the same page.

<details>
<summary>Alternative command with pnpm</summary>

```bash
pnpm dlx @aquelity/airbrowse@latest start
```

</details>

## Option 2: Interactive CLI Wizard / Manual Config

Best for terminal-first workflows—a single command launches a 4-step interactive wizard (language → enable/disable Layer 3 → API key if enabled → one-click register for Claude Code / Codex / Cursor):

```bash
npx -y @aquelity/airbrowse@latest init
```

Or register manually via CLI:

```bash
# Claude Code
claude mcp add airbrowse -- npx -y @aquelity/airbrowse

# Codex
codex mcp add airbrowse -- npx -y @aquelity/airbrowse
```

Or add the config snippet manually:

- **Codex** (append to `~/.codex/config.toml`):

```toml
[mcp_servers.airbrowse]
command = "npx"
args = ["-y", "@aquelity/airbrowse"]
```

- **Cursor / Windsurf / Generic MCP JSON**:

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

After manual registration, add the [Global / Project Agent Rules](#global--project-agent-rules-claudemd--agentsmd) below to your rule file.

## Option 3: Build from Source (Manual)

Best for contributors, code audits, or offline environments:

```bash
git clone https://github.com/aquelity/AirBrowse.git
cd AirBrowse
pnpm install
pnpm build

# Launch the local Console to configure keys (or edit ~/.airbrowse/config.json)
node dist/index.js start
```

Register the built entrypoint using your absolute path (replace `/path/to/AirBrowse`):

```bash
# Claude Code
claude mcp add airbrowse -- node /path/to/AirBrowse/dist/index.js

# Codex
codex mcp add airbrowse -- node /path/to/AirBrowse/dist/index.js
```

Or in JSON config:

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

## Optional: Chrome Companion Extension (Drive Your Everyday Browser)

In addition to the default Managed Browser mode and `cdpUrl`, AirBrowse supports a **100% local Companion Extension mode** (communicating strictly over `127.0.0.1:19384`, zero cloud, minimal MV3 permissions) so you can drive your everyday logged-in Chrome tabs without opening a remote debugging port:

1. Open `airbrowse start` → **Settings** → switch Browser Mode to **Companion Extension**.
2. **Recommended**: Install in one click from the **[Chrome Web Store](https://chromewebstore.google.com/detail/airbrowse/fojleenmhgdfgedfbiagcloakghpojng)** or **[Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/cfndcoeekgfipjlckgffaaplfjbcpfpa)**. *(Fallback if stores are unreachable: unzip the extension package from the Console or GitHub Releases—or run `pnpm run pack:extension` when building from source—open `chrome://extensions/` or `edge://extensions/`, enable **Developer mode**, and click **Load unpacked** to select the folder.)*
3. Click the AirBrowse toolbar icon to verify it shows connected to the local bridge, then use AirBrowse directly on your open tabs.

## Global / Project Agent Rules (`CLAUDE.md` / `AGENTS.md`)

When your coding agent has multiple browser MCPs installed, add these rules to your global rule file (Claude Code: `~/.claude/CLAUDE.md`, Codex: `~/.codex/AGENTS.md`) or project root `CLAUDE.md` / `AGENTS.md` (written automatically if checked during Option 1):

```markdown
## Browser Automation Rules (AirBrowse)
- Prefer AirBrowse MCP (`browser_open` / `browser_run_steps` / `browser_read`) for web automation and debugging.
- Batch multi-step form fills and consecutive clicks into a single `browser_run_steps` call to minimize Main AI round-trips.
- Call `browser_read` (including `mode: "screenshot"` for visual checks) only on demand when inspecting form values, page text, or specific charts—avoid pulling full pages repeatedly.
```
