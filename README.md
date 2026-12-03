# SwiftOS — Intelligence-First Returns Portal

SwiftOS is an exchange-first returns platform for D2C brands. Customers return or exchange items through a guided flow with photo verification, and staff review every request in a live "Command Center". Admins see the ROI of keeping revenue through exchanges and store credit.

> **Status:** working prototype backed by PostgreSQL with real sessions and role-based access. Photo analysis falls back to a simple heuristic unless you provide a Gemini key. See [Limitations](#limitations).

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
- Sign in with an emailed 6-digit code; order history with return-window countdown
- Return *or* exchange per item, with a reason step and a smart size recommendation
- Photo upload with AI damage and fraud-risk analysis
- Pickup/drop-off slot booking and a QR gate pass
- **My Returns** page to follow each request, with an email when staff decide; an item can't be requested twice
- Store-credit wallet and a support chat widget

**Staff (Ops view, staff and admin accounts)**
- Live ticket feed with search, AI analysis, risk badge and evidence photo
- One-click **Approve** or **Flag for manual review**; the customer is emailed about decisions

**Admin (admin accounts only)**
- Live KPI cards (requests, exchanges, awaiting review, value kept) with 30-day trends, all calculated from real tickets
- Monthly requests-vs-exchanges chart (also available standalone at `/admin`)
- A list of flagged and high-risk requests, with customer emails masked

**Branding:** a demo switcher swaps theme colours between SwiftOS, Nike and Nykaa.

## Quick start

Requirements: **Node.js 20.9+**, npm, and **Docker** (for PostgreSQL). Without Docker, any PostgreSQL 14+ server works; set `DATABASE_URL` to it.

```bash
npm install
cp .env.example .env     # the defaults match the Docker database below
docker compose up -d db  # PostgreSQL on localhost:5432
npm run dev
```

Open <http://localhost:3000>. Tables are created and demo data is added automatically on first start.

## Demo walkthrough

**Customer**
1. Enter `user@example.com` and choose *Send my code*. In development there is no email service, so the code is shown on screen (and logged in the terminal).
2. Open the delivered order `ORD-12345`, choose an item, then *Exchange* or *Return*, and pick a reason.
3. Upload any image, review the result, book a pickup slot and receive the QR pass.

**Staff and admin**
1. Choose the *Staff* tab and sign in with `staff@swiftos.dev` or `admin@swiftos.dev`. In development the password is `swiftos-demo-pass`.
2. Staff see **Requests** (review, approve or flag). Admins also see **Dashboard** (<http://localhost:3000/admin> also works).

The round palette button (bottom right) previews other brand colours.

## Repository layout

```text
.
├── apps/web/            Next.js 16 app (UI + REST API route handlers)
│   ├── drizzle/         SQL migrations
│   └── src/
│       ├── app/         Pages and /api/* routes
│       ├── components/  portal/, views/, ui/
│       ├── db/          Drizzle schema, connection, migrations runner, seed
│       ├── lib/server/  Auth, sessions, OTP, AI analysis, HTTP helpers
│       └── services/    Typed browser API client
├── packages/shared/     @swiftos/shared – types and demo data
├── postman/             Postman collection and environment
├── docs/assets/         Design references and demo media
├── Dockerfile · docker-compose.yml
└── .env.example
```

This is an npm-workspaces monorepo: install and run everything from the repo root.

## Configuration

Copy `.env.example` to `.env` in the repo root.

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `SEED_ADMIN_PASSWORD`, `SEED_STAFF_PASSWORD` | Production | Passwords for `admin@swiftos.dev` and `staff@swiftos.dev`, applied on first run only. In development they default to `swiftos-demo-pass`. In production, leaving them empty creates no staff accounts |
| `APP_URL` | No | Public address of the site, added as a link in decision emails |
| `RESEND_API_KEY`, `MAIL_FROM` | Production | Sends customer sign-in codes by email through [Resend](https://resend.com). Without a key, development shows the code on screen and production refuses to sign in |
| `STORAGE_DRIVER`, `UPLOAD_DIR` | No | Where return photos are kept. `local` (default) writes to `UPLOAD_DIR` (default `.uploads/`); `s3` uses a bucket |
| `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_REGION`, `S3_ENDPOINT`, `S3_FORCE_PATH_STYLE` | With `s3` | Any S3-compatible service (AWS S3, Cloudflare R2, MinIO). Set `S3_ENDPOINT` and `S3_FORCE_PATH_STYLE=true` for non-AWS services |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | No | Enables Gemini Vision in `POST /api/verify`; otherwise a keyword-based heuristic is used |

## Database and security

- **Schema:** SQL files in `apps/web/drizzle/` are applied in order at startup and tracked in a `_migrations` table. To change the schema, add a new numbered file; never edit an applied one.
- **Tables:** `users`, `sessions`, `otp_codes`, `rate_limits`, `orders`, `tickets`, `slots`.
- **Customers:** sign in with a 6-digit code (10-minute expiry, 5 attempts, 3 codes per 10 minutes). Codes are stored hashed.
- **Staff and admins:** sign in with a password hashed with scrypt. A code alone never grants staff access. Failed logins are throttled per email (5 per 15 minutes).
- **Sessions:** a random token in an `HttpOnly`, `SameSite=Lax` cookie (`Secure` in production); only its hash is stored. Sessions last 7 days or until sign-out.
- **Access control:** customers can only see their own orders and tickets. Ticket review needs staff or admin, and stats need admin. Cross-origin writes are rejected.
- **One live return per item:** a database rule stops two requests for the same item, even if they arrive at the same moment. A rejected return frees the item for a new request.
- **Housekeeping:** expired sign-in codes, sessions and rate-limit counters are deleted at startup and every 6 hours.
- **Rate limits:** counters live in the `rate_limits` table, so they survive restarts and work across several servers. Sign-in codes, staff logins and photo submissions (10 per customer per 10 minutes) are limited.
- **Customer emails:** when staff approve or reject a return, the customer gets an email (needs `RESEND_API_KEY`; without it nothing is sent). A mail failure never undoes the decision.
- **Photos:** checked by file signature (JPEG, PNG or WebP only, 5 MB max), stored outside the database, and served from `GET /api/tickets/:id/image` to the owning customer, staff and admins only.
- **Slot booking** is atomic, so two people can't take the same slot.

## API reference

All routes live under `/api` and return JSON. Errors have the shape `{ "error": "message" }`. Protected routes return `401` when signed out and `403` for the wrong role.

| Method | Path | Access | Notes |
| :--- | :--- | :--- | :--- |
| GET | `/api/health` | Public | Checks the database too |
| POST | `/api/auth/otp` | Public | `{ email }`. Returns `dev_code` only in development without an email service |
| POST | `/api/auth/verify` | Public | `{ email, otp }`. Signs a customer in |
| POST | `/api/auth/login` | Public | `{ email, password }`. Staff and admin sign-in |
| POST | `/api/auth/logout` | Signed in | Ends the session |
| GET | `/api/auth/me` | Public | `{ user }` or `{ user: null }` |
| GET | `/api/orders` | Signed in | Customers get their own; `?id=` for one order. Each order lists its live `returns` |
| GET | `/api/returns` | Customer | The customer's own return requests with status, item name and pickup time |
| POST | `/api/verify` | Customer | `{ order_id, image_base64, description?, product_id? }`. Creates a ticket (`201`) with `ai_analysis` and `qr_data`. Order must be yours and eligible; max ~6 MB image. `409` if that item already has a live return |
| GET | `/api/schedule/slots` | Signed in | Upcoming slots |
| POST | `/api/schedule/book` | Signed in | `{ ticket_id, slot, resolution? }` (`exchange` or `refund`). `409` if taken |
| GET | `/api/tickets` | Staff, admin | `?status=pending` optional |
| GET / PATCH | `/api/tickets/:id` | Staff, admin | PATCH `{ status }`: `pending`, `approved`, `rejected`, `flagged` |
| GET | `/api/stats` | Admin | Dashboard figures worked out from real tickets: totals, exchanges, value kept, 30-day trends, monthly counts and items needing attention |

A ready-made Postman collection is in [`postman/`](postman/README.md).

## Scripts

Run from the repo root.

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and serve |
| `npm run lint` | ESLint across workspaces |
| `npm run typecheck` | TypeScript across workspaces |
| `npm test` | Typecheck, lint, then unit and API tests (needs `DATABASE_URL_TEST`) |
| `npm run test:e2e` | Browser tests with Playwright (needs `DATABASE_URL_TEST`) |
| `npm run docker:up` / `docker:down` | Run or stop the full Docker stack (app and database) |

## Testing

Tests need a throwaway PostgreSQL database; **its contents are wiped**, so never point it at real data.

```bash
createdb swiftos_test
export DATABASE_URL_TEST=postgres://swiftos:swiftos@localhost:5432/swiftos_test
npm test                                   # typecheck, lint, 87 unit and API tests
npx playwright install chromium            # once
npm run test:e2e                           # sign-in, return flow, photo, staff review, admin
```

- **Unit tests** cover passwords, image checks, storage and the heuristic analysis.
- **API tests** call the route handlers against the real database: sign-in rules, role access, photo privacy, and return and booking rules.
- **End-to-end tests** run the app in a browser, including a phone-sized screen.
- **CI:** `.github/workflows/ci.yml` runs lint, typecheck, all tests and the build on every push and pull request.

## Docker

```bash
npm run docker:up        # builds the app, starts PostgreSQL, serves on http://localhost:3000
```

The image is a multi-stage build using Next.js standalone output, runs as a non-root user, and has a `/api/health` healthcheck. Data is kept in the `pgdata` volume and photos in the `uploads` volume. For anything beyond local use, set `POSTGRES_PASSWORD`, `SEED_ADMIN_PASSWORD`, `SEED_STAFF_PASSWORD` and `RESEND_API_KEY` in `.env`.

## Limitations

- **Email delivery** needs a Resend key. Without one, customer sign-in works only in development.
- **Photos** are stored in the database as base64, which is fine for a prototype; use object storage (S3, R2) at scale.
- **Staff login throttling** is per server process, not shared across several instances.
- **Mock commerce data.** Orders are demo data seeded for the demo emails. A new email signs in with no orders. Wallet balances and dashboard trend figures are static.
- **Placeholder links.** Footer policy links and some navigation items are non-functional.

## Contributing

1. `npm install`
2. Make changes; run `npm test` and `npm run build` before opening a PR.
3. Shared types and demo data belong in `packages/shared`.
