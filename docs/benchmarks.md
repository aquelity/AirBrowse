<p><a href="../README.md">← Back to AirBrowse README</a></p>

# Benchmarks & Real-World Telemetry

## 1. Real-World Workflow Telemetry (222 Calls / 389 Steps)

> These numbers are **not from synthetic scripts or mocked benchmarks**—they were accumulated naturally by AirBrowse's local telemetry during real daily development and operations across 10+ live websites.

- **Environment**: AirBrowse `v0.1.0` · Codex Desktop (Main AI: `GPT 6.1 sol`) · Decision Model: `google/gemini-decision-1` · Windows 10 · Google Chrome
- **Real Workflows Covered**:
  1. **Public Launches & Long Submission Forms**: Navigating live product directories and launch platforms (Product Hunt, SaaSHub, Runware, Daytona, etc.), identifying fields, filling multi-section forms, and verifying submissions.
  2. **Enterprise Admin & Middle-Office Debugging**: Driving dense internal admin consoles alongside active code context to query, edit, create, and verify business configurations.

| Metric | Traditional Raw-Snapshot Baseline | AirBrowse Measured | Reduction |
| ------ | --------------------------------- | ------------------ | --------- |
| Page payload sent to Main AI | 36.74 MB (~9.63M tokens) | **353.4 KB (~0.09M tokens)** | **-99.1%** |
| Multi-step rounds (`browser_run_steps`) | 213 rounds | **59 rounds** | **-72.3% (154 saved)** |
| Deterministic Fast-Path (0-AI) steps | 0 steps | **232 / 389 steps (59.6%)** | 0 decision tokens |
| Average distilled input to decision model | — | **1,080 tokens / call** | Well below 3,500 cap |
| Estimated cumulative decision model spend | — | **$0.0168** (156 requests) | 1.56% of daily free tier |

<p align="center">
  <img src="../assets/screenshots/dashboard-overview.png" width="880" alt="AirBrowse local console dashboard and dual compression funnels">
</p>

<p align="center">
  <img src="../assets/screenshots/dashboard-details.png" width="880" alt="AirBrowse decision token distribution, execution routing breakdown, and drill-down rankings">
</p>

## 2. Reproducible Local Benchmark (20 Independent Tasks)

Measured on a macOS host (Node.js v24, local Chrome, direct `google/gemini-decision-1`, running `pnpm run benchmark`) across 20 independent tasks covering multi-step forms, 10-row duplicate-button tables, modal-first dialogs, non-semantic SPAs, same-origin `iframe`s, dense 165+ control dashboards, and Ambiguity Handoff edge cases:

| Metric | Traditional Raw-Snapshot Baseline | AirBrowse (`gemini-decision-1`) | Change |
| ------ | --------------------------------- | ------------------------------- | ------ |
| Task pass rate | — | **20 / 20 (100%)** | **0 misclicks** |
| Main AI round-trips | 39 rounds | **21 rounds** | **-46.2%** |
| Page payload sent to Main AI | 279.3 KB | **13.5 KB** | **-95.2%** |
| Deterministic Fast-Path (0-AI) share | 0% | **77.8% (28 / 36 steps)** | 0 decision tokens |
| Actual decision model consumption | — | **8 calls / 13,228 input tokens** | Avg 1,654 tokens (~$0.0013) |

> Methodology note: Payload reduction measures browser tool response bytes/estimated tokens returned to the Main AI—not total session billing (which also depends on conversation history length and prompt caching). Reproduce the local benchmark anytime with:
>
> ```bash
> GEMINI_API_KEY="your-key" pnpm run benchmark
> ```
