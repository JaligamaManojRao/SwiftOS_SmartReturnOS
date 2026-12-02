# Postman collection

Files:
- `SwiftOS.postman_collection.json` — all endpoints with tests
- `SwiftOS.postman_environment.json` — sets `baseUrl` to `http://localhost:3000`

## Use

1. Start the app: `npm run dev` (from the repo root).
2. In Postman, **Import** both files and select the *SwiftOS Local* environment.
3. Run the collection top to bottom. `Verify Return` stores `ticketId`, `Schedule - Slots` stores a free `slot`, and the later requests reuse them.

Run it from the CLI with Newman:

```bash
npx newman run postman/SwiftOS.postman_collection.json -e postman/SwiftOS.postman_environment.json
```

Re-running needs a fresh server, because booked slots stay booked until restart.
