# @swiftos/shared

Types and demo data shared by the SwiftOS workspaces. Consumed as TypeScript source (no build step); the web app lists it in `transpilePackages`.

## Exports

- Types: `Product`, `Order`, `Ticket`, `OrderHistoryItem`, `CustomerProfile`
- Demo data: `MOCK_ORDERS`, `MOCK_ORDER_HISTORY`, `MOCK_CUSTOMER`, `MOCK_USERS`, `MOCK_TICKETS`, `ADMIN_STATS`, `REASONS`, `TRUST_SCORES`

```ts
import { MOCK_USERS, type Order } from "@swiftos/shared";
```

Check types with `npm run typecheck -w @swiftos/shared`.
