# ClosingBite

Bakeries, cafés and restaurants post leftover food at a discount before closing time.
Customers find nearby deals, reserve online, get a pickup code, and pay at the shop.

**ADS Lab (CS431L) · Section V-12 · Instructor: Muhammad Husnain Aslam**

---

## Team and who owns what

| Member | Module | Your files |
|---|---|---|
| **Nouman** | Login system + Making orders | `prisma/`, `supabase/auth-trigger.sql`, `authService.ts`, `middleware.ts`, `/role`, `/profile`, `/reserve/[id]`, `/orders/[id]`, `createOrder()`, `cancelOrder()`, `getOrder()` |
| **Fatima** | Shop owner panel | `shopService.ts`, `reportService.ts`, `/merchant`, `/merchant/shop`, `/merchant/orders`, `/merchant/reports`, `/orders`, Google login, `auth/callback` |
| **Munazza** | Sign up + Posting food | `listingService.ts`, `/merchant/listings`, `/merchant/templates`, `/api/cron`, `/signup`, `/verify-email`, `markNoShows()` |
| **Batool** | Sign in + Customer browsing | `browseService.ts`, `/` (home), `/map`, `/shop/[id]`, `/signin`, `/forgot-password`, `/reset-password`, `LogoutButton` |
| **Safiullah** | Order flow testing | Explains and tests reserve, pickup code and cancel |

Every file starts with an `OWNER:` comment.


---

## First time setup

You need **Node.js 18 or 20** and **Git**.

```bash
git clone https://github.com/Nouman-Qamar/Closing-byte-Dusk-Deal.git
cd Closing-byte-Dusk-Deal
npm install
```

Copy `.env.example` to `.env` and paste the values from Nouman (team Supabase project).

```bash
npx prisma migrate dev     # creates the tables (only Nouman the first time)
npm run dev                # open http://localhost:3000
```

### Build your pages before login works (DEV_USER_ID)

After `npm run db:seed`, put a seed user's id in your `.env`:

```
DEV_USER_ID="11111111-1111-4111-8111-111111111111"   # act as Ali (shop owner)
DEV_USER_ID="33333333-3333-4333-8333-333333333333"   # act as Sara (customer)
```

Now `getCurrentUser()` returns that user and protected pages open without logging in.
Restart `npm run dev` after changing `.env`. Empty it to test real login.

### Ready for everyone (built by Nouman)

- `getCurrentUser()`, `requireUser()`, `requireRole()`, `homeFor()` in `src/server/services/authService.ts`
- `/api/me`, `/api/role`, `/role` page
- `middleware.ts` (keeps users logged in, blocks protected pages)
- `merchant/layout.tsx` only lets shop owners in
- Seed data: 2 shops (Johar Town, Gulberg), 10 listings, 7 orders
- Orders (Nouman): `createOrder()` (transaction + row lock), `cancelOrder()`, `getOrder()`, `/reserve/[id]`, `/orders/[id]`, `/profile`
- `errorResponse(e)` in `src/server/http.ts` + `AppError` in `src/server/errors.ts` turn errors into clean JSON responses

In a page:
```ts
const user = await requireRole("MERCHANT");   // redirects if not allowed
```
In an API route:
```ts
const user = await getCurrentUser();
if (!user) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
```

Other useful commands:

| Command | What it does |
|---|---|
| `npm run dev` | Run the app |
| `npm run build` | Check everything compiles before you push |
| `npm run db:seed` | Fill the database with fake data |
| `npm run db:studio` | See the database tables in the browser |

---

## Folder structure

```
prisma/
  schema.prisma          the 6 tables (only Nouman edits)
  seed.ts                fake data for testing
supabase/
  auth-trigger.sql       copies new users into the User table
  check-constraints.sql  CHECK rules for Listing
src/
  app/
    (auth)/              signin, signup, verify-email, forgot/reset password, role
    (customer)/          home, map, shop/[id], reserve/[listingId], orders, profile
    merchant/            dashboard, shop, listings, templates, orders, reports
    api/                 backend routes (each file says its owner)
    auth/callback/       Supabase redirect after Google / email link
  components/            layout (navbar), auth, browse, merchant, orders
  server/services/       business logic + database queries (the real backend)
  lib/                   prisma, supabase clients, theme, validators, utils
  types/                 shared types = the contracts between members
  middleware.ts          route protection
```

**How a request flows:** page (frontend) -> `/api/...` route -> `server/services/...` -> Prisma -> PostgreSQL.

---

## Team rules

1. **Never push to `main`.** Work on your branch, open a Pull Request.
2. **Only Nouman edits `prisma/schema.prisma`.** Need a column? Ask.
3. **Don't change the theme** (`globals.css`, `tailwind.config.ts`, `components/layout`, `components/ui`). It is copied from the original app.
4. **Don't change someone else's function.** If you need something different, ask them.
5. **Never push `.env`.** It has our database password.
6. Run `npm run build` before opening a PR.

## Stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Prisma · PostgreSQL (Supabase) · Supabase Auth · Leaflet + OpenStreetMap
