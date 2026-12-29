# VoltNest demo workspace

A single-page React app for the VoltNest LiFePO4 battery demo, combining the storefront and the CRM, dealer portal and ERP back-office in one routed frontend.

The original static HTML demo is left untouched in [`voltnest-demo/`](./voltnest-demo) for reference.

## Quick start

Requires Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the URL Vite prints (default <http://localhost:5173>; if that port is busy, Vite picks the next free one).

All commands are run from the workspace root. There is nothing to configure and no backend or API keys are needed.

## Portals and routes

| Area | URL | What it covers |
| --- | --- | --- |
| Storefront | `/` | Home, product catalogue (`/shop`, `/shop/:slug`), cart, guest checkout, order confirmation and tracking, dealer locator, quote request, backup sizer (`/backup-calculator`) |
| CRM and sales | `/crm` | Dashboard, drag-and-drop pipeline, leads (CSV export), quotations (convert to order), dealers, warranty claims, sales team |
| Dealer portal | `/portal` | Dealer overview, tier-priced ordering, order history, warranty requests, price list |
| ERP | `/erp` | Operations overview, order fulfilment, stock across warehouses, purchase orders, stock log, reports |

Every portal has a link to the others in its sidebar/header.

## Suggested demo flow

1. Open the storefront, add a battery to the cart and check out with the demo form (UPI, card or cash on delivery — no real payment is taken).
2. The order appears on the confirmation page, in `/erp/orders` (pick it from the order list) and as a linked "Won" lead in `/crm/leads`.
3. In ERP, confirm, pack, ship and deliver the order. Shipping deducts stock from the assigned warehouse and writes a stock-log entry.
4. Create/receive purchase orders and transfer or adjust stock in `/erp/inventory` and `/erp/purchasing`.
5. In the dealer portal, place a dealer order at tier pricing and pick it up in ERP.
6. In CRM, move leads across the pipeline, add follow-up notes, create a quotation and convert it to an order.
7. Use **Reset demo data** in any portal sidebar to restore the seeded sample data.

## Scripts

Run from the workspace root:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production into `app/dist` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run the TypeScript project build check |
| `npm run test` | Run the Vitest suite (pricing, checkout, stock, order rules) |

## Data and persistence

This is a frontend-only demo. All data lives in the browser's `localStorage`:

- `voltnest-v2` — demo database (products, stock, dealers, leads, orders, purchase orders, claims, stock movements)
- `voltnest-v2-cart` — storefront cart
- `vn-theme` — dark/light theme
- `vn-dealer` — selected dealer in the dealer portal (per browser session)

Data is seeded on first load and shared across browser tabs. Clearing site data or using **Reset demo data** restores the seed. Nothing is sent to a server.

Checkout totals, discounts, GST (18%), shipping (flat ₹999, free over ₹50,000), stock assignment and lead creation are recomputed in the shared store layer (`app/src/lib/store.ts`) from the submitted SKU/quantity list rather than trusted from the DOM.

## Project layout

```
app/
  public/            fonts, favicon, banner and product photos (images/)
  src/
    components/
      layout/        portal shell with sidebar navigation
      ui/            buttons, cards, modal, table, charts, invoice, product visual
    features/
      storefront/    public shop, cart, checkout, order, tracking, backup sizer
      crm/           pipeline, leads, quotations, dealers, warranty, team
      portal/        dealer portal pages
      erp/           orders, inventory, purchasing, movements, reports
    hooks/           useDb, useCart, useTheme
    lib/             types, config, seed, store, cart, formatting, CSV
    App.tsx          routes
    main.tsx         entry point
    index.css        Tailwind CSS v4 theme and base styles
```

The CRM, dealer portal and ERP route groups are lazy-loaded with `React.lazy` so the storefront bundle stays small.

## Deployment

`npm run build` outputs static files to `app/dist`. Because the app uses client-side routes (`/crm`, `/portal`, `/erp`, `/shop/...`), configure the host to rewrite unknown paths to `/index.html` (SPA fallback). `npm run preview` already handles this fallback.

## Image credits

Photos in `app/public/images/` are illustrative stock imagery, not photos of actual VoltNest products.

- Homepage banner background, HomeCell card photos: Rawpixel, CC0 (public domain).
- LFP cells (banner inset, SunStack cards): "Lithium Iron Phosphate LiFePO4 Cells 400 Ah Amp Hours 3.25 Volts - 5" by Yo-Co-Man, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), via Wikimedia Commons.
- Electric rickshaws (Cargo card): "Electric Rickshaws" by Sanu N, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), via Wikimedia Commons.
- Čezeta scooter (Swift 60V card): "Cezeta type 506 electric scooter" by Cezeta, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), via Wikimedia Commons.
- E-max scooter (Swift 72V card): "E-max electric scooter" by Jan Ainali, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), via Wikimedia Commons.
- Cell tower (TowerGuard card): "Lattice cell tower-2" by Wikideas1, CC0, via Wikimedia Commons.

## Demo caveats

- No authentication, authorisation or server-side validation. Do not enter real personal or payment data.
- Payments are simulated; "UPI (demo)" and "Card (demo)" mark orders paid immediately, cash on delivery stays unpaid until ERP records payment.
- Product specifications, prices, dealers, leads and claims are sample data and must be replaced before any customer-facing use.
- Stock is reserved only when an order is confirmed and deducted when it ships; this is a simplified demo model, not a production inventory ledger.
