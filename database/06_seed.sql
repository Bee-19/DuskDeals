-- ============================================================
-- 06_seed.sql  |  ClosingBite (DuskDeals)
-- OWNER: Batool Qutubuddin
-- Sample data for TESTING only. Run after 01 to 05.
-- Seed users are not real logins (they are not in Supabase Auth).
-- Sign up with your own email to use the app.
-- ============================================================

-- 6 shop owners + 4 customers
INSERT INTO public."User" ("id", "email", "name", "role") VALUES
    ('11111111-1111-4111-8111-000000000001', 'ali.raza@seed.closingbite', 'Ali Raza', 'MERCHANT'),
    ('11111111-1111-4111-8111-000000000002', 'sana.khan@seed.closingbite', 'Sana Khan', 'MERCHANT'),
    ('11111111-1111-4111-8111-000000000003', 'usman.tariq@seed.closingbite', 'Usman Tariq', 'MERCHANT'),
    ('11111111-1111-4111-8111-000000000004', 'hira.malik@seed.closingbite', 'Hira Malik', 'MERCHANT'),
    ('11111111-1111-4111-8111-000000000005', 'bilal.ahmed@seed.closingbite', 'Bilal Ahmed', 'MERCHANT'),
    ('11111111-1111-4111-8111-000000000006', 'ayesha.siddiqui@seed.closingbite', 'Ayesha Siddiqui', 'MERCHANT'),
    ('33333333-3333-4333-8333-000000000001', 'sara.ahmed@seed.closingbite', 'Sara Ahmed', 'CUSTOMER'),
    ('33333333-3333-4333-8333-000000000002', 'ahmed.nawaz@seed.closingbite', 'Ahmed Nawaz', 'CUSTOMER'),
    ('33333333-3333-4333-8333-000000000003', 'fatima.noor@seed.closingbite', 'Fatima Noor', 'CUSTOMER'),
    ('33333333-3333-4333-8333-000000000004', 'hassan.ali@seed.closingbite', 'Hassan Ali', 'CUSTOMER');

-- One shop per owner (real places in Lahore)
INSERT INTO public."Shop" ("id", "ownerId", "name", "category", "address", "lat", "lng", "closingTime") VALUES
    ('aaaaaaaa-0000-4000-8000-000000000001', '11111111-1111-4111-8111-000000000001', 'Ali''s Bakery', 'Bakery', 'Main Boulevard, Gulberg II, Lahore', 31.5204, 74.3487, '22:30'),
    ('aaaaaaaa-0000-4000-8000-000000000002', '11111111-1111-4111-8111-000000000002', 'Crumbs Cafe', 'Cafe', 'MM Alam Road, Gulberg III, Lahore', 31.5115, 74.3436, '23:00'),
    ('aaaaaaaa-0000-4000-8000-000000000003', '11111111-1111-4111-8111-000000000003', 'Lahori Tikka House', 'Restaurant', 'Mall Road, Lahore', 31.5546, 74.3294, '23:30'),
    ('aaaaaaaa-0000-4000-8000-000000000004', '11111111-1111-4111-8111-000000000004', 'Fresh Bake Studio', 'Bakery', 'Liberty Market, Gulberg III, Lahore', 31.5106, 74.3448, '22:00'),
    ('aaaaaaaa-0000-4000-8000-000000000005', '11111111-1111-4111-8111-000000000005', 'Chai Junction', 'Cafe', 'Garden Town, Lahore', 31.5036, 74.3216, '23:00'),
    ('aaaaaaaa-0000-4000-8000-000000000006', '11111111-1111-4111-8111-000000000006', 'Biryani Point', 'Restaurant', 'Shadman Market, Lahore', 31.5383, 74.3338, '23:00');

