-- ============================================================
-- CHECK constraints (Prisma can't write these, so we add them in SQL).
-- OWNER: Munazza (Member 3) - send to Nouman to add in a migration.
-- ============================================================
-- Table and column names are quoted because Prisma creates them in camelCase.
-- Run in Supabase: SQL Editor -> New query -> paste -> Run.
-- Run it only ONCE. Running it again gives "constraint already exists".

-- price must be more than 0
ALTER TABLE "Listing"
  ADD CONSTRAINT listing_price_positive
  CHECK ("price" > 0);

-- stock can never go below 0 (stops overselling)
ALTER TABLE "Listing"
  ADD CONSTRAINT listing_quantity_left_not_negative
  CHECK ("quantityLeft" >= 0);

-- stock left can never be more than the quantity posted
ALTER TABLE "Listing"
  ADD CONSTRAINT listing_quantity_left_max
  CHECK ("quantityLeft" <= "quantity");

-- discounted price can't be higher than the original price
ALTER TABLE "Listing"
  ADD CONSTRAINT listing_price_not_above_original
  CHECK ("price" <= "originalPrice");

-- pickup must end after it starts
ALTER TABLE "Listing"
  ADD CONSTRAINT listing_pickup_window_valid
  CHECK ("pickupEnd" > "pickupStart");