<p><a href="../README.md">← Back to AirBrowse README</a></p>

# Usage, Tool Reference & Security

## Contents

- [Scenario 1: Everyday Automation in Your AI Coding Assistant](#scenario-1-everyday-automation-in-your-ai-coding-assistant)
- [Scenario 2: Local Console, Settings & PNG Share Card](#scenario-2-local-console-settings--png-share-card)
- [Scenario 3: Multi-Device Stats Export & Deduplicated Merge](#scenario-3-multi-device-stats-export--deduplicated-merge)
- [5 Core MCP Tools](#5-core-mcp-tools)
- [Common CLI Commands](#common-cli-commands)
- [Security & Privacy Boundaries](#security--privacy-boundaries)

## Scenario 1: Everyday Automation in Your AI Coding Assistant

Once connected, give your AI natural-language web tasks (switch between Managed Browser and Chrome Companion Extension in Settings—the latter reuses your existing Chrome logins and tabs directly):

- "Open the admin console, fill out these 5 fields, save, and check if any validation errors appear."
- "Open this staging page in Edge and inspect all current form values and button states."
- "Capture a cropped screenshot of the sales trend chart on this page and check for layout glitches."
- "Attach to my local browser on port 9222 and click the Export button."

## Scenario 2: Local Console, Settings & PNG Share Card

Run `airbrowse start` (or double-click the **AirBrowse Console** desktop shortcut) to open the local Console:

- **Dashboard**: View cumulative tokens saved, dual compression funnels, 15/30-day payload interception trends, per-call distillation health, and breakdowns by host/tool. Click **Export Share Card** to generate a sanitized PNG report with zero keys or private data.
- **Settings**: Switch between Google Gemini, System One, or a self-hosted endpoint; toggle Managed Browser vs. Companion Extension; test connectivity live; and tune distillation limits or confidence thresholds with instant effect.
- **Desktop Shortcut**: Created automatically by `airbrowse start` (and recreatable anytime under **System Settings**) to open a clean standalone window.

<p align="center">
  <img src="../assets/screenshots/settings-grid.png" width="880" alt="AirBrowse visual settings: decision model, browser session mode, privacy stats, and tuning sliders">
</p>

## Scenario 3: Multi-Device Stats Export & Deduplicated Merge

If you use AirBrowse on both work and personal machines, merge your local telemetry cleanly via **System Settings → Multi-Device Export & Merge** or the CLI:

```bash
airbrowse stats export ./office-events.jsonl
airbrowse stats import ./office-events.jsonl --mode append
```

## 5 Core MCP Tools

| Tool | Responsibility |
| ---- | -------------- |
| `browser_open` | Open a URL or reuse an existing tab (supports dynamic `browser` / `cdpUrl` overrides), returning lightweight metadata only |
| `browser_act` | Single semantic or exact action (`click` / `fill` / `select` / `check` / `press` / `scroll` / `wait` / `upload`; supports `dryRun` to locate without executing) |
| `browser_run_steps` | Multi-step round compression—executes an entire sequence locally in 1 Main AI turn, returning a compact receipt with toast/error feedback and triggering Ambiguity Handoff immediately on uncertainty |
| `browser_read` | On-demand extraction of text, structured tables, form state (`mode: "form"`, passwords auto-masked), compact diagnostics, or cropped/viewport screenshots (`mode: "screenshot"`) |
| `browser_session` | Session and tab management (`list` / `select` / `close` / `reset` / `status`) |

## Common CLI Commands

```bash
airbrowse init                               # Launch 4-step interactive setup wizard (language, mode, key, one-click client install)
airbrowse init --non-interactive             # Output copy-ready MCP config snippets without prompts
airbrowse start                              # Create desktop shortcut and launch the standalone Console
airbrowse start --no-open                    # Create or refresh the desktop shortcut only
airbrowse doctor --live                      # Check local browsers, config, and decision model connectivity (skips API probe in keyless mode)
airbrowse stats                              # Print local token and round-trip savings summary in terminal
```

## Security & Privacy Boundaries

- **Anti-Misclick Guardrails**: Any click or submit supports `dryRun: true` to locate without executing. On duplicate matches, stale elements, disabled states, or failed post-action checks, AirBrowse immediately triggers **Ambiguity Handoff**—never blind clicks.
- **Zero-Content Local Telemetry**: Local stats store only numeric metrics and sanitized hostnames—never page text, form inputs, passwords, or cookies. `browser_read(mode="form")` masks password fields automatically, and the Companion Extension talks strictly over `127.0.0.1` with zero cloud reporting.
- **Provider Data Note**: Google AI Studio's free tier may use inputs to improve Google products. For sensitive internal systems, switch to a paid tier, disable Layer 3 for pure local keyless mode, or point to a local/self-hosted decision endpoint.
