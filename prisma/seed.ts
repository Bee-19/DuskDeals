/**
 * Seed data - fake users, shops, listings and orders so everyone can build
 * their pages before the real forms are ready.
 * OWNER: Nouman
 * Run: npm run db:seed   (safe to run again - it resets only the seed rows)
 *
 * Seed users are NOT real logins (they are not in Supabase Auth).
 * To "act as" one while developing, put its id in .env as DEV_USER_ID.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const SEED = {
  merchantAli: "11111111-1111-4111-8111-111111111111",
  merchantSana: "22222222-2222-4222-8222-222222222222",
  customerSara: "33333333-3333-4333-8333-333333333333",
  shopAli: "aaaaaaaa-0000-4000-8000-000000000001",
  shopSana: "aaaaaaaa-0000-4000-8000-000000000002",
};

const hoursFromNow = (h: number) => new Date(Date.now() + h * 3600_000);
const daysAgo = (d: number, hour = 21) => {
  const t = new Date();
  t.setDate(t.getDate() - d);
  t.setHours(hour, 15, 0, 0);
  return t;
};

async function main() {
  const shopIds = [SEED.shopAli, SEED.shopSana];

  // 1. clean old seed rows (children first because of foreign keys)
  await prisma.orderItem.deleteMany({ where: { order: { shopId: { in: shopIds } } } });
  await prisma.order.deleteMany({ where: { shopId: { in: shopIds } } });
  await prisma.listing.deleteMany({ where: { shopId: { in: shopIds } } });
  await prisma.listingTemplate.deleteMany({ where: { shopId: { in: shopIds } } });

  // 2. users
  const users = [
    { id: SEED.merchantAli, email: "ali.bakery@seed.closingbite", name: "Ali Raza", role: "MERCHANT" as const },
    { id: SEED.merchantSana, email: "sana.cafe@seed.closingbite", name: "Sana Khan", role: "MERCHANT" as const },
    { id: SEED.customerSara, email: "sara@seed.closingbite", name: "Sara Ahmed", role: "CUSTOMER" as const },
  ];
  for (const u of users) {
    await prisma.user.upsert({ where: { id: u.id }, update: u, create: u });
  }

  // 3. shops (real Lahore locations)
  const shops = [
    { id: SEED.shopAli, ownerId: SEED.merchantAli, name: "Ali's Bakery", category: "Bakery", address: "Block G1, Johar Town, Lahore", lat: 31.4697, lng: 74.2728, closingTime: "22:30" },
    { id: SEED.shopSana, ownerId: SEED.merchantSana, name: "Crumbs Café", category: "Cafe", address: "MM Alam Road, Gulberg III, Lahore", lat: 31.5115, lng: 74.3436, closingTime: "23:00" },
  ];
  for (const s of shops) {
    await prisma.shop.upsert({ where: { id: s.id }, update: s, create: s });
  }

  // 4. tonight's listings
  const live = [
    { shopId: SEED.shopAli, title: "Butter croissant", originalPrice: 300, price: 150, quantity: 5, left: 5, endsIn: 3 },
    { shopId: SEED.shopAli, title: "Chicken sandwich", originalPrice: 450, price: 220, quantity: 4, left: 4, endsIn: 3 },
    { shopId: SEED.shopAli, title: "Brownie box (4 pcs)", originalPrice: 600, price: 280, quantity: 6, left: 2, endsIn: 2 },
    { shopId: SEED.shopAli, title: "Bread loaf", originalPrice: 200, price: 110, quantity: 8, left: 8, endsIn: 4 },
    { shopId: SEED.shopAli, title: "Garlic bread", originalPrice: 250, price: 120, quantity: 3, left: 0, endsIn: 3, status: "SOLD_OUT" as const },
    { shopId: SEED.shopSana, title: "Cinnamon roll", originalPrice: 300, price: 180, quantity: 5, left: 5, endsIn: 3 },
    { shopId: SEED.shopSana, title: "Club sandwich", originalPrice: 650, price: 350, quantity: 3, left: 3, endsIn: 2 },
    { shopId: SEED.shopSana, title: "Blueberry muffin", originalPrice: 280, price: 140, quantity: 6, left: 1, endsIn: 1 },
    { shopId: SEED.shopSana, title: "Pasta bowl", originalPrice: 900, price: 450, quantity: 2, left: 2, endsIn: 4 },
    { shopId: SEED.shopSana, title: "Cheesecake slice", originalPrice: 550, price: 300, quantity: 4, left: 0, endsIn: -1, status: "EXPIRED" as const },
  ];
  const listingIds: string[] = [];
  for (const l of live) {
    const created = await prisma.listing.create({
      data: {
        shopId: l.shopId,
        title: l.title,
        originalPrice: l.originalPrice,
        price: l.price,
        quantity: l.quantity,
        quantityLeft: l.left,
        pickupStart: hoursFromNow(Math.min(-1, l.endsIn - 2)), // always before pickupEnd
        pickupEnd: hoursFromNow(l.endsIn),
        status: l.status ?? "LIVE",
      },
    });
    listingIds.push(created.id);
  }

  // 5. daily templates
  await prisma.listingTemplate.createMany({
    data: [
      { shopId: SEED.shopAli, title: "Butter croissant", originalPrice: 300, price: 150, quantity: 5, startTime: "21:00", pickupEndTime: "22:30" },
      { shopId: SEED.shopSana, title: "Cinnamon roll", originalPrice: 300, price: 180, quantity: 5, startTime: "21:30", pickupEndTime: "23:00" },
    ],
  });

  // 6. orders over the last 7 days (for reports + order history)
  const orders = [
    { code: "CB-SD01", shopId: SEED.shopAli, listing: 0, qty: 2, price: 150, status: "RESERVED" as const, at: new Date() },
    { code: "CB-SD02", shopId: SEED.shopAli, listing: 1, qty: 1, price: 220, status: "COLLECTED" as const, at: daysAgo(1) },
    { code: "CB-SD03", shopId: SEED.shopAli, listing: 3, qty: 3, price: 110, status: "COLLECTED" as const, at: daysAgo(2) },
    { code: "CB-SD04", shopId: SEED.shopAli, listing: 2, qty: 1, price: 280, status: "NO_SHOW" as const, at: daysAgo(3) },
    { code: "CB-SD05", shopId: SEED.shopAli, listing: 0, qty: 2, price: 150, status: "COLLECTED" as const, at: daysAgo(5) },
    { code: "CB-SD06", shopId: SEED.shopSana, listing: 5, qty: 2, price: 180, status: "COLLECTED" as const, at: daysAgo(1) },
    { code: "CB-SD07", shopId: SEED.shopSana, listing: 6, qty: 1, price: 350, status: "CANCELLED" as const, at: daysAgo(4) },
  ];
  for (const o of orders) {
    await prisma.order.create({
      data: {
        userId: SEED.customerSara,
        shopId: o.shopId,
        pickupCode: o.code,
        status: o.status,
        total: o.qty * o.price,
        createdAt: o.at,
        collectedAt: o.status === "COLLECTED" ? o.at : null,
        items: { create: { listingId: listingIds[o.listing], qty: o.qty, price: o.price } },
      },
    });
  }

  console.log("Seed done: 3 users, 2 shops, 10 listings, 2 templates, 7 orders");
  console.log("Act as a merchant while developing:  DEV_USER_ID=" + SEED.merchantAli);
  console.log("Act as a customer while developing:  DEV_USER_ID=" + SEED.customerSara);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
