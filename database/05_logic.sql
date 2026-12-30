-- ============================================================
-- 05_logic.sql  |  ClosingBite (DuskDeals)
-- OWNER: Batool Qutubuddin
-- PL/pgSQL functions, the RPC action and the sign-up trigger.
-- ============================================================

-- ---------- 1. SCALAR function: total money a customer saved (collected orders) ----------
-- Returns one number. UI: My orders page -> "You saved Rs X so far"
CREATE FUNCTION public.customer_total_saved(p_user_id uuid)
RETURNS integer
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
    v_saved integer;
BEGIN
    SELECT COALESCE(SUM((l."originalPrice" - oi."price") * oi."qty"), 0)
      INTO v_saved
      FROM public."Order" o
      JOIN public."OrderItem" oi ON oi."orderId" = o."id"
      JOIN public."Listing"   l  ON l."id" = oi."listingId"
     WHERE o."userId" = p_user_id
       AND o."status" = 'COLLECTED';
    RETURN v_saved;
END;
$$;

-- ---------- 2. TABLE-VALUED function: 7-day report of one shop ----------
-- Reads the recursive-CTE view analytics.daily_orders.
-- UI: Reports page -> "Earnings per day" chart
CREATE FUNCTION public.shop_report(p_shop_id uuid)
RETURNS TABLE(day date, orders integer, earned integer)
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
    RETURN QUERY
    SELECT d.day, d.orders::integer, d.earned::integer
      FROM analytics.daily_orders d
     WHERE d.shop_id = p_shop_id
     ORDER BY d.day;
END;
$$;

-- ---------- 3. MULTI-STEP ACTION (RPC): reserve food ----------
-- Called from the Reserve button with supabase.rpc('place_order', ...).
-- All steps run in one transaction, so stock is never oversold:
--   1. check the user is a logged-in customer
--   2. lock the listing row and check stock (UPDATE ... WHERE quantityLeft >= qty)
--   3. mark it SOLD_OUT if nothing is left
--   4. make a unique pickup code
--   5. create the order and its item
CREATE FUNCTION public.place_order(p_listing_id uuid, p_qty integer)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user    uuid := auth.uid();
    v_role    "Role";
    v_listing "Listing"%ROWTYPE;
    v_code    text;
    v_order   uuid;
    v_chars   text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
BEGIN
    -- 1. who is calling?
    IF v_user IS NULL THEN
        RAISE EXCEPTION 'Please sign in first';
    END IF;
    SELECT "role" INTO v_role FROM "User" WHERE "id" = v_user;
    IF v_role IS DISTINCT FROM 'CUSTOMER' THEN
        RAISE EXCEPTION 'Only customers can reserve food';
    END IF;
    IF p_qty IS NULL OR p_qty < 1 OR p_qty > 10 THEN
        RAISE EXCEPTION 'Quantity must be between 1 and 10';
    END IF;

    -- 2. take the stock (this UPDATE locks the row until the transaction ends)
    UPDATE "Listing"
       SET "quantityLeft" = "quantityLeft" - p_qty
     WHERE "id" = p_listing_id
       AND "status" = 'LIVE'
       AND "quantityLeft" >= p_qty
       AND "pickupEnd" > (now() AT TIME ZONE 'UTC')
    RETURNING * INTO v_listing;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Sorry, this item is sold out or not available any more';
    END IF;

    -- 3. nothing left -> sold out
    IF v_listing."quantityLeft" = 0 THEN
        UPDATE "Listing" SET "status" = 'SOLD_OUT' WHERE "id" = p_listing_id;
    END IF;

    -- 4. unique pickup code like CB-4K7P
    LOOP
        SELECT 'CB-' || string_agg(substr(v_chars, 1 + floor(random() * length(v_chars))::int, 1), '')
          INTO v_code
          FROM generate_series(1, 4);
        EXIT WHEN NOT EXISTS (SELECT 1 FROM "Order" WHERE "pickupCode" = v_code);
    END LOOP;

    -- 5. the order + its item (price saved at the time of reserving)
    INSERT INTO "Order" ("userId", "shopId", "pickupCode", "total")
    VALUES (v_user, v_listing."shopId", v_code, v_listing."price" * p_qty)
    RETURNING "id" INTO v_order;

    INSERT INTO "OrderItem" ("orderId", "listingId", "qty", "price")
    VALUES (v_order, p_listing_id, p_qty, v_listing."price");

    RETURN json_build_object('orderId', v_order, 'pickupCode', v_code);
END;
$$;

-- Only logged-in users may call the RPC
REVOKE EXECUTE ON FUNCTION public.place_order(uuid, integer) FROM PUBLIC, anon;
GRANT  EXECUTE ON FUNCTION public.place_order(uuid, integer) TO authenticated;

-- ---------- 4. TRIGGER: copy every new sign-up into our User table ----------
-- Supabase Auth adds the person to auth.users (email or Google sign-up).
CREATE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public."User" ("id", "email", "name")
    VALUES (
        NEW."id",
        NEW."email",
        COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name')
    )
    ON CONFLICT ("id") DO NOTHING;
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
