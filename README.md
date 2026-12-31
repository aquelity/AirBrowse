<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme-hero-logo.dark.svg">
    <img src="assets/readme-hero-logo.svg" width="340" alt="AirBrowse — Low-Token Browser MCP">
  </picture>
</p>

<p align="center"><strong>Faster, lower-cost browser automation MCP built for AI Agents</strong></p>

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

<p align="center">Author: Brooks, Founder of <a href="https://aquelity.com">Aquelity</a> / <a href="https://danbohu.com">Danbohu Tech</a>.</p>

<p align="center"><strong>Helping more people try, master, and benefit from AI</strong></p>

> **AirBrowse** is a low-token browser automation MCP built for AI Agents. Powered by **Local DOM Distillation, Multi-Step Round Compression, and a Zero-AI Deterministic Fast-Path**, it filters **99%** of irrelevant page payload and cuts multi-step agent round-trips by **70%+**, falling back to a **zero-output decision model** only on ambiguous controls. Compared to feeding raw page snapshots, it cuts browser context tokens by **95%+**—faster, cheaper, and without blowing up your context window.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/hero-impact.dark.svg">
    <img src="assets/hero-impact.svg" width="880" alt="AirBrowse measured impact: 95%+ browser context tokens saved, 99% irrelevant DOM payload filtered, 70%+ multi-step round-trips cut">
  </picture>
</p>


## Contents

