# brume° — skincare colour-world store

**Live:** https://jackmia220022-ux.github.io/brume-skincare/
**Admin (demo):** https://jackmia220022-ux.github.io/brume-skincare/admin/ — PIN `2468`

A production-grade front-end recreation inspired by SmartDuke's "Brume" Shopify-theme reel:
every product floods the whole store with its colour. Six products (Jasmine Hand Cream, Dew Serum,
Cloud Cream, Rose Mist, Night Oil, Milk Cleanser), each with its own colour world, giant product word,
floating ingredients, animated shelf, twelve-ingredient cards, a scroll-driven four-step ritual,
product pages with size variants + 3-image galleries, bag drawer, demo checkout, search, wishlist,
€/$/৳ currency, and a full demo admin panel (dashboard, products, inventory, media, orders, customers,
promotions, content, settings, analytics, backup).

This is a real storefront build (Next.js + Tailwind, static export on GitHub Pages), **not** a Shopify
theme file. Checkout, accounts and the admin PIN are clearly-labelled demos: data lives in the browser
(localStorage), no real payments, auth, inventory sync or emails. A real store needs a backend.

Product imagery is original AI-generated artwork in the reel's style; no reel frames are used.
Prices/sizes/reviews for Dew, Rose and Milk were not legible in the reel and are invented in-voice.

## Run locally
```bash
npm install
npm run dev
```
