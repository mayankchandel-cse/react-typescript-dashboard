# Demo Store — Invoice Dashboard

A small-business store / invoice tracker dashboard built in **React + TypeScript (Vite)**. It is a fully client-side, working app — no server, no accounts, no real customers. All data is generic demo/sample data, labelled as such in the UI.

## What it does

- **Live totals:** total revenue (Paid), outstanding amount (Pending + Overdue), total invoice count, and overdue count — all recalculated from the current records.
- **Full CRUD:** add, edit and delete invoices (invoice no., customer, item/product, amount, status, date) via a modal form with validation, plus a one-click "Mark Paid" action and a delete confirmation.
- **Search, filter & sort:** search by customer, invoice number or item; filter by status (Paid / Pending / Overdue); sort by date or amount.
- **Persistence:** records are saved to `localStorage`, so changes survive a page reload. A "Reset demo data" button restores the original 8 sample invoices.
- **Export:** download the currently filtered list as a CSV file.

## Stack

- React 19 + TypeScript
- Vite 8 (build tooling, `tsc -b && vite build`)
- Plain CSS (no UI framework)
- Browser `localStorage` for persistence

## How to run

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173 by default)
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build locally
```

## Demo data

The 8 seeded invoices (e.g. "Aarav Sharma — Wireless Headphones, ₹2,499") are invented sample records for demonstration only.
