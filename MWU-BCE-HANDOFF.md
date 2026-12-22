# MWU BCE — Node.js + MongoDB deployment

React is in `frontend/` (the Make/Vite bootstrap stays in `src/main.tsx`); Express is in `backend/`. Use Node 22.24+ or 24 LTS with pnpm 10. The API and frontend must share one origin. The Vite-only preview can display the original menu but cannot authenticate or process orders without an API. Do not deploy only the static files.

## First deployment

1. Rotate the previously shared Atlas credential. Use a dedicated database user restricted to `readWrite` on `mwu_bce`, a new password, TLS, and allowlist the server's outbound IP only. Use an Atlas replica set supporting transactions. Back up existing data first.
2. Run from the repository root:

```sh
pnpm install --frozen-lockfile
pnpm --dir backend install --frozen-lockfile
pnpm build
pnpm --dir backend test
```

The tests run against an ephemeral MongoDB replica set, not Atlas. The first test downloads a MongoDB binary. Production needs the complete `backend/`, `frontend/catalog.ts` for initial menu data and the root `dist/`. Never put secrets in `public`, `dist`, a VITE_ variable or Git.

3. Configure the Node host's private environment, or copy `backend/env.example` to `backend/.env` with permissions 600. Set `MONGODB_URI` to the new Atlas drivers URI (URL-encode password characters) and `APP_ORIGIN` to the exact HTTPS origin. Never paste the new URI into chat. `PORT` defaults to 3000. For local access use `http://localhost:3000`.
4. Run `pnpm --dir backend start` under a service manager on a Node-capable host. Express listens on loopback. Reverse proxy all paths through HTTPS to that port; configure the proxy to overwrite forwarded IP headers and allow up to 3 MB requests. Set `TRUST_LOCAL_PROXY=yes` only with the trusted loopback proxy. Verify `/api/session` returns JSON. Use one process until rate limits have a shared store.
5. Create each staff account from the server console. Supply STAFF_NAME, STAFF_ROLE (owner, cashier or waiter), STAFF_PHONE (Ethiopian mobile), STAFF_PASSWORD (unique, at least 12 characters) through temporary secret injection for `pnpm --dir backend staff`. Remove those variables after each invocation. The command only creates accounts, never promotes an existing public account. No staff credentials are bundled. Public registration only creates customers.
6. Owner signs in → Tables & QR → add each real table → print QR codes on the final domain. The menu and categories are inserted only on first setup. There are no sample users, tables, orders or revenue. Verify availability, actual product photos, both price lists and university eligibility before opening.

## Service and payment

Customers can browse anonymously, sign in to save favorites and request an order, then pay cash at the counter using their ticket number within 15 minutes. An unpaid request is not counted as revenue or sent for preparation. Cashiers must verify the amount and receipt before marking it paid. For assisted orders, the cashier verifies the pricing tier, collects cash and creates a paid ticket. Cashier calls to kitchen, then marks ready. Waiter verifies the customer's bono and marks served. Service tickets are not fiscal receipts. Use the official paper records for daily reconciliation.

No StarPay push or bank verification is implemented. Do not treat this software as a payment processor. Obtain merchant documentation and test credentials before implementing signed callbacks, reconciliation, reversals and failure recovery. Do not request a customer's PIN.

## Release gates

Run staging acceptance on real phones and staff devices. Verify role-specific access, expired sessions, duplicate checkout, table sharing, printing, photo uploads, backup restore and cash reconciliation. Review staff MFA, customer phone verification/recovery, refunds, retention, audit log permissions, privacy and local fiscal requirements before public use. Table links identify a table, not physical presence. Session reads currently include all authorized order history; paginate and load-test before scaling. Back up the database (including photos) and set alerts and retention policies. Do not log bodies, cookies or database URIs.
