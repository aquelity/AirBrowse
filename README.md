<p align="center"><img src="assets/logo.svg" width="84" alt="AirBrowse"></p>

<h1 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/project-title.dark.svg"><img src="assets/project-title.svg" width="360" alt="AirBrowse"></picture></h1>

<p align="center"><strong>Faster, Cheaper Browser Automation MCP for AI Agents</strong></p>

<p align="center">English | <a href="README.zh-CN.md">简体中文</a></p>

<p align="center">
  <a href="LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/License-Apache--2.0-0F766E"></a>
  <img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-%3E%3D20-16A34A">
  <img alt="Protocol MCP" src="https://img.shields.io/badge/Protocol-MCP-2563EB">
  <img alt="Languages EN | ZH-CN" src="https://img.shields.io/badge/Languages-EN%20%7C%20ZH--CN-16A34A">
  <img alt="Aquelity Open-Source AI Tools" src="https://img.shields.io/badge/Aquelity-AI%20Tools-EA580C">
  <a href="https://x.com/AquelityTech"><img alt="X · @AquelityTech" src="https://img.shields.io/badge/X-%40AquelityTech-111827?logo=x&amp;logoColor=white"></a>
</p>

<p align="center">Aquelity Open-Source AI Tooling</p>

<p align="center">Author: Brooks, Founder of <a href="https://aquelity.com">Aquelity</a>.</p>

<p align="center"><strong>Helping more people try AI, learn to harness it, and get lasting value from it.</strong></p>

> **AirBrowse** is a faster, cheaper browser automation MCP built for AI agents — using **local DOM distillation, deterministic fast-paths, and multi-step chaining** to filter **99%** of page noise and cut **70%+** of turns in multi-step flows (with a **zero-output decision AI** as a low-cost fallback for complex cases), slashing browser context tokens by **95%+** vs. raw page snapshots for faster, cheaper, context-safe runs.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/hero-impact.dark.svg">
    <img src="assets/hero-impact.svg" width="880" alt="AirBrowse Context Compression: 95%+ browser context token reduction vs. raw page snapshots, 99% page noise filtered, 70%+ fewer turns in multi-step flows">
  </picture>
</p>


## Contents

