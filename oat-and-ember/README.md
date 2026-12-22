# OAT & EMBER — Coffee Shop

A small e-commerce site for a fictional single-origin coffee roastery. Customers browse coffees, build a cart, check out for pickup or delivery, and track their order live.

## Features

- **Shop** with roast filters and search. Stock drops as orders are placed, and products show "Only X left" or "Sold out".
- **Options per product**: bag size (250 g or 1 kg, with a bulk price) and grind (whole bean, filter, espresso, French press).
- **Cart** that persists across reloads, with quantity controls and a live item count.
- **Checkout** with form validation (name, email, phone, delivery address), pickup or delivery pricing, and a stock check before the order is placed.
- **Live order tracking** page that moves through the stages of the order.
- **Roast schedule** in the top bar, with a countdown to the next batch.

## Run it

No build step is needed.

```bash
# Option 1: open index.html directly in a browser
# Option 2: serve the folder locally
python -m http.server 8000
# then visit http://localhost:8000
```

## Project structure

```
oat-and-ember/
├── index.html         Page shell and script order
├── css/styles.css     All styling
└── js/
    ├── products.js    Catalogue, sizes, grinds, delivery rules
    ├── store.js       Cart and order storage (localStorage)
    └── app.js         Router, pages, checkout, order tracking
```

## How it works

- **Routing** uses the URL hash (`#shop`, `#cart`, `#checkout`, `#order/OE-XXXX`, `#about`), so it works on static hosting such as GitHub Pages with no server.
- **Data** lives in `localStorage`. The cart is stored under `oe-cart` and orders under `oe-orders`. Stock is worked out from saved orders, so it goes down as orders come in.
- **Order tracking** is simulated. Stages advance based on time since the order was placed (see `STAGES` in `app.js`). The timings are shortened for the demo.

## Limitations

This is a front-end prototype. It has no backend, no real payments, and no emails. Orders only exist in the browser that placed them. Before using it for real sales, it would need:

- a server or serverless backend to store orders and stock centrally
- a payment provider such as Stripe or Razorpay
- transactional email for confirmations
- authentication for customer accounts and an admin view for the roastery

## Possible next steps

- Subscription plans (e.g. a bag every two weeks)
- A "Brew guide" page per coffee
- A real order backend with webhook-driven status updates

## Tech

HTML, CSS and vanilla JavaScript, with Google Fonts (Fraunces and Manrope).
