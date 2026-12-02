# SwiftOS — Intelligence-First Returns Portal

SwiftOS is an exchange-first returns platform for D2C brands. Customers return or exchange items through a guided flow with photo verification, and staff review every request in a live "Command Center". Admins see the ROI of keeping revenue through exchanges and store credit.

> **Status:** demo / prototype. Data is in-memory, login is a fixed demo OTP, and AI analysis falls back to a heuristic unless you provide a Gemini key. See [Limitations](#limitations).

## Contents

- [Features](#features)
- [Quick start](#quick-start)
- [Demo walkthrough](#demo-walkthrough)
- [Repository layout](#repository-layout)
- [Configuration](#configuration)
- [API reference](#api-reference)
- [Scripts](#scripts)
- [Docker](#docker)
- [Limitations](#limitations)

## Features

**Customers**
- Email + one-time-password sign-in, order history with return-window countdown
- Return *or* exchange per item, with a reason step and a smart size recommendation
- Photo upload with AI damage and fraud-risk analysis
- Pickup/drop-off slot booking and a QR gate pass
- Store-credit wallet and a support chat widget

**Staff (Ops view)**
- Live ticket feed with search, AI analysis, risk badge and evidence photo
- One-click **Approve** or **Flag for manual review**

**Admin**
- KPI cards and a monthly returns-vs-exchanges chart (also available standalone at `/admin`)
- Fraud and trust alert list

**Branding:** a demo switcher swaps theme colours between SwiftOS, Nike and Nykaa.

## Quick start

Requirements: **Node.js 20.9+** and npm.

```bash
npm install
cp .env.example .env     # optional – only needed for Gemini
npm run dev
```

Open <http://localhost:3000>.

## Demo walkthrough

1. Sign in with `user@example.com` (or `tier1@example.com`, `tier2@example.com`, `tier3@example.com`) and OTP **`1234`**.
2. Pick the **delivered** order `ORD-12345` → choose an item → choose *Exchange* or *Return* → pick a reason.
3. Upload any image, review the analysis, book a slot and receive the QR pass.
4. Click the round palette button (bottom right) and switch **User Role** to *Logistics / Ops* to approve or flag your new ticket, or to *Admin ROI Dashboard* for analytics.

## Repository layout

```text
.
├── apps/web/            Next.js 16 app (UI + REST API route handlers)
│   └── src/
│       ├── app/         Pages and /api/* routes
│       ├── components/  portal/, views/, ui/
│       ├── lib/server/  In-memory store, AI analysis, HTTP helpers
│       └── services/    Typed browser API client
├── packages/shared/     @swiftos/shared – types and demo data
├── postman/             Postman collection and environment
├── docs/assets/         Design references and demo media
├── Dockerfile · docker-compose.yml
└── .env.example
```

This is an npm-workspaces monorepo: install and run everything from the repo root.

## Configuration

Copy `.env.example` to `.env`.

| Variable | Required | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | No | – | Enables Gemini Vision analysis in `POST /api/verify` |
| `GEMINI_MODEL` | No | `gemini-1.5-flash` | Gemini model name |

Without a key, a keyword-based heuristic produces the analysis, so the whole flow still works offline.

## API reference

All routes live under `/api` and return JSON. Errors have the shape `{ "error": "message" }`.

| Method | Path | Body / query | Notes |
| :--- | :--- | :--- | :--- |
| GET | `/api/health` | – | Liveness check |
| POST | `/api/auth/verify` | `{ email, otp }` | OTP is `1234`; `401` otherwise |
| GET | `/api/orders` | `?id=ORD-12345` (optional) | Order history, or one order (`404` if unknown) |
| POST | `/api/verify` | `{ order_id, image_base64, description?, product_id? }` | Creates a ticket; returns `201` with `id`, `ai_analysis`, `qr_data` (base64 PNG). Max ~6 MB image |
| GET | `/api/schedule/slots` | – | Upcoming slots |
| POST | `/api/schedule/book` | `{ ticket_id, slot }` | `409` if the slot is taken |
| GET | `/api/tickets` | `?status=pending` (optional) | Newest first |
| GET / PATCH | `/api/tickets/:id` | PATCH `{ status }` | `pending`, `approved`, `rejected`, `flagged` |
| GET | `/api/stats` | – | Dashboard figures |

A ready-made Postman collection is in [`postman/`](postman/README.md).

## Scripts

Run from the repo root.

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and serve |
| `npm run lint` | ESLint across workspaces |
| `npm run typecheck` | TypeScript across workspaces |
| `npm test` | Typecheck + lint |
| `npm run docker:up` / `docker:down` | Run or stop the Docker stack |

## Docker

```bash
npm run docker:up        # builds and serves on http://localhost:3000
```

The image is a multi-stage build using Next.js standalone output, runs as a non-root user, and has a `/api/health` healthcheck. Pass `GEMINI_API_KEY` through your shell or `.env`.

## Limitations

- **No database.** Tickets and slot bookings live in server memory and reset on restart; they are not shared across multiple instances.
- **Demo authentication.** The OTP is hard-coded and there are no sessions or role enforcement. Anyone can open the Ops/Admin views. Do not deploy publicly without real auth.
- **Mock commerce data.** Orders, wallet balances and dashboard figures are static demo data.
- **Placeholder links.** Footer policy links and some navigation items are non-functional.

## Contributing

1. `npm install`
2. Make changes; run `npm test` and `npm run build` before opening a PR.
3. Shared types and demo data belong in `packages/shared`.
