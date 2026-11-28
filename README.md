# PRICE HUNTER AI — Admin Dashboard (Stage 1 Prototype)

Frontend admin dashboard prototype for **PRICE HUNTER AI**, a trading signal analysis platform.

## Stage 1 Scope & Transparency

This repository represents **Stage 1 (Frontend Prototype)**:
- All metrics, users, signals, strategies, markets, memberships, and affiliate records use **clearly labelled local demo data**.
- Authentication, payment billing, Telegram bot delivery, Cloudflare D1 database persistence, and live market price feeds are **not connected** in Stage 1.
- Automated trading is explicitly **not implemented** — PRICE HUNTER AI is a technical analysis and signal review platform.

## Modules Included

1. **Overview Dashboard** — Demo KPI summaries, interactive signal volume and strategy charts, live local activity log, and honest Stage 1 system integration status.
2. **Six Trading Strategies** — SOLARI (`EMA 9, 21, 50`), LUMINA (`RSI + MACD`), ASTRAQ (`Multi-indicator confirmation`), KORRA (`Volatility analysis`), COGNIMATIC (`Weighted technical analysis`), and NEOVISION (`Support and resistance`), with local status toggles and parameter configuration.
3. **Signal Management** — Filterable signal history (`BUY`, `SELL`, `NO TRADE`), indicator snapshots, detail inspection drawer, demo signal creation, result updates, and CSV export.
4. **User Management** — Telegram user directory, search/filtering, tier assignment (`Free` / `Premium`), and account status management.
5. **Market Management** — Forex and OTC currency pair directory, availability controls, and transparent data source status.
6. **Membership Management** — Free vs. Premium plan definitions, subscription lifecycle tracking, expiry dates, and synced tier updates.
7. **Affiliate Management** — Referral codes, registration and conversion analytics, and commission ledger status workflow.
8. **Settings** — General, Strategy, Telegram configuration preview, and Data Source configuration.

## Architecture & Stage 2 Roadmap (Cloudflare Workers + D1)

- `src/types/domain.ts` — Domain TypeScript types mirroring the relational tables in `schema.sql`.
- `src/services/dataService.ts` — Storage adapter abstracting local demo persistence from future Cloudflare Workers REST endpoints (`/api/*`).
- `schema.sql` — Ready-to-run SQLite schema for Cloudflare D1 (`wrangler d1 execute`).
- No secrets or API keys are stored in frontend code. In Stage 2, Telegram tokens, market feed keys, and auth secrets should be stored exclusively as Cloudflare Workers secrets.

## Local Development

```bash
npm install
npm run dev
```

Build for static deployment (e.g., Cloudflare Pages):

```bash
npm run build
```
