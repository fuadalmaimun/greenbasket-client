# GreenBasket Client

Frontend for **GreenBasket – Smart Grocery Marketplace & Delivery System**
(Assignment 10, Category 07).

**Live URL:** https://greenbasket-client.vercel.app

## Project Links

- Client repository: https://github.com/fuadalmaimun/greenbasket-client
- Server repository: https://github.com/fuadalmaimun/greenbasket-server
- Live site: https://greenbasket-client-programing-hero1.vercel.app

## Purpose

Next.js App Router + TypeScript grocery marketplace connecting customers
with local stores. Customers browse, search, cart, checkout (Stripe or
Cash on Delivery), track orders and chat with a Gemini AI grocery
assistant. Store Managers run their own store; Admins control the whole
platform. Design follows the GreenBasket UI showcase: green/white,
rounded cards, dark-green dashboard sidebars, mobile bottom navigation.

## Key Features

- Home: 3-slider hero, shop by category, featured products, special offers, why choose us, how it works, testimonials, newsletter, Framer Motion animation
- Shop: debounced search, category sidebar, price-range + availability filters, sorting, server pagination with page numbers
- Product Details (private, login redirect-back): quantity selector, stock validation, related products, reviews
- Better Auth login/register + Google login, role choice (Store Manager / Normal User), pending manager approval
- JWT: Better Auth JWT plugin issues tokens; Axios interceptor attaches them to API calls and redirects on 401/403
- Cart with quantity controls, coupon discount, checkout delivery form, Stripe + COD, `/success` `/fail` `/cancel` pages
- Customer dashboard: overview chart, my cart, my orders with cancel, payment history, profile
- Store Manager dashboard: store overview, my products edit/delete, add product with ImgBB upload, manage orders
- Admin dashboard: platform stats + charts, manage users, categories CRUD, all orders, transactions, coupons
- AI Grocery Assistant chat widget, order tracking timeline, wishlist
- Loading skeletons, custom 404, error page, empty states, toast + SweetAlert confirmations, fully responsive

## Tech Stack / NPM Packages

- `next`, `react`, `react-dom` — Next.js App Router
- `better-auth`, `mongodb` — authentication + database
- `@tanstack/react-query` — data fetching and caching
- `axios` — API calls with JWT interceptor
- `tailwindcss`, `@tailwindcss/postcss`, `clsx`, `tailwind-merge`, `class-variance-authority` — shadcn-style UI
- `framer-motion` — animation
- `recharts` — dashboard charts
- `lucide-react` — icons
- `sweetalert2` — toast and confirmation dialogs
- `typescript`, `@types/*` — TypeScript

## Run Locally

```bash
npm install
cp .env.example .env.local   # fill in your values
npm run dev                  # http://localhost:3000
```

Start the GreenBasket server first (default `http://localhost:5000`).
Without `MONGODB_URI`, auth uses in-memory demo users and public pages
fall back to seed grocery data, so the site still renders fully.

## Demo Accounts

Create them while the client is running:

```bash
node scripts/create-demo-users.mjs
```

| Role | Email | Password |
| --- | --- | --- |
| Admin | fuadmaymun0@gmail.com | GreenAdmin@2026 |
| Store Manager | manager@gmail.com | Manager88 |
| Customer | customer@greenbasket.com | GreenCustomer@2026 |

The Store Manager account above is already approved and active
(store: Shopno store). A newly registered Store Manager starts as
**pending** — login as Admin, open **Manage Users** and click
**Approve**.

## Environment Variables

See `.env.example`. Names only — never commit real values:

- `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL`
- `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`
- `MONGODB_URI` — same Atlas database as the server
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — redirect URI: `<NEXT_PUBLIC_APP_URL>/api/auth/callback/google`
- `ADMIN_EMAIL` — this email becomes Admin when it registers
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

## Deploy on Vercel

Import this repo in Vercel, add the environment variables above
(with production URLs), and deploy. Set the server's `CLIENT_URL`
to this site's URL so JWT verification and CORS work.