-- 3 items per shop: the first 2 are live tonight, the 3rd was yesterday (expired)
INSERT INTO public."Listing" ("id", "shopId", "title", "description", "originalPrice", "price", "quantity", "quantityLeft", "pickupStart", "pickupEnd", "status", "createdAt") VALUES
    ('bbbbbbbb-0000-4000-8000-000000000011', 'aaaaaaaa-0000-4000-8000-000000000001', 'Butter croissant', 'Freshly baked this morning', 300, 150, 6, 6, now() AT TIME ZONE 'UTC' - interval '1 hour', now() AT TIME ZONE 'UTC' + interval '2 hours', 'LIVE', now() AT TIME ZONE 'UTC' - interval '1 hour'),
    ('bbbbbbbb-0000-4000-8000-000000000012', 'aaaaaaaa-0000-4000-8000-000000000001', 'Chicken sandwich', 'Grilled chicken, mayo, lettuce', 450, 220, 5, 5, now() AT TIME ZONE 'UTC' - interval '1 hour', now() AT TIME ZONE 'UTC' + interval '3 hours', 'LIVE', now() AT TIME ZONE 'UTC' - interval '1 hour'),
    ('bbbbbbbb-0000-4000-8000-000000000013', 'aaaaaaaa-0000-4000-8000-000000000001', 'Brownie box (4 pcs)', 'Fudge brownies', 600, 280, 6, 0, now() AT TIME ZONE 'UTC' - interval '28 hours', now() AT TIME ZONE 'UTC' - interval '25 hours', 'EXPIRED', now() AT TIME ZONE 'UTC' - interval '28 hours'),
    ('bbbbbbbb-0000-4000-8000-000000000021', 'aaaaaaaa-0000-4000-8000-000000000002', 'Cinnamon roll', 'With cream cheese icing', 300, 180, 5, 5, now() AT TIME ZONE 'UTC' - interval '1 hour', now() AT TIME ZONE 'UTC' + interval '3 hours', 'LIVE', now() AT TIME ZONE 'UTC' - interval '1 hour'),
    ('bbbbbbbb-0000-4000-8000-000000000022', 'aaaaaaaa-0000-4000-8000-000000000002', 'Club sandwich', 'Triple layer with fries', 650, 350, 4, 4, now() AT TIME ZONE 'UTC' - interval '1 hour', now() AT TIME ZONE 'UTC' + interval '4 hours', 'LIVE', now() AT TIME ZONE 'UTC' - interval '1 hour'),
    ('bbbbbbbb-0000-4000-8000-000000000023', 'aaaaaaaa-0000-4000-8000-000000000002', 'Blueberry muffin', 'Soft muffin with real berries', 280, 140, 6, 0, now() AT TIME ZONE 'UTC' - interval '28 hours', now() AT TIME ZONE 'UTC' - interval '25 hours', 'EXPIRED', now() AT TIME ZONE 'UTC' - interval '28 hours'),
    ('bbbbbbbb-0000-4000-8000-000000000031', 'aaaaaaaa-0000-4000-8000-000000000003', 'Chicken tikka (half)', 'Charcoal grilled', 900, 450, 5, 5, now() AT TIME ZONE 'UTC' - interval '1 hour', now() AT TIME ZONE 'UTC' + interval '4 hours', 'LIVE', now() AT TIME ZONE 'UTC' - interval '1 hour'),
    ('bbbbbbbb-0000-4000-8000-000000000032', 'aaaaaaaa-0000-4000-8000-000000000003', 'Seekh kebab plate', '4 kebabs with naan', 700, 380, 6, 6, now() AT TIME ZONE 'UTC' - interval '1 hour', now() AT TIME ZONE 'UTC' + interval '2 hours', 'LIVE', now() AT TIME ZONE 'UTC' - interval '1 hour'),
    ('bbbbbbbb-0000-4000-8000-000000000033', 'aaaaaaaa-0000-4000-8000-000000000003', 'Daal mash', 'With 2 tandoori roti', 400, 200, 5, 0, now() AT TIME ZONE 'UTC' - interval '28 hours', now() AT TIME ZONE 'UTC' - interval '25 hours', 'EXPIRED', now() AT TIME ZONE 'UTC' - interval '28 hours'),
    ('bbbbbbbb-0000-4000-8000-000000000041', 'aaaaaaaa-0000-4000-8000-000000000004', 'Bread loaf', 'Whole wheat', 200, 110, 8, 8, now() AT TIME ZONE 'UTC' - interval '1 hour', now() AT TIME ZONE 'UTC' + interval '2 hours', 'LIVE', now() AT TIME ZONE 'UTC' - interval '1 hour'),
    ('bbbbbbbb-0000-4000-8000-000000000042', 'aaaaaaaa-0000-4000-8000-000000000004', 'Chocolate cake slice', 'Moist chocolate sponge', 350, 180, 6, 6, now() AT TIME ZONE 'UTC' - interval '1 hour', now() AT TIME ZONE 'UTC' + interval '3 hours', 'LIVE', now() AT TIME ZONE 'UTC' - interval '1 hour'),
    ('bbbbbbbb-0000-4000-8000-000000000043', 'aaaaaaaa-0000-4000-8000-000000000004', 'Cheese puff (3 pcs)', 'Flaky pastry', 240, 120, 7, 0, now() AT TIME ZONE 'UTC' - interval '28 hours', now() AT TIME ZONE 'UTC' - interval '25 hours', 'EXPIRED', now() AT TIME ZONE 'UTC' - interval '28 hours'),
    ('bbbbbbbb-0000-4000-8000-000000000051', 'aaaaaaaa-0000-4000-8000-000000000005', 'Doodh patti + rusk', 'Karak tea and 4 rusks', 250, 130, 8, 8, now() AT TIME ZONE 'UTC' - interval '1 hour', now() AT TIME ZONE 'UTC' + interval '3 hours', 'LIVE', now() AT TIME ZONE 'UTC' - interval '1 hour'),
    ('bbbbbbbb-0000-4000-8000-000000000052', 'aaaaaaaa-0000-4000-8000-000000000005', 'Bun kebab', 'Lahori style', 220, 120, 6, 6, now() AT TIME ZONE 'UTC' - interval '1 hour', now() AT TIME ZONE 'UTC' + interval '4 hours', 'LIVE', now() AT TIME ZONE 'UTC' - interval '1 hour'),
    ('bbbbbbbb-0000-4000-8000-000000000053', 'aaaaaaaa-0000-4000-8000-000000000005', 'Samosa (4 pcs)', 'Aloo samosa with chutney', 200, 100, 10, 0, now() AT TIME ZONE 'UTC' - interval '28 hours', now() AT TIME ZONE 'UTC' - interval '25 hours', 'EXPIRED', now() AT TIME ZONE 'UTC' - interval '28 hours'),
    ('bbbbbbbb-0000-4000-8000-000000000061', 'aaaaaaaa-0000-4000-8000-000000000006', 'Chicken biryani', 'Full plate with raita', 550, 280, 6, 6, now() AT TIME ZONE 'UTC' - interval '1 hour', now() AT TIME ZONE 'UTC' + interval '4 hours', 'LIVE', now() AT TIME ZONE 'UTC' - interval '1 hour'),
    ('bbbbbbbb-0000-4000-8000-000000000062', 'aaaaaaaa-0000-4000-8000-000000000006', 'Beef pulao', 'With salad', 600, 320, 5, 5, now() AT TIME ZONE 'UTC' - interval '1 hour', now() AT TIME ZONE 'UTC' + interval '2 hours', 'LIVE', now() AT TIME ZONE 'UTC' - interval '1 hour'),
    ('bbbbbbbb-0000-4000-8000-000000000063', 'aaaaaaaa-0000-4000-8000-000000000006', 'Shami kebab (4 pcs)', 'Homemade', 400, 200, 6, 0, now() AT TIME ZONE 'UTC' - interval '28 hours', now() AT TIME ZONE 'UTC' - interval '25 hours', 'EXPIRED', now() AT TIME ZONE 'UTC' - interval '28 hours');

