# ⚡️ SwiftOS – The Intelligence-First Returns Portal

[![SwiftOS](https://img.shields.io/badge/SwiftOS-Premium-000?style=for-the-badge&logo=swift)](https://github.com/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Go](https://img.shields.io/badge/Go-1.22+-00ADD8?style=for-the-badge&logo=go)](https://go.dev/)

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

## 🏗 Architecture & Tech Stack

### 📂 Project Structure
```text
.
├── backend/            # Go Gin API (Decision Engine & Logistics)
│   ├── cmd/seed_db/    # Database seeder scripts
│   ├── internal/       # Core business logic & handlers
│   └── migrations/     # SQL migration files
├── src/                # Next.js 15 Frontend (App Router)
│   ├── components/     # UI Components (Portal & Admin)
│   ├── app/            # Next.js Pages & Layouts
│   └── config/         # Brand & SwiftOS configuration
└── public/             # Static assets (Logos, Icons)
```

### 🎨 Frontend (The Experience)
- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Styling**: [TailwindCSS 4](https://tailwindcss.com/) (Vanilla CSS / PostCSS)
- **Animations**: [Framer Motion](https://www.framer.com/motion/) (Fluid transitions & staggered reveals)
- **Visual Elements**: Glassmorphism, Ambient Backgrounds, and High-Contrast Typography.

### ⚙️ Backend (The Engine)
- **Language**: [Go (Golang)](https://go.dev/)
- **API Framework**: [Gin-Gonic](https://gin-gonic.com/)
- **Database**: PostgreSQL (Orders, Tickets, Hub Slots)
- **AI Integration**: [Google Generative AI](https://ai.google.dev/) (Simulated Gemini Vision)
- **Utilities**: QR Code generation for Hub Gate Passes.

---

## 🚀 Rapid Deployment

### 1. Prerequisites
- Node.js 18+ & npm
- Go 1.24+ 
- Docker (for PostgreSQL via docker-compose)

### 2. Backend Setup
1. **Initialize DB**: 
   ```bash
   cd backend
   docker-compose up -d
   ```
2. **Setup Environment**:
   Create a `.env` in `backend/` (see `.env.example` if available).
3. **Run Application**:
   ```bash
   # Run migrations
   go run main.go migrate
   # Seed data
   go run cmd/seed_db/main.go
   # Start Server
   go run main.go
   ```
   *API will be active at `http://localhost:8080`*

### 3. Frontend Setup
```bash
# Return to root
cd ..
npm install
npm run dev
```
*Portal will be accessible at `http://localhost:3000`*

---

## 🚦 Navigation & Demo Access

| Role | Entry Path | Features |
| :--- | :--- | :--- |
| **Customer** | `/` | Order lookup, Return flow, Wallet |
| **Ops Staff** | `(Toggle in UI)` | Staff Scanner, Command Center |
| **Admin** | `/admin` | Executive Analytics, Trust Alerts |

**Demo Credentials:**
- **Order ID**: `ORD-12345`
- **Customer Email**: `user@example.com`

---

## 📜 Design Principles
1. **Zero Placeholder Policy**: Every image and data point is curated for a premium feel.
2. **Micro-Interactions**: Hover-active scaling and spring-based motion for a tactile UI.
3. **Data Density**: High scannability in the "Command Center" without sacrificing elegance.
4. **Sustainability First**: Positive reinforcement loops for carbon-neutral return choices.

---

<p align="center">
  Built with 🖤 for the next generation of D2C Commerce. <br/>
  <b>© 2024 SwiftOS Enterprise.</b>
</p>