- [3-Minute Quickstart](#3-minute-quickstart)
- [Typical Example: Filling a 10-Field Admin Form](#typical-example-filling-a-10-field-admin-form)
- [Who Is This For](#who-is-this-for)
- [Why You Need AirBrowse](#why-you-need-airbrowse)
- [How It Compares](#how-it-compares)
- [Key Highlights](#key-highlights)
- [Measured Results](#measured-results)
- [Installation](#installation)
- [Usage](#usage)
- [Safety Boundaries & Privacy](#safety-boundaries--privacy)
- [Related Projects](#related-projects)
- [Feedback and Contributions](#feedback-and-contributions)
- [License](#license)
- [About Aquelity](#about-aquelity)


## 3-Minute Quickstart

AirBrowse automatically detects and reuses your local Chrome or Edge installation (no 300MB browser download on first run). All API keys and browser preferences live in `~/.airbrowse/config.json`, so you never put plaintext keys in client MCP configs.

1. **Optional (Recommended): Get a free Decision AI API key in 1 minute** ([Google AI Studio](https://aistudio.google.com/app/apikey), no credit card required, 10,000 free requests/day — see [Prerequisite](#prerequisite-optional-decision-ai-api-key-recommended-1-min) below). Want to try it with **zero API key** first? Simply toggle off Layer-3 Decision AI during setup to run in **2-layer Zero-Key mode** (local DOM noise filtering + multi-step turn compression stay active).
2. **Create the desktop icon and open the visual console** (or run the interactive CLI wizard via `npx -y @aquelity/airbrowse@latest init`):

```bash
npx -y @aquelity/airbrowse@latest start
```

Once the console opens (or double-click the **AirBrowse Console** desktop icon anytime), paste your API key in **Parameters** (or switch off Decision AI for Zero-Key mode), then open **MCP Setup** and **click One-Click Install for Claude Code, Codex, or Cursor** (which also optionally writes global guidance rules).

3. **Run web tasks normally** and inspect real-time saved tokens, **Cost Compression Funnels**, and free-tier quota usage in the console.


## Typical Example: Filling a 10-Field Admin Form

Suppose you are debugging an enterprise admin panel in Claude Code or Codex and ask your agent to open a page, fill 8 fields, upload 1 image, and submit:

| Stage | Raw Snapshot Browser MCP | AirBrowse |
| ----- | -------------------------- | --------- |
| Open page & locate controls | Returns full accessibility tree per step (20K–50K tokens) | Keeps full DOM internal; 3-stage local distillation to 1,000–3,500 tokens |
| Execute 10 form actions | 10 main-LLM round-trips, replaying prior full snapshots each turn | Batched into **1 `browser_run_steps` turn**; unique controls run with 0 AI calls |
| Payload returned to main LLM | Hundreds of thousands of noisy tokens, triggering early compaction | A few hundred bytes of compact receipts + URL changes / toast feedback |
| Disabled or duplicate buttons | Often misclicks or hangs 8–30s waiting for timeout | ~350ms preflight fail-fast or ambiguity early-stop, returning exact state |


## Who Is This For

Best suited for:

- Developers and teams automating web workflows, enterprise admin consoles, complex forms, and SaaS apps inside Claude Code, Codex, Cursor, or Windsurf
- Users frustrated by traditional browser MCP snapshots burning token budgets, slowing down agents, or crowding out codebase context
- Anyone who wants a zero-dependency local dashboard to track real token savings and merge telemetry across multiple machines

Not designed for:

- Pixel-level visual regression testing, Canvas / WebGL games, or deep frontend performance profiling (better served by vision agents or Chrome DevTools)
- High-scale anti-bot scraping or headless crawling farms


## Why You Need AirBrowse

When AI agents automate real web apps, traditional browser MCPs create two hidden cost multipliers:

1. **Snowballing context noise**: Dense admin panels and modern SaaS pages easily emit 20K–50K tokens per snapshot. Across multi-step conversations, tool outputs replay on every subsequent turn, consuming hundreds of thousands of tokens and forcing early context compaction that drops your original code and task requirements.
2. **High-frequency LLM round-trip tax**: Even when a page returns little data, clicking one button per turn forces an expensive main LLM—often already carrying tens of thousands of tokens of codebase context—to re-read the entire history and emit reasoning tokens on every click.

**AirBrowse eliminates both with two-layer cost compression**:

- **Layer 1 — Context Noise Filtering (-99% payload)**: Keeps raw DOM snapshots inside the tool, distills interactive candidates locally to **1,500–3,500 tokens**, delegates semantic selection to a zero-output decision model (Google Gemini Decision 1 or JEV / System One), and returns only a few hundred bytes of compact receipts and page feedback to your main LLM.
- **Layer 2 — Multi-Step Turn Reduction (70%+ fewer turns in multi-step flows)**: Chains multi-step form fills, clicks, uploads, waits, and checks into a single `browser_run_steps` turn. Deterministic matches run with **0 AI calls**, dramatically cutting latency and main-LLM invocation costs.


## How It Compares

| Tool | Primary Focus | Context & Cost Profile | How AirBrowse Differs |
| ---- | ------------- | ---------------------- | --------------------- |
| Playwright MCP | Fine-grained atomic browser tools | Returns full accessibility trees per step; bloats long sessions | Keeps full DOM internal; local distiller + decision AI cuts 95%–99% of raw page payload |
| Chrome DevTools MCP | Browser debugging, network & profiling | Heavy tool schemas and verbose inspection payloads | Focused on web actions & forms with 5 compact tools (~1k schema tokens) |
| Vision / Computer Use | Screenshot-driven UI control | High latency and high token cost per screenshot | Structured DOM distillation + deterministic fast-path at millisecond speed |
| **AirBrowse** | **Low-context, deterministic web automation** | **99% noise filtered + 70%+ multi-step turn reduction** | **Fast, cheap, safe early-stop, plus built-in local savings console** |

### I already use Playwright MCP — why add AirBrowse?

Playwright MCP is reliable for occasional page inspection or low-level debugging, but multi-step forms, dense admin panels, and long coding sessions quickly hit context bloat.

AirBrowse is powered by `playwright-core` under the hood and coexists cleanly with Playwright MCP: let AirBrowse handle everyday web automation with 95%+ smaller browser context payloads vs. raw page snapshots, and fall back to debugging tools only when you truly need full DOM/DevTools inspection.


## Key Highlights

- **Optional Layer-3 Decision AI (Zero-Key Ready)**: Works out of the box even without an API key — disable Decision AI to run in **2-layer Zero-Key mode** (local DOM noise filtering + multi-step turn compression, handing ambiguous steps cleanly back to your main agent), or enable Decision AI (recommended) for automatic semantic fallback on complex pages.
- **Dual Native Decision Protocols (Free-Tier Friendly)**: Native Google Gemini Decision 1 support (free tier: 10,000 RPD, 50,000 TPM, 0 output tokens) plus native TypeSafe JEV / System One support (OpenRouter & local LM Studio).
- **3-Stage DOM Distillation + 0-AI Deterministic Fast-Path**: Uniquely matched controls (with CN/EN action-verb stripping) execute directly with zero API calls; complex pages stay cleanly inside the ≤ 3,500-token guard.
- **Bounded Multi-Step Chains & Safety Guards**: Batch fill, click, select, upload, and bounded waits in one `browser_run_steps` turn; includes ~350ms direct-selector preflight checks, toast/alert `pageFeedback` receipts, and immediate early-stop on ambiguity or verification failure.
- **On-Demand Browser Switching**: Auto-detects local Chrome/Edge by default with persistent login profiles, and supports switching browsers (`browser: "chrome" | "msedge" | "chromium"`) or attaching to an explicit `cdpUrl` directly from natural-language agent instructions, with isolated per-browser profile directories.
- **Zero-Dependency Local Console (`airbrowse start`)**: Light & dark themes, live rolling saved-tokens hero card, **Cost Compression Funnels**, daily trends, sanitized PNG share-card export, visual parameter configuration, and one-click MCP snippets.
- **Multi-Device Telemetry Merge & Desktop Shortcut**: Export and deduplicate-merge JSONL metrics across machines (numeric counters & hostnames only — never page bodies, passwords, or cookies); create a standalone app-window desktop icon automatically with `airbrowse start`.


## Measured Results

### 1. Real-World Production Telemetry (222 Calls / 389 Steps)

> These numbers are **not from synthetic test scripts or staged benchmarks** — they were passively recorded by AirBrowse's local telemetry during real, day-to-day engineering and operational tasks across 10+ live websites.

- **Environment**: AirBrowse `v0.1.0` · Codex Desktop (Main LLM: `GPT 6.1 sol`) · Decision AI: `google/gemini-decision-1` · Windows 10 · Google Chrome
- **Real-World Tasks**:
  1. **Public Web Launch & Form Submissions**: Having the agent inspect live external listing/registration pages (Product Hunt, SaaSHub, Runware, Daytona, etc.), fill multi-field forms accurately, and verify submission status.
  2. **Admin Console Configuration During Integration**: Having the agent autonomously navigate a dense enterprise admin panel during live app-to-backend integration, updating and verifying multiple parameter configurations based on the active debugging context.

| Metric | Traditional Step-by-Step Baseline | AirBrowse Measured | Reduction |
| ------ | --------------------------------- | ------------------ | --------- |
| Browser payload sent to main LLM | 36.74 MB (~9.63M tokens) | **353.4 KB (~0.09M tokens)** | **-99.1%** |
| Multi-step turn reduction (`browser_run_steps`) | 213 turns | **59 turns** | **-72.3% (154 saved)** |
| Deterministic 0-AI fast-path steps | 0 steps | **232 / 389 steps (59.6%)** | 0 decision tokens |
| Avg decision distill input | — | **1,080 tokens / call** | Well under 3,500 guard |
| Est. cumulative decision cost | — | **$0.0168** (156 requests) | 1.56% of daily free tier |

<p align="center">
  <img src="assets/screenshots/dashboard-overview.png" width="880" alt="AirBrowse Local Console Dashboard and Cost Compression Funnels">
</p>

<p align="center">
  <img src="assets/screenshots/dashboard-details.png" width="880" alt="AirBrowse Decision Token Distribution, Execution Split and Breakdown Ranking">
</p>

### 2. Reproducible Local Benchmark (20 Independent Tasks)

Measured on macOS (Node.js v24, local Chrome, `google/gemini-decision-1` via `pnpm run benchmark`) across 20 tasks covering multi-step forms, 10-row duplicate tables, Modal-First dialogs, non-semantic SPAs, same-origin iframes, 165+ control pages, and safety-guard checks:

| Metric | Traditional Snapshot Baseline | AirBrowse (`gemini-decision-1`) | Change |
| ------ | ----------------------------- | ------------------------------- | ------ |
| Task pass rate | — | **20 / 20 (100%)** | **0 misclicks** |
| Main LLM turns | 39 turns | **21 turns** | **-46.2%** |
| Payload returned to main LLM | 279.3 KB | **13.5 KB** | **-95.2%** |
| Deterministic 0-AI share | 0% | **77.8% (28/36 steps)** | 0 decision tokens |
| Decision model usage | — | **8 calls / 13,228 input tokens** | Avg 1,654 tokens (~$0.0013) |

> Methodology note: Payload reduction measures bytes/estimated tokens returned by browser tools to the main LLM and does not equate to total session bill reduction (which also depends on chat history length and prompt caching). Reproduce locally with `GEMINI_API_KEY="..." pnpm run benchmark`.


## Installation

Requirements: **Node.js >= 20** and local Google Chrome or Microsoft Edge (Playwright Chromium also supported).

### Prerequisite: Optional Decision AI API Key (Recommended, 1 min)

Routine unique controls run via AirBrowse's **0-AI deterministic fast-path**, while complex semantic pages benefit from a lightweight **zero-output Decision AI** as a low-cost fallback (**enabled by default**). If you prefer not to configure a key right now, you can disable Layer-3 Decision AI in `airbrowse init` or the console to run in **2-layer Zero-Key mode** immediately. Otherwise, pick either natively supported provider:

| Decision Provider | Where to Get a Key | Signup Conditions & Steps | Free Tier / Pricing & Limits |
| ----------------- | ------------------ | ------------------------- | ---------------------------- |
| **Google Gemini Decision 1** (Recommended) | [Google AI Studio API Key](https://aistudio.google.com/app/apikey) ([Docs](https://aistudio.google.com/docs/api-key)) | Free with any Google account (**no credit card required**) → click **Create API key** | Free tier: **10,000 RPD**, **50,000 TPM**, **0 output tokens**. Note: free-tier inputs may be used by Google to improve products (use a paid tier or local model for sensitive internal apps); some regions require an HTTP proxy in Parameters |
| **TypeSafe JEV / System One** | [TypeSafe Console](https://console.typesafe.ai) ([Quickstart](https://docs.typesafe.ai/introduction/quickstart)) | Sign in with Google or email → **Settings → API keys** | ~**$0.042 / 1M input tokens**, **0 output cost**; also works via **OpenRouter** or completely offline via local **LM Studio** (zero data leaves your machine) |

Choose whichever of the **3 installation paths** fits your workflow:

### Option 1: Desktop Shortcut + Visual Console One-Click Setup (Recommended)

Best if you prefer visual key management, live token-savings charts, and one-click client registration without hand-editing JSON/TOML:

```bash
# Create the desktop icon and open the standalone console (macOS / Windows / Linux)
npx -y @aquelity/airbrowse@latest start
```

1. Wait for the console window to open (or double-click **AirBrowse Console** on your desktop anytime).
2. Paste your Decision AI key in **Parameters → Decision Provider & API Key**, click **Test Connection**, and save.
3. Open the **MCP Setup** tab:
   - **One-Click Install**: Supports **Claude Code, Codex, and Cursor**. Keep **Also append global guidance rules (`CLAUDE.md` / `AGENTS.md`)** enabled and click **One-Click Install** (automatically saves a `.airbrowse.bak` backup before editing).
   - **Manual Fallback**: Copyable CLI, TOML, JSON, and rule snippets are right below on the same page.

### Option 2: Pure CLI Interactive Setup

Best for terminal-first workflows — run the 4-step interactive wizard (choose language → enable/disable Layer-3 Decision AI → optional API key → one-click install for Claude Code / Codex / Cursor):

```bash
npx -y @aquelity/airbrowse@latest init
```

Or register manually via CLI / config files:

```bash
# Claude Code
claude mcp add airbrowse -- npx -y @aquelity/airbrowse

# Codex (CLI one-liner)
codex mcp add airbrowse -- npx -y @aquelity/airbrowse
```

Config file snippets:

- **Codex** (`~/.codex/config.toml`):

```toml
[mcp_servers.airbrowse]
command = "npx"
args = ["-y", "@aquelity/airbrowse"]
```

- **Cursor / Windsurf** (Generic MCP JSON):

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

- **Final Step (Manual Guidance Rules)**: Paste the [Global / Project Guidance Rules](#global--project-guidance-rules-claudemd--agentsmd) below into `~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`, or your project's `CLAUDE.md` / `AGENTS.md`.

<details>
<summary>Optional pnpm commands</summary>

```bash
pnpm dlx @aquelity/airbrowse@latest start
```

</details>

### Option 3: Build from Source (Pure Manual)

Best for local development, auditing, or custom builds:

```bash
git clone https://github.com/aquelity/AirBrowse.git
cd AirBrowse
pnpm install
pnpm build

# Launch console to save your key (or edit ~/.airbrowse/config.json manually)
node dist/index.js start
```

Register the absolute path to `dist/index.js` manually (replace `/path/to/AirBrowse` with your actual path):

```bash
# Claude Code
claude mcp add airbrowse -- node /path/to/AirBrowse/dist/index.js

# Codex
codex mcp add airbrowse -- node /path/to/AirBrowse/dist/index.js
```

Or add directly to JSON / TOML:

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

Then manually paste the [Global / Project Guidance Rules](#global--project-guidance-rules-claudemd--agentsmd) below into your global or project rule file.

### Global / Project Guidance Rules (`CLAUDE.md` / `AGENTS.md`)

Regardless of installation method, adding these lines to your global rule file (`~/.claude/CLAUDE.md` for Claude Code, `~/.codex/AGENTS.md` for Codex) or project `CLAUDE.md` / `AGENTS.md` ensures your agent prefers AirBrowse and batches multi-step flows (Option 1 can write this automatically with one click):

```markdown
## Browser Automation Rules (AirBrowse)
- Prefer AirBrowse MCP (`browser_open` / `browser_run_steps` / `browser_read`) for web automation and UI verification.
- Batch multi-step form fills and clicks into a single `browser_run_steps` call to minimize LLM round-trips.
- Call `browser_read` only when you need to inspect specific form values or page text.
```


## Usage

### Scenario 1: Everyday Web Automation & On-Demand Browser Switching

Give natural-language instructions directly in your AI coding agent:

- "Open the admin panel, fill out these 5 fields, save, and tell me if any validation toast pops up."
- "Open this staging URL in Edge and inspect all current form field values and button states."
- "Connect to my local browser on port 9222 and trigger the CSV export."

If you have multiple browser tools installed, paste these lines into your project's `AGENTS.md` or `CLAUDE.md`:

```markdown
## Browser Automation Rules
- Prefer AirBrowse MCP (`browser_open` / `browser_run_steps` / `browser_read`) for web automation and UI verification.
- Batch multi-step form fills and clicks into a single `browser_run_steps` call to minimize LLM round-trips.
- Call `browser_read` only when you need to inspect specific form values or page text.
```

### Scenario 2: Local Console Dashboard, Parameters & PNG Share Card

Run `airbrowse start` (or double-click the **AirBrowse Console** desktop icon):

- **Dashboard**: Track live saved tokens, Cost Compression Funnels, 15/30-day trends, distill token health, and breakdown rankings; export a sanitized PNG savings card with one click.
- **Parameters**: Switch between Google Gemini and System One providers, test live API connectivity, and fine-tune distill caps or confidence thresholds with instant persistence.
- **Desktop Shortcut**: Created automatically by `airbrowse start` (or click **Create Desktop Icon** in **System** anytime).

<p align="center">
  <img src="assets/screenshots/settings-grid.png" width="880" alt="AirBrowse Visual Parameters Console: Provider, Browser Session, Privacy and Tuning">
</p>

### Scenario 3: Multi-Device Telemetry Export & Merge

Combine savings telemetry across work and personal machines via **System → Multi-Device Export & Merge** or CLI:

```bash
airbrowse stats export ./office-events.jsonl
airbrowse stats import ./office-events.jsonl --mode append
```

### Reference: 5 Compact MCP Tools & CLI

| Tool | Responsibility |
| ---- | -------------- |
| `browser_open` | Open or reuse a tab (optionally specify `browser` or `cdpUrl`); returns compact metadata only |
| `browser_act` | Execute a single semantic or selector action (`click` / `fill` / `select` / `check` / `press` / `scroll` / `wait` / `upload`; supports `dryRun`) |
| `browser_run_steps` | Execute a bounded multi-step flow in 1 main-LLM turn with compact receipts, toast/error feedback, and early-stop guards |
| `browser_read` | Read bounded text, structured tables, form states (`mode: "form"`, passwords masked), or diagnostic elements on demand |
| `browser_session` | List, select, reset, or close active browser tabs and sessions |

```bash
airbrowse init                               # Interactive 4-step CLI setup wizard (language, mode, key, one-click agent install)
airbrowse init --non-interactive             # Print copyable MCP snippets without prompts
airbrowse start                              # Create desktop shortcut & open standalone console
airbrowse start --no-open                    # Only create/refresh desktop shortcut
airbrowse doctor --live                      # Verify browser, config, and decision API connectivity (skips API check in Zero-Key mode)
airbrowse stats                              # Print local savings summary in terminal
```


## Safety Boundaries & Privacy

- **Anti-Misclick Guards**: Every action supports `dryRun: true` to locate without executing; ambiguity, stale targets, disabled elements, or failed verification checks stop immediately instead of guessing.
- **Zero-Content Local Telemetry**: Local telemetry records only numeric counters and hostnames — never page bodies, form values, passwords, or cookies; `browser_read(mode="form")` automatically masks password inputs.
- **Provider Privacy Note**: Google AI Studio's free tier may use inputs to improve Google's products. For sensitive internal systems, switch to a paid tier or a local LM Studio / System One model in Parameters.


## Related Projects

Aquelity builds open-source tools and practical methodologies for real-world AI collaboration — each works independently or together:

- **[Aquelity Website](https://aquelity.com)**: Explore all Aquelity AI tools, methodologies, and updates
- **[01 · AI Experience System](https://github.com/aquelity/AI-experience-system)**: Capture cross-project collaboration lessons, environment preferences, and troubleshooting know-how as evolvable file-based assets
- **[02 · Project Memory System](https://github.com/aquelity/project-memory-system)**: File-based project memory methodology that keeps architecture decisions, evolution history, and context boundaries intact across long-running AI sessions


## Feedback and Contributions

Please use [GitHub Issues](https://github.com/aquelity/AirBrowse/issues) to report bugs, share benchmark results, or suggest improvements. See [CONTRIBUTING.md](CONTRIBUTING.md) before opening pull requests, and [SECURITY.md](SECURITY.md) for vulnerability disclosure.


## License

Source code is licensed under the Apache License 2.0 — see [LICENSE](LICENSE).

"AirBrowse", "Aquelity", "淡泊湖科技", and related names, marks, and logos are excluded from the Apache-2.0 license — see [NOTICE](NOTICE).

Using this project does not imply official endorsement, sponsorship, or affiliation with Aquelity or Shanghai Danbohu Network Technology Co., Ltd.


## About Aquelity

Aquelity is a brand operated by Shanghai Danbohu Network Technology Co., Ltd. It focuses on the application of AI and lightweight software tools in real life and work scenarios, using software as a medium to bring warmth to everyday life through technology.

AirBrowse comes from real-world AI collaboration and heavy production web workflows, built to make browser automation lighter, faster, and far cheaper for every AI agent user.

<a href="https://x.com/AquelityTech"><img alt="X · @AquelityTech" src="https://img.shields.io/badge/X-%40AquelityTech-111827?logo=x&amp;logoColor=white"></a>
