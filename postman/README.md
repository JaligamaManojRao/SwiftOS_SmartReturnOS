# Postman collection

Files:
- `SwiftOS.postman_collection.json` — all endpoints with tests, grouped as Customer, Staff and Admin
- `SwiftOS.postman_environment.json` — sets `baseUrl` to `http://localhost:3000`

## Use

1. Start the database and app (see the root README): `docker compose up -d db`, then `npm run dev`.
2. In Postman, **Import** both files and select the *SwiftOS Local* environment.
3. Run **Health**, then the folders in order: **1. Customer**, **2. Staff**, **3. Admin**.

Notes:
- Postman keeps the session cookie between requests, so each folder signs in and out at its own start and end.
- *Request code* returns `dev_code` only in development when no email service is configured; a test script stores it for the next request.
- Staff and admin use the seeded demo password `swiftos-demo-pass` in development. In production, use the `SEED_*_PASSWORD` values you set.
- *Tickets* returns 403 for customers and *Stats* returns 403 for staff. Those checks are intentional.

Run from the CLI with Newman:

```bash
npx newman run postman/SwiftOS.postman_collection.json -e postman/SwiftOS.postman_environment.json
```