-- One daily template per shop
INSERT INTO public."ListingTemplate" ("shopId", "title", "originalPrice", "price", "quantity", "startTime", "pickupEndTime") VALUES
    ('aaaaaaaa-0000-4000-8000-000000000001', 'Butter croissant', 300, 150, 6, '21:00', '22:30'),
    ('aaaaaaaa-0000-4000-8000-000000000002', 'Cinnamon roll', 300, 180, 5, '21:00', '22:30'),
    ('aaaaaaaa-0000-4000-8000-000000000003', 'Chicken tikka (half)', 900, 450, 5, '21:00', '22:30'),
    ('aaaaaaaa-0000-4000-8000-000000000004', 'Bread loaf', 200, 110, 8, '21:00', '22:30'),
    ('aaaaaaaa-0000-4000-8000-000000000005', 'Doodh patti + rusk', 250, 130, 8, '21:00', '22:30'),
    ('aaaaaaaa-0000-4000-8000-000000000006', 'Chicken biryani', 550, 280, 6, '21:00', '22:30');

-- 17 orders: collected over the last 6 days, a few cancelled / not collected, and 4 waiting for pickup tonight
INSERT INTO public."Order" ("id", "userId", "shopId", "pickupCode", "status", "total", "createdAt", "collectedAt") VALUES
    ('cccccccc-0000-4000-8000-000000000001', '33333333-3333-4333-8333-000000000001', 'aaaaaaaa-0000-4000-8000-000000000001', 'CB-S001', 'COLLECTED', 280, now() AT TIME ZONE 'UTC' - interval '1 days', now() AT TIME ZONE 'UTC' - interval '1 days'),
    ('cccccccc-0000-4000-8000-000000000002', '33333333-3333-4333-8333-000000000002', 'aaaaaaaa-0000-4000-8000-000000000002', 'CB-S002', 'COLLECTED', 280, now() AT TIME ZONE 'UTC' - interval '2 days', now() AT TIME ZONE 'UTC' - interval '2 days'),
    ('cccccccc-0000-4000-8000-000000000003', '33333333-3333-4333-8333-000000000003', 'aaaaaaaa-0000-4000-8000-000000000003', 'CB-S003', 'COLLECTED', 200, now() AT TIME ZONE 'UTC' - interval '3 days', now() AT TIME ZONE 'UTC' - interval '3 days'),
    ('cccccccc-0000-4000-8000-000000000004', '33333333-3333-4333-8333-000000000004', 'aaaaaaaa-0000-4000-8000-000000000004', 'CB-S004', 'COLLECTED', 240, now() AT TIME ZONE 'UTC' - interval '4 days', now() AT TIME ZONE 'UTC' - interval '4 days'),
    ('cccccccc-0000-4000-8000-000000000005', '33333333-3333-4333-8333-000000000001', 'aaaaaaaa-0000-4000-8000-000000000005', 'CB-S005', 'COLLECTED', 100, now() AT TIME ZONE 'UTC' - interval '5 days', now() AT TIME ZONE 'UTC' - interval '5 days'),
    ('cccccccc-0000-4000-8000-000000000006', '33333333-3333-4333-8333-000000000002', 'aaaaaaaa-0000-4000-8000-000000000006', 'CB-S006', 'COLLECTED', 400, now() AT TIME ZONE 'UTC' - interval '6 days', now() AT TIME ZONE 'UTC' - interval '6 days'),
    ('cccccccc-0000-4000-8000-000000000007', '33333333-3333-4333-8333-000000000003', 'aaaaaaaa-0000-4000-8000-000000000001', 'CB-S007', 'COLLECTED', 280, now() AT TIME ZONE 'UTC' - interval '1 days', now() AT TIME ZONE 'UTC' - interval '1 days'),
    ('cccccccc-0000-4000-8000-000000000008', '33333333-3333-4333-8333-000000000004', 'aaaaaaaa-0000-4000-8000-000000000002', 'CB-S008', 'COLLECTED', 280, now() AT TIME ZONE 'UTC' - interval '2 days', now() AT TIME ZONE 'UTC' - interval '2 days'),
    ('cccccccc-0000-4000-8000-000000000009', '33333333-3333-4333-8333-000000000001', 'aaaaaaaa-0000-4000-8000-000000000003', 'CB-S009', 'COLLECTED', 200, now() AT TIME ZONE 'UTC' - interval '3 days', now() AT TIME ZONE 'UTC' - interval '3 days'),
    ('cccccccc-0000-4000-8000-000000000010', '33333333-3333-4333-8333-000000000002', 'aaaaaaaa-0000-4000-8000-000000000004', 'CB-S010', 'COLLECTED', 240, now() AT TIME ZONE 'UTC' - interval '4 days', now() AT TIME ZONE 'UTC' - interval '4 days'),
    ('cccccccc-0000-4000-8000-000000000011', '33333333-3333-4333-8333-000000000003', 'aaaaaaaa-0000-4000-8000-000000000002', 'CB-S011', 'CANCELLED', 140, now() AT TIME ZONE 'UTC' - interval '2 days', NULL),
    ('cccccccc-0000-4000-8000-000000000012', '33333333-3333-4333-8333-000000000004', 'aaaaaaaa-0000-4000-8000-000000000005', 'CB-S012', 'CANCELLED', 200, now() AT TIME ZONE 'UTC' - interval '3 days', NULL),
    ('cccccccc-0000-4000-8000-000000000013', '33333333-3333-4333-8333-000000000002', 'aaaaaaaa-0000-4000-8000-000000000006', 'CB-S013', 'NO_SHOW', 200, now() AT TIME ZONE 'UTC' - interval '1 days', NULL),
    ('cccccccc-0000-4000-8000-000000000014', '33333333-3333-4333-8333-000000000001', 'aaaaaaaa-0000-4000-8000-000000000001', 'CB-S014', 'RESERVED', 150, now() AT TIME ZONE 'UTC' - interval '20 minutes', NULL),
    ('cccccccc-0000-4000-8000-000000000015', '33333333-3333-4333-8333-000000000002', 'aaaaaaaa-0000-4000-8000-000000000002', 'CB-S015', 'RESERVED', 360, now() AT TIME ZONE 'UTC' - interval '20 minutes', NULL),
    ('cccccccc-0000-4000-8000-000000000016', '33333333-3333-4333-8333-000000000003', 'aaaaaaaa-0000-4000-8000-000000000003', 'CB-S016', 'RESERVED', 450, now() AT TIME ZONE 'UTC' - interval '20 minutes', NULL),
    ('cccccccc-0000-4000-8000-000000000017', '33333333-3333-4333-8333-000000000004', 'aaaaaaaa-0000-4000-8000-000000000004', 'CB-S017', 'RESERVED', 220, now() AT TIME ZONE 'UTC' - interval '20 minutes', NULL);

