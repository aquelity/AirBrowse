# Contributing to AirBrowse

Thank you for your interest in AirBrowse.

## Development Setup

Requirements:
- Node.js >= 20
- pnpm >= 10
- Local Chrome, Edge, or Playwright Chromium

```bash
pnpm install
pnpm typecheck
pnpm build
pnpm test
```

## Guidelines

1. Keep the MCP tool surface minimal (5 core tools). Avoid adding redundant atomic tools that inflate schema tokens.
2. Keep decision adapters zero-dependency (native `fetch`) and strictly typed.
3. Never commit API keys, local browser profiles, or temporary test artifacts (`.local/`, `tmp/`, `.env`).
4. Add unit tests under `src/**/*.test.ts` for all behavioral changes.
5. Keep user-facing CLI strings internationalized in `src/i18n/en.ts` and `src/i18n/zh-CN.ts`.

## License

By contributing to AirBrowse, you agree that your contributions will be licensed under the Apache License 2.0.
