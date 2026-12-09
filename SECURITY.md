# Security Policy

## Data & Privacy Boundaries

AirBrowse runs locally on your machine, but semantic element selection sends distilled candidate summaries (element roles, accessible names, and short container anchors) to your configured decision API provider (Google Decisions API or a System One / JEV endpoint).

- **Bring Your Own Key**: AirBrowse never proxies requests through a third-party server.
- **No Password Exfiltration**: Values of `input[type="password"]`, masked inputs (`-webkit-text-security`), OTP/CVV/payment fields, and Chinese/English password/secret fields are excluded from distilled candidate text and `browser_read(mode="form")`. Query parameters and hash fragments are also stripped from URLs sent to the decision model.
- **Local File & Protocol Protection**: `browser_open` restricts navigation to `http://` and `https://` by default (local `file://` requires explicitly setting `AIRBROWSE_ALLOW_FILE_URL=1`). File uploads resolve symlinks via `realpath` and block sensitive directories (`~/.airbrowse`, `~/.smartbrowse`, `~/.ssh`, `~/.aws`, `~/.gnupg`, `~/.config`).
- **Local Telemetry Only**: Usage metrics are stored locally in `~/.airbrowse/metrics/events.jsonl` and contain only numeric counters and optional hostnames (no page body text, form values, cookies, or query parameters).
- **Provider Terms**: Note that Google AI Studio's free tier may use submitted inputs to improve Google products. For sensitive internal systems, use a paid API tier or a local System One decision server (e.g., LM Studio).
- **Safe Browser Isolation**: AirBrowse never scans or copies your default personal Chrome/Edge profile directory.

## Reporting a Vulnerability

Please open a private security advisory on GitHub or contact the repository maintainers directly. Do not disclose active exploits publicly before a fix is available.
