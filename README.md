# DuskDeals 

A web app where bakeries, cafes and restaurants post their leftover food at a discount before closing time.
Customers find nearby deals, reserve them online, get a pickup code and pay cash at the shop.

**Advanced Database Systems Lab (CS431L), UMT**

## Team

| Name | GitHub |
|---|---|
| Munazza Anwar | [@MunazzaAnwar](https://github.com/MunazzaAnwar) |
| Batool Qutubuddin | [@Bee-19](https://github.com/Bee-19) |

## Who did what

### Munazza Anwar: project setup, database and shop owner side

- Project setup: Next.js, TypeScript, Tailwind, Prisma config files
- Database: `prisma/schema.prisma` (tables and relations) and the migration
- Supabase SQL: auth trigger and CHECK constraints (`supabase/`)
- Sign up and email verification pages (`/signup`, `/verify-email`)
- Choose role page (`/role`)
- Shop owner panel (`/merchant`): dashboard, shop profile with map location, listings, new listing, daily templates, orders board, reports
- Shop owner APIs: `/api/listings`, `/api/templates`, `/api/shops`, `/api/reports`, `/api/merchant/orders`, `/api/cron`
- Services: `listingService`, `templateService`, `shopService`, `reportService`, `dashboardService`
- Shared code: `src/lib`, `src/types`, `src/hooks`, layout and UI components

### Batool Qutubuddin: login, customer side and orders

- Sign in, forgot password and reset password pages
- Google login and email link callback (`/auth/callback`)
- Middleware that protects pages when the user is not logged in
- Customer pages: home with search and filters, map of nearby shops, shop page, reserve, my orders, order details with pickup code and QR, profile
- Customer APIs: `/api/search`, `/api/nearby`, `/api/orders`, `/api/me`, `/api/role`
- Services: `authService`, `browseService`, `orderService`
- Error handling (`src/server/http.ts`, `src/server/errors.ts`)
- Components: browse, orders, auth (Google and sign out buttons), profile

## Main features

1. Sign up with email verification, sign in, Google login, forgot and reset password
2. Pick a role once: customer or shop owner
3. Shop owner creates a shop and sets its location on a map
4. Shop owner posts leftover food, marks it sold out, closes or reopens the shop, and uses daily templates
5. Customer searches deals and sees nearby shops on a map
6. Customer reserves food. Stock is reduced inside a database transaction, so an item is never oversold
7. Customer gets a pickup code and QR. The shop owner enters the code to complete the order
8. Order history for customers and reports for shop owners

## How a request works

```
Page  ->  /api route  ->  service  ->  Prisma  ->  PostgreSQL (Supabase)
```

- The page sends a request to an API route
- The API route checks who is logged in, checks the role and validates the data
- The service has the main logic and talks to the database through Prisma
- Supabase gives us the PostgreSQL database and the login system

## Run the project

You need Node.js 18 or 20.

```bash
git clone https://github.com/Bee-19/DuskDeals.git
cd DuskDeals
npm install
```

Make a copy of `.env.example`, name it `.env` and add the Supabase keys (shared privately, never pushed).

```bash
npm run dev
```

Open http://localhost:3000

## Tech stack

Next.js 14, TypeScript, Tailwind CSS, Prisma, PostgreSQL (Supabase), Supabase Auth, Leaflet and OpenStreetMap

