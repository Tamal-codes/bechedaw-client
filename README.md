# Bechedaw.com – Community Buy & Sell Marketplace

A modern marketplace for pre-owned goods, built with **Next.js (App Router)**, **TypeScript** and **Tailwind CSS**.

**Live site:** https://bechedaw-client-fmkv.vercel.app
**Server repository:** https://github.com/Tamal-codes/bechedaw-server

## Purpose

People in Bangladesh often sell used items in scattered social media groups with no trust, no search and unsafe payments. Bechedaw.com gives them one verified marketplace with seller approval, moderated listings, secure online payment, reviews and an AI shopping assistant.

## Key features

- Three roles with separate dashboards: **Admin, Seller and Buyer**
- BetterAuth authentication (MongoDB adapter, JWT), protected routes, session kept after refresh
- Register as buyer or seller, or apply later from "Become a Seller"
- Browse with server side search, filters, sorting and pagination
- Listing details, wishlist, checkout and **Stripe** payment
- Order tracking, delivery confirmation, reviews and ratings
- Seller dashboard: create, edit and delete listings, sales, purchases, revenue charts
- Admin dashboard: users, sellers, listings, categories, orders, refunds, transactions, reviews and analytics charts
- **Bechedaw Assistant**: AI chat that finds real listings (Google Gemini through the backend)
- Notifications, skeleton loaders, custom 404 and unauthorized pages, fully responsive design
- Animations with Framer Motion

## Test credentials

| Role | Email | Password |
|---|---|---|
| Admin | ADMIN_EMAIL | ADMIN_PASSWORD |
| Seller (approved) | SELLER_EMAIL | SELLER_PASSWORD |
| Buyer | BUYER_EMAIL | BUYER_PASSWORD |

Stripe test card: `4242 4242 4242 4242`, any future date, any CVC.

## npm packages used

PACKAGES_HERE

## Environment variables

Create `.env.local` (never commit it):

```
MONGODB_URI=
DB_NAME=bechedaw
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=
```

## Run locally

```
npm install
npm run dev
```