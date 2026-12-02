# @swiftos/web

Next.js 16 (App Router) application containing both the SwiftOS UI and its REST API.

Run from the repo root: `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`. See the [root README](../../README.md) for setup, demo credentials and the API reference.

## Structure

| Path | Contents |
| :--- | :--- |
| `src/app/page.tsx` | Customer portal and role switcher (customer / ops / admin) |
| `src/app/admin/page.tsx` | Standalone admin dashboard |
| `src/app/api/**/route.ts` | REST endpoints |
| `src/components/portal` | Customer flow steps (lookup, history, items, reason, return flow, timeline) |
| `src/components/views` | Ops scanner and admin dashboard |
| `src/components/ui` | Button, Input, Card, Badge, Tabs primitives |
| `src/lib/server` | In-memory store, AI analysis (Gemini or heuristic), HTTP helpers |
| `src/services/api.ts` | Typed client for the API; use it instead of raw `fetch` |
| `src/config/brandConfig.ts` | Brand themes used by the demo switcher |

## Conventions

- Shared types and demo data come from `@swiftos/shared` (re-exported via `@/data/mockData`).
- API routes validate input and return `{ error }` with a proper status code; add new routes under `src/app/api` and extend `src/services/api.ts`.
- Server state is held in `globalThis.__swiftosStore` (see `lib/server/store.ts`); replace it with a real database for production.
- `next.config.ts` uses `output: "standalone"` for Docker.
