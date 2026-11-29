# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a small Express application for POS billing, inventory, GST, invoices, and customer Khata credit.

- `server.js` wires middleware, static assets, API routers, and the printable invoice route.
- `routes/` contains HTTP handlers: `orders.js`, `products.js`, `customers.js`, and `reports.js`.
- `lib/` contains domain logic for storage, orders, inventory, pricing, tax, coupons, ledger, reports, invoices, and dates.
- `public/` contains the browser UI (`index.html`, `js/app.js`, and `css/style.css`).
- `data/db.json` is the file-backed operational store; treat it as application data, not test fixtures.
- `config.js` contains shop, tax, coupon, inventory, and admin-export settings.
- `docs/` contains repository documentation and diagrams.

There is currently no test directory or test framework.

## Build, Test, and Development Commands

Run commands from the repository root:

- `npm install` — install the dependencies declared in `package.json`.
- `npm start` — start the Express server on `PORT` or port `3000`.
- `npm test` — currently exits with an intentional “no test specified” error; update the script when tests are introduced.

Do not commit generated dependency directories or local secrets. The app writes changes directly to `data/db.json`.

## Coding Style & Naming Conventions

Use the existing CommonJS JavaScript style: two-space indentation, semicolons, single quotes, and `var` declarations. Keep route handlers thin and place reusable business rules in `lib/`. Use lower-case filenames matching the existing module names. Preserve the existing JSON response shapes and explicit status codes when extending APIs. No formatter or linter is configured, so keep formatting consistent with nearby code.

## Testing Guidelines

No automated tests or coverage requirements are configured. For changes, manually exercise the affected API/UI path and verify the resulting JSON data and report totals. If adding tests, place them in a new `test/` or `tests/` directory, use descriptive names such as `orders.cancel.test.js`, and add a working npm script.

## Commit & Pull Request Guidelines

Existing commits use short, lower-case descriptive subjects (for example, `invoice page for accountant`). Follow that style, keep each commit focused, and avoid mixing data edits with code changes. Pull requests should explain behavior changes, list verification steps, identify any `data/db.json` impact, and include screenshots for visible UI changes. Call out tax, inventory, Khata, or invoice changes explicitly.

## Security & Configuration Tips

Do not expose the hard-coded admin export key or real customer data. Review authentication, file-write concurrency, cancellation/inventory behavior, and invoice reconciliation before treating the app as production-ready.
