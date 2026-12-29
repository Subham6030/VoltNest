# VoltNest: lithium battery business demo

A working front-end demo with four connected parts. All data is fictional.

| File          | What it is |
|---------------|------------|
| `index.html`  | Business website: backup sizing tool, product range, dealer finder, enquiry form |
| `crm.html`    | CRM and sales: dashboard, pipeline, leads, quotations, dealers, warranty, team |
| `portal.html` | Dealer and distributor portal: tier pricing, ordering, invoices, warranty claims |
| `erp.html`    | Inventory and order ERP: orders, stock, transfers, purchasing, stock log, reports |

## Run it
Unzip and double-click `index.html`. No install or internet needed.

If your browser does not share data between pages when opened as files, run a local server in this folder:

    python -m http.server 8000     # then open http://localhost:8000

To put it online, upload the folder to any static host (Netlify, Vercel, GitHub Pages, cPanel).

## A 3-minute walkthrough
1. Website: size a backup, press **Quote this setup**, send the enquiry.
2. CRM: the lead is under **Pipeline > New**. Open it and create a quotation.
3. CRM **Quotations**: press **Convert to order**.
4. Dealer portal: place an order as any dealer.
5. ERP **Orders**: Confirm, pack and ship. Stock falls and the stock log records it.
6. Dealer portal: the order status has updated.

**Reset sample data** in any app's sidebar restores the starting state.

## Make it yours
- Company name, contacts, GST rate, dealer discounts: `assets/js/config.js`
- Products, dealers, sample orders: `assets/js/data.js` (then Reset sample data)
- Colours: top of `assets/css/styles.css`
- Some page text and the "VN-" product codes are in `site.js` and `data.js`.

## What this demo is not
It has no server, database or login. Data lives in one browser, and anyone can open any screen.
Before real use you need: a backend and database, user accounts with roles, server-side checks on
prices, stock and credit, GST-compliant invoicing, and payment integration.
Verify every product specification, warranty and price before showing it to customers.

Font: Archivo (SIL Open Font License, see `assets/fonts/OFL-LICENSE.txt`).