INSERT INTO public."OrderItem" ("orderId", "listingId", "qty", "price") VALUES
    ('cccccccc-0000-4000-8000-000000000001', 'bbbbbbbb-0000-4000-8000-000000000013', 1, 280),
    ('cccccccc-0000-4000-8000-000000000002', 'bbbbbbbb-0000-4000-8000-000000000023', 2, 140),
    ('cccccccc-0000-4000-8000-000000000003', 'bbbbbbbb-0000-4000-8000-000000000033', 1, 200),
    ('cccccccc-0000-4000-8000-000000000004', 'bbbbbbbb-0000-4000-8000-000000000043', 2, 120),
    ('cccccccc-0000-4000-8000-000000000005', 'bbbbbbbb-0000-4000-8000-000000000053', 1, 100),
    ('cccccccc-0000-4000-8000-000000000006', 'bbbbbbbb-0000-4000-8000-000000000063', 2, 200),
    ('cccccccc-0000-4000-8000-000000000007', 'bbbbbbbb-0000-4000-8000-000000000013', 1, 280),
    ('cccccccc-0000-4000-8000-000000000008', 'bbbbbbbb-0000-4000-8000-000000000023', 2, 140),
    ('cccccccc-0000-4000-8000-000000000009', 'bbbbbbbb-0000-4000-8000-000000000033', 1, 200),
    ('cccccccc-0000-4000-8000-000000000010', 'bbbbbbbb-0000-4000-8000-000000000043', 2, 120),
    ('cccccccc-0000-4000-8000-000000000011', 'bbbbbbbb-0000-4000-8000-000000000023', 1, 140),
    ('cccccccc-0000-4000-8000-000000000012', 'bbbbbbbb-0000-4000-8000-000000000053', 2, 100),
    ('cccccccc-0000-4000-8000-000000000013', 'bbbbbbbb-0000-4000-8000-000000000063', 1, 200),
    ('cccccccc-0000-4000-8000-000000000014', 'bbbbbbbb-0000-4000-8000-000000000011', 1, 150),
    ('cccccccc-0000-4000-8000-000000000015', 'bbbbbbbb-0000-4000-8000-000000000021', 2, 180),
    ('cccccccc-0000-4000-8000-000000000016', 'bbbbbbbb-0000-4000-8000-000000000031', 1, 450),
    ('cccccccc-0000-4000-8000-000000000017', 'bbbbbbbb-0000-4000-8000-000000000041', 2, 110);

-- The 4 reservations tonight took stock from the live listings
UPDATE public."Listing" l
SET "quantityLeft" = l."quantityLeft" - r.qty
FROM (
    SELECT oi."listingId", SUM(oi."qty") AS qty
    FROM public."OrderItem" oi
    JOIN public."Order" o ON o."id" = oi."orderId"
    WHERE o."status" = 'RESERVED'
    GROUP BY oi."listingId"
) r
WHERE l."id" = r."listingId";
