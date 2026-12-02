# ⚡️ SwiftOS – The Intelligence-First Returns Portal

[![SwiftOS](https://img.shields.io/badge/SwiftOS-Premium-000?style=for-the-badge&logo=swift)](https://github.com/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)

> **SwiftOS** is a high-performance, exchange-first returns ecosystem designed for premium D2C brands. It combines sub-second visual verification, AI-driven fraud detection, and a stunning "Command Center" ops dashboard to transform returns from a cost center into a retention engine.

---

## ✨ Key Experience Pillars

### 💎 For Customers: The "Fluid" Return Flow
- **Intelligence Grid**: A lightning-fast interface for order selection and item verification.
- **Green Choice™ Incentives**: Dynamic store credit bonuses (e.g., +10%) for choosing sustainable exchanges over refunds.
- **Visual Evidence**: Integrated AI-capture flow for instant defect substantiation.
- **Eco-Hub Integration**: Automated slot booking for physical item drop-offs at localized hubs.

### 🛡️ For Staff: The "Command Center"
- **Live Intelligence Feed**: Real-time telemetry of incoming return requests.
- **Neural Forensics**: Side-by-side AI analysis comparing customer photos with production master samples.
- **Risk Profiling**: Autonomous fraud scoring and trust evaluation for every transaction.
- **One-Tap Resolution**: Bulk approval or manual flagging via a glassmorphic executive interface.

---

## 🏗 Architecture (npm-workspaces monorepo)

```text
.
├── apps/web/            # Next.js 16 app: UI + REST API (route handlers in src/app/api)
├── packages/shared/     # @swiftos/shared – shared types & demo data
├── postman/             # Postman collection + environment
├── docs/assets/         # Design references & demo media
├── Dockerfile           # Multi-stage production image
└── docker-compose.yml
```

- **Frontend**: Next.js (App Router), Tailwind CSS 4, Framer Motion, Recharts.
- **Backend**: Next.js route handlers (`/api/*`) with an in-memory store (resets on restart).
- **AI**: Set `GEMINI_API_KEY` to use Gemini Vision for photo analysis; otherwise a deterministic heuristic is used.

## 🚀 Getting started

Requires Node.js 20.9+.

```bash
npm install
cp .env.example .env   # optional: add GEMINI_API_KEY
npm run dev            # http://localhost:3000
```

| Command | What it does |
| :--- | :--- |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` · `npm run typecheck` | Static checks (all workspaces) |
| `npm run docker:up` | Build & run in Docker on port 3000 |

### API (import `postman/SwiftOS.postman_collection.json`)

`GET /api/health` · `POST /api/auth/verify` · `GET /api/orders` · `POST /api/verify` · `GET /api/schedule/slots` · `POST /api/schedule/book` · `GET /api/tickets` · `GET|PATCH /api/tickets/:id` · `GET /api/stats`

---

## 🚦 Navigation & Demo Access

| Role | Entry Path | Features |
| :--- | :--- | :--- |
| **Customer** | `/` | Order lookup, Return flow, Wallet |
| **Ops Staff** | `(Toggle in UI)` | Staff Scanner, Command Center |
| **Admin** | `/admin` | Executive Analytics, Trust Alerts |

**Demo Credentials:**
- **Email**: `user@example.com` (or `tier1@example.com`)
- **OTP**: `1234`

---

## 📜 Design Principles
1. **Zero Placeholder Policy**: Every image and data point is curated for a premium feel.
2. **Micro-Interactions**: Hover-active scaling and spring-based motion for a tactile UI.
3. **Data Density**: High scannability in the "Command Center" without sacrificing elegance.
4. **Sustainability First**: Positive reinforcement loops for carbon-neutral return choices.

---

<p align="center">
  Built with 🖤 for the next generation of D2C Commerce. <br/>
  <b>© SwiftOS Enterprise.</b>
</p>
