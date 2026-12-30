# DuskDeals (ClosingBite) - Database

CS431L ADBMS Lab · Munazza Anwar, Batool Qutubuddin

All SQL lives in `/database/`. The same 6 files are saved as queries in the Supabase SQL Editor with the same names.

## Run order

Run on a fresh Supabase project, in this order, in SQL Editor:

| # | File | What it creates |
|---|---|---|
| 1 | `01_schema.sql` | `pgcrypto` extension, `analytics` schema, ENUMs `Role`, `ListingStatus`, `OrderStatus` |
| 2 | `02_tables.sql` | 6 tables with PK, FK (ON DELETE CASCADE / RESTRICT), NOT NULL, DEFAULT, and indexes |
| 3 | `03_rules.sql` | Named UNIQUE and CHECK constraints, Row Level Security |
| 4 | `04_queries_views.sql` | 9 views in the `analytics` schema (joins, subquery, CTEs) |
| 5 | `05_logic.sql` | 3 PL/pgSQL functions + sign-up trigger |
| 6 | `06_seed.sql` | Sample data for testing only |

Files 01 to 05 run cleanly on an empty database. Test data is only in 06.

After that the app connects with the keys in `.env` (`npm install`, then `npm run dev`). No Prisma migrations are needed, because the tables come from these files.

## Tables

`User`, `Shop`, `Listing`, `ListingTemplate`, `Order`, `OrderItem` (all in `public`).
Reporting views are in the `analytics` schema.

## Requirement map

| Requirement | SQL file | Database object | Where in the app |
|---|---|---|---|
| PK, FK with ON DELETE, NOT NULL, DEFAULT | `02_tables.sql` | all 6 tables | every page |
| UNIQUE | `03_rules.sql` | `user_email_unique`, `shop_one_per_owner`, `order_pickup_code_unique` | sign up, create shop, reserve |
| CHECK | `03_rules.sql` | `listing_price_positive`, `listing_price_not_above_original`, `listing_quantity_left_valid`, `listing_pickup_window_valid`, `shop_category_valid`, `order_pickup_code_format`, ... | post a listing, create shop, reserve |
| INNER JOIN | `04_queries_views.sql` | `analytics.order_details` | Shop owner → Reports → "Recent orders" |
| LEFT JOIN + COALESCE | `04_queries_views.sql` | `analytics.shop_listing_stats`, `analytics.shop_sales_summary` | Reports → "Your listings", Dashboard → stat cards |
| SELF JOIN | `04_queries_views.sql` | `analytics.similar_shops` (Shop joined with Shop) | Reports → "Similar shops near you" |
| GROUP BY + HAVING | `04_queries_views.sql` | `analytics.busy_shops` | Reports → "Busy shops" |
| FULL OUTER JOIN | `04_queries_views.sql` | `analytics.shop_activity` | Reports → "All shops activity" |
| Correlated subquery (EXISTS) | `04_queries_views.sql` | `analytics.shops_with_live_deals` | Dashboard → "Shops live right now" |
| Regular CTE (WITH) | `04_queries_views.sql` | `analytics.top_saving_shops` | Dashboard → "Top shops on ClosingBite" |
| Recursive CTE (WITH RECURSIVE) | `04_queries_views.sql` | `analytics.daily_orders` (last 7 days, empty days = 0) | Reports → "Earnings per day" chart |
| 2+ views shown in the UI | `04_queries_views.sql` | all 9 views above | Dashboard and Reports |
| Scalar PL/pgSQL function | `05_logic.sql` | `public.customer_total_saved(user_id)` | Customer → My orders → "Total saved so far" |
| Table-valued function (RETURNS TABLE) | `05_logic.sql` | `public.shop_report(shop_id)` | Reports → "Earnings per day" chart |
| Multi-step action via `supabase.rpc()` | `05_logic.sql` | `public.place_order(listing_id, qty)` | Customer → Reserve button (`src/components/orders/ReserveForm.tsx`) |
| Trigger | `05_logic.sql` | `on_auth_user_created` → `public.handle_new_user()` | Sign up (copies the new account into `User`) |

## How `place_order` works (RPC)

One function call = one transaction:

1. Checks the caller is a logged-in customer (`auth.uid()`)
2. `UPDATE "Listing" SET quantityLeft = quantityLeft - qty WHERE quantityLeft >= qty`. This locks the row, so two people can't buy the last item
3. Marks the listing `SOLD_OUT` when nothing is left
4. Makes a unique pickup code like `CB-4K7P`
5. Inserts the `Order` and its `OrderItem`

If any step fails, everything is rolled back. Only the `authenticated` role can run it.

## Who did what

| Member | Files |
|---|---|
| Munazza Anwar | `01_schema.sql`, `02_tables.sql`, `03_rules.sql`, `04_queries_views.sql`, `analyticsService.ts`, Dashboard and Reports pages |
| Batool Qutubuddin | `05_logic.sql`, `06_seed.sql`, Reserve button (RPC), My orders (scalar function), `DB_README.md`, Vercel deploy |