- [3-Minute Quickstart](#3-minute-quickstart)
- [How It Works](#how-it-works)
- [Real-World Results](#real-world-results)
- [Comparison with Common Tools](#comparison-with-common-tools)
- [Who It Is For](#who-it-is-for)
- [Release Milestones](#release-milestones)
- [Documentation](#documentation)
- [Related Projects](#related-projects)
- [Feedback & Contributing](#feedback--contributing)
- [License](#license)
- [About Aquelity](#about-aquelity)


## 3-Minute Quickstart

AirBrowse supports two 100% local modes: it auto-detects and reuses your local Chrome/Edge, or connects through the **100% local Chrome Extension** to work directly inside your everyday logged-in tabs—no 300 MB browser download required, and ready out of the box in pure local 2-layer keyless mode.

```bash
npx -y @aquelity/airbrowse@latest start
```

1. **Open the local Console**: Creates a desktop **AirBrowse Console** shortcut and launches a standalone window.
2. **Pick a mode & connect in one click**: Switch between **Managed Browser** and **Extension Mode** (127.0.0.1 local loopback only, install from the [Chrome Web Store](https://chromewebstore.google.com/detail/airbrowse/fojleenmhgdfgedfbiagcloakghpojng) or [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/cfndcoeekgfipjlckgffaaplfjbcpfpa) or load locally as fallback, live token savings in the popup, global pause & instant tab detach); paste a free decision model API key in **Settings** (or run keyless), then open **MCP Setup** to connect **Claude Code, Codex, Cursor, Windsurf, Cline, Roo Code, and VS Code Copilot** in one click.
3. **Run real browser tasks**: Ask your AI to read pages, fill forms, debug dashboards, or capture targeted crops (`browser_read(mode="screenshot")`), and watch tokens saved live in the Console or extension popup.

> Need the terminal wizard (`airbrowse init`), manual JSON/TOML configs, source builds, Chrome extension setup, or free API key instructions? See the **[Installation & Setup Guide](docs/installation.md)**.


## How It Works

Traditional browser MCPs carry two hidden bills: **full-page DOM snapshots that bloat context**, and **forcing the Main AI to think on every single click**. AirBrowse splits everyday browser work into **Page Reading** and **Page Actions**, powered underneath by **Three Core Technologies** that cut both bills together.

### 1. Two Core Scenarios (Swimlane Flows)

#### Scenario 1: Page Reading (`browser_read` · 2 Lanes)

When reading text, tables, form values (passwords auto-masked), page errors, or partial screenshots, only the **Main AI** and **AirBrowse Local Engine** are involved: **Local DOM Distillation** strips noise locally and returns a few KB of structured data in 1 round-trip—**zero decision model calls**.

<p align="center">
  <img src="assets/architecture/scenario-read.svg" width="880" alt="AirBrowse Scenario 1: Page Reading (browser_read) 2-lane architecture">
</p>

#### Scenario 2: Page Actions (`browser_act` / `browser_run_steps` · 3 Lanes)

Multi-step clicks, form fills, uploads, waits, and assertions chain **all three core technologies**:

1. The **Main AI** dispatches a multi-step goal once; the **AirBrowse Local Engine** uses **Multi-Step Round Compression** to build a local task queue and dispatch steps sequentially.
2. Each step runs **Local DOM Distillation** and branches immediately: **Rule hit** takes the **Deterministic Fast-Path (Zero AI)** (explicit selectors or pure waits skip distillation completely); **Rule miss** routes right to the optional **Layer-3 Decision Model** for a ≤ 3,500-token single choice.
3. Fast-path hits or decidable model choices flow into single-step execution & verification (looping locally while steps remain). If the model is still uncertain—or in keyless mode—AirBrowse triggers **Ambiguity Handoff**, returning compact candidates so the Main AI can decide and re-dispatch.

<p align="center">
  <img src="assets/architecture/scenario-act.svg" width="880" alt="AirBrowse Scenario 2: Page Actions (browser_act / browser_run_steps) 3-lane architecture">
</p>

> **Supported Decision Models (Optional · Layer 3)**: Natively supports Google `gemini-decision-1` (default), System One `jev-latest`, and **local / self-hosted compatible endpoints** (custom `baseUrl`; `127.0.0.1` / `localhost` requires no API key). When unconfigured, AirBrowse runs cleanly in local 2-layer keyless mode.

### 2. Three Core Technologies (Before vs. After)

#### 1. Local DOM Distillation (Payload Interception)

The full webpage stays inside your local browser. AirBrowse strips ads, CSS, scripts, hidden nodes, and redundant nesting, returning only a few hundred bytes to a few KB of structured data (**99% irrelevant payload filtered in real-world use**).

<p align="center">
  <img src="assets/architecture/tech-1-dom-distill.gif" width="880" alt="Core Tech 1: Local DOM Distillation before vs. after animation">
</p>

#### 2. Multi-Step Round Compression (`browser_run_steps`)

The Main AI dispatches a multi-step workflow once; AirBrowse executes fills, clicks, uploads, waits, and checks locally in sequence and returns one compact receipt with page toast/error feedback (**70%+ round-trips eliminated**).

<p align="center">
  <img src="assets/architecture/tech-2-round-compress.gif" width="880" alt="Core Tech 2: Multi-Step Round Compression before vs. after animation">
</p>

#### 3. Deterministic Fast-Path (Zero AI) + On-Demand Model Fallback

The local rule matcher scores element roles, semantics, and uniqueness first—**unique hits execute in milliseconds with 0 AI** (**60%–78%** of real steps, working even without an API key). Only duplicate/ambiguous controls call the decision model or trigger **Ambiguity Handoff**—never blind clicks.

<p align="center">
  <img src="assets/architecture/tech-3-deterministic-fastpath.gif" width="880" alt="Core Tech 3: Deterministic Fast-Path (Zero AI) before vs. after animation">
</p>


## Real-World Results

Naturally accumulated local telemetry from real daily workflows across 10+ live sites (222 calls / 389 steps—not synthetic scripts):

| Metric | Traditional Raw-Snapshot Baseline | AirBrowse Measured | Reduction |
| ------ | --------------------------------- | ------------------ | --------- |
| Page payload sent to Main AI | 36.74 MB (~9.63M tokens) | **353.4 KB (~0.09M tokens)** | **-99.1%** |
| Multi-step rounds (`browser_run_steps`) | 213 rounds | **59 rounds** | **-72.3% (154 saved)** |
| Deterministic Fast-Path (0-AI) steps | 0 steps | **232 / 389 steps (59.6%)** | 0 decision tokens |
| Estimated decision model spend | — | **$0.0168** (156 requests) | 1.56% of daily free tier |

<p align="center">
  <img src="assets/screenshots/dashboard-overview.png" width="880" alt="AirBrowse local console dashboard and dual compression funnels">
</p>

> Full real-world breakdown, 20-task reproducible local benchmark, and reproduction commands → **[Benchmarks & Real-World Telemetry](docs/benchmarks.md)**.


## Comparison with Common Tools

| Tool | Best For | Context & Cost Profile | How AirBrowse Differs |
| ---- | -------- | ---------------------- | --------------------- |
| Playwright MCP | Granular atomic browser tools | Sends full accessibility tree per step; long pages bloat context | Keeps full DOM local with distillation + routing; 95%–99% payload cut |
| Chrome DevTools MCP | Debugging, network capture, profiling | Heavy diagnostic toolset and verbose definitions | Focused on workflows with just 5 lean tools (~1k tokens total) |
| Vision / Computer Use | Screenshot-driven clicks, Canvas/desktop | High-res screenshot every step; high latency & token cost | Structured distillation + 0-AI fast-path in ms; targeted crops on demand |
| **AirBrowse** | **Low-token, high-determinism web automation** | **99% payload filtered + 70%+ rounds cut** | **Combines cost savings, speed, Ambiguity Handoff, and a local ROI dashboard** |

AirBrowse is built on `playwright-core` and complements Playwright MCP: let AirBrowse handle daily browsing, form filling, and admin debugging to save 95%+ context, and switch to low-level DevTools/Playwright tools whenever you need raw network inspection.


## Who It Is For

- **Great fit**: Developers and teams using Claude Code, Codex, Cursor, or Windsurf to automate admin dashboards, complex forms, and SaaS workflows without burning tokens or crowding out code context.
- **Not designed for**: Pixel-level visual regression testing, Canvas / WebGL games, deep frontend performance profiling, or adversarial large-scale scraping.


## Release Milestones

From the core distillation engine to `v1.1.0` daily browser control, every release focuses on fewer tokens, faster execution, and zero-friction setup:

- **`v1.1.0` · Chrome Web Store One-Click Install, Extension Self-Healing & Domain Protection**:
  - **Chrome Web Store One-Click Install**: Added a one-click [Chrome Web Store](https://chromewebstore.google.com/detail/airbrowse/fojleenmhgdfgedfbiagcloakghpojng) install button in the Console's Extension Mode panel, while keeping the local folder load option as a fallback.
  - **Self-Healing Diagnostics & Built-In Guide**: Automatically distinguishes stale pairing tokens, wrong bridge ports, and port conflicts in the extension popup with one-click recovery, alongside a dedicated Product Guide entry and always-visible overview.
  - **Lightweight Domain Protection**: Blocklist sensitive domains (banking, email, internal portals) directly in the extension popup—preventing AI from attaching, opening, or navigating to protected sites and auto-detaching if a managed tab enters one.
  - **Streamlined Console & Share Card**: Collapsed Stage-2 routing details with inline fast-path percentage, unified `tokens` / Decision AI terminology, and synced Hero cost anchor + funnel labels in exported PNG share cards.
- **`v1.0.0` · 100% Local Chrome Extension & On-Demand Screenshots**:
  - **Daily Logged-In Browser Mode**: Connects strictly over `127.0.0.1` with minimal permissions and zero cloud relay—run AI workflows directly inside your everyday Chrome tabs, monitor live token savings in the popup, and pause globally or detach any tab in one click.
  - **Targeted JPEG Screenshots**: `browser_read(mode="screenshot")` captures targeted crops or full pages only when visual verification is actually needed.
  - **Upgraded Console**: Interactive product walkthrough diagrams and streamlined layout.
- **`v0.4.0` · 10-Second Local Sandbox & 7-Client One-Click Setup**: Built-in offline sandbox form demo requiring zero API keys; one-click setup expanded to **Claude Code, Codex, Cursor, Windsurf, Cline, Roo Code, and VS Code Copilot**; live in-console upgrade progress.
- **`v0.3.0` · Page Diagnostics & Download Receipts**: Automatic console error and failed-request capture, structured download receipts, and clearer dual-funnel savings visuals.
- **`v0.2.0` · Keyless Local Mode & Self-Hosted Endpoints**: Optional Layer-3 Decision AI (runs out of the box with no API key), custom OpenAI-compatible/local endpoints, and interactive `airbrowse init` wizard.
- **`v0.1.x` · Core Engine Foundation**: Introduced **Local DOM Distillation**, **Multi-Step Round Compression**, **Deterministic Fast-Path (Zero AI)**, and the local desktop Console.


## Documentation

| Guide | Contents |
| ----- | -------- |
| **[Installation & Setup Guide](docs/installation.md)** | 3 install methods, manual Claude Code / Codex / Cursor configs, Chrome Companion Extension, free keys & self-hosted endpoints, global agent rules |
| **[Usage, Tool Reference & Security](docs/usage.md)** | Example prompts, local Console & PNG share card, multi-device stats merge, 5 MCP tools, CLI commands, and security & privacy boundaries |
| **[Benchmarks & Real-World Telemetry](docs/benchmarks.md)** | Full 222-call real-world telemetry record, 20-task reproducible local benchmark, and detailed dashboard screenshots |


## Related Projects

Aquelity open-sources lightweight tools and methodologies for deep human-AI collaboration—each usable standalone or together:

- **[Aquelity Website](https://aquelity.com)**: Explore all Aquelity AI tools and releases
- **[01 · AI Experience System](https://github.com/aquelity/AI-experience-system)**: First volume in the Aquelity AI mastery methodology series—turning cross-project workflows, preferences, and lessons into reusable assets
- **[02 · Project Memory System](https://github.com/aquelity/project-memory-system)**: Project-level memory methodology for complex engineering so AI never loses context across sessions


## Feedback & Contributing

Report bugs, share real compression stats, or suggest improvements via [GitHub Issues](https://github.com/aquelity/AirBrowse/issues). See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines, [SECURITY.md](SECURITY.md) for vulnerability disclosure, and [PRIVACY.md](PRIVACY.md) for our local-first privacy policy.


## License

Source code is licensed under the Apache License 2.0—see [LICENSE](LICENSE). "AirBrowse", "Aquelity", "淡泊湖科技", and related names, marks, and logos are not covered by this license—see [NOTICE](NOTICE). Using this project does not imply official endorsement, partnership, or sponsorship by Aquelity or Shanghai Danbohu Network Technology Co., Ltd.


## About Aquelity

Aquelity builds practical AI tools and lightweight software for everyday work and life, bringing warmth to ordinary moments through technology.

<a href="https://x.com/AquelityTech"><img alt="X · @AquelityTech" src="https://img.shields.io/badge/X-%40AquelityTech-111827?logo=x&amp;logoColor=white"></a>
