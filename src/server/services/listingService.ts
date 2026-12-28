/**
 * LISTING SERVICE - FR-3 Post leftover items
 * OWNER: Munazza (Member 3)
 * Used by: Batool (getListing, live listings), Nouman (getListing inside createOrder)
 * DB concepts: CHECK constraints, scheduled updates (cron)
 */
import type { ListingCard } from "@/types";
import type { ListingInput, TemplateInput } from "@/lib/validators";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/server/errors";
import { isUuid } from "@/lib/utils";

// Also load the shop, because ListingCard needs shop { id, name, lat, lng }
const listingInclude = {
  shop: { select: { id: true, name: true, lat: true, lng: true } },
};

// Turn a database listing into the ListingCard shape everyone uses
function toCard(listing: {
  id: string;
  title: string;
  originalPrice: number;
  price: number;
  quantityLeft: number;
  pickupEnd: Date;
  status: ListingCard["status"];
  shop: { id: string; name: string; lat: number; lng: number };
}): ListingCard {
  return {
    id: listing.id,
    title: listing.title,
    originalPrice: listing.originalPrice,
    price: listing.price,
    quantityLeft: listing.quantityLeft,
    pickupEnd: listing.pickupEnd.toISOString(),
    status: listing.status,
    shop: {
      id: listing.shop.id,
      name: listing.shop.name,
      lat: listing.shop.lat,
      lng: listing.shop.lng,
    },
  };
}

// Template times like "21:00" mean Pakistan time (UTC+5, no daylight saving).
// The server may run in UTC, so we convert "today at HH:MM in Pakistan" to a real Date.
const PK_OFFSET_MS = 5 * 60 * 60 * 1000;

function pakistanTodayAt(hhmm: string): Date {
  const [h, m] = hhmm.split(":").map(Number);
  const pk = new Date(Date.now() + PK_OFFSET_MS); // "now" shifted to Pakistan
  return new Date(
    Date.UTC(pk.getUTCFullYear(), pk.getUTCMonth(), pk.getUTCDate(), h, m) - PK_OFFSET_MS
  );
}

/** Post a new listing. quantityLeft starts = quantity, status = LIVE. */
export async function createListing(shopId: string, data: ListingInput): Promise<ListingCard> {
  const listing = await prisma.listing.create({
    data: {
      shopId,
      title: data.title,
      description: data.description,
      originalPrice: data.originalPrice,
      price: data.price,
      quantity: data.quantity,
      quantityLeft: data.quantity, // nothing sold yet
      status: "LIVE",
      pickupStart: new Date(), // pickup starts right now
      pickupEnd: new Date(data.pickupEnd),
    },
    include: listingInclude,
  });
  return toCard(listing);
}

export async function updateListing(id: string, shopId: string, data: Partial<ListingInput>): Promise<ListingCard> {
  if (!isUuid(id)) throw new AppError("Listing not found", 404);
  // Make sure the listing exists AND belongs to this shop
  const old = await prisma.listing.findFirst({ where: { id, shopId } });
  if (!old) throw new AppError("Listing not found", 404);

  // Use the new value if given, otherwise keep the old one
  const originalPrice = data.originalPrice ?? old.originalPrice;
  const price = data.price ?? old.price;
  const quantity = data.quantity ?? old.quantity;
  const pickupEnd = data.pickupEnd ? new Date(data.pickupEnd) : old.pickupEnd;

  // The same rules as listingSchema, checked on the final values
  if (price < 1 || price > originalPrice) throw new AppError("Price must be between 1 and the original price");
  if (quantity < 1 || quantity > 100) throw new AppError("Quantity must be between 1 and 100");
  if (isNaN(pickupEnd.getTime()) || pickupEnd.getTime() <= Date.now()) {
    throw new AppError("Pickup end time must be in the future");
  }

  // Change quantityLeft by the SAME amount the total changed (+2 or -2).
  // We use "increment" instead of writing a number we read earlier, so an order
  // placed at the same moment is not overwritten (no lost update / overselling).
  // When lowering, the WHERE makes sure enough unreserved stock is left.
  const delta = quantity - old.quantity;
  const { count } = await prisma.listing.updateMany({
    where: { id, shopId, quantityLeft: { gte: Math.max(0, -delta) } },
    data: {
      title: data.title,
      description: data.description,
      originalPrice,
      price,
      quantity,
      pickupEnd,
      quantityLeft: { increment: delta },
    },
  });
  if (count === 0) {
    throw new AppError("Some of these items are already reserved, so the quantity can't go that low", 409);
  }

  // Nothing left -> sold out. Stock added back -> live again.
  await prisma.listing.updateMany({ where: { id, status: "LIVE", quantityLeft: 0 }, data: { status: "SOLD_OUT" } });
  await prisma.listing.updateMany({
    where: { id, status: "SOLD_OUT", quantityLeft: { gt: 0 } },
    data: { status: "LIVE" },
  });

  const listing = await prisma.listing.findUniqueOrThrow({ where: { id }, include: listingInclude });
  return toCard(listing);
}

/** Merchant presses "Sold out" -> status SOLD_OUT, quantityLeft 0. */
export async function markSoldOut(id: string, shopId: string): Promise<void> {
  if (!isUuid(id)) throw new AppError("Listing not found", 404);
  // updateMany lets us filter by id AND shopId, so a merchant can't touch another shop's listing
  const result = await prisma.listing.updateMany({
    where: { id, shopId },
    data: { status: "SOLD_OUT", quantityLeft: 0 },
  });
  if (result.count === 0) throw new AppError("Listing not found", 404);
}

/** "Close shop for tonight" -> every LIVE listing of this shop becomes CLOSED. */
export async function closeShopForTonight(shopId: string): Promise<void> {
  // One query updates all the rows
  await prisma.listing.updateMany({
    where: { shopId, status: "LIVE" },
    data: { status: "CLOSED" },
  });
}

/** "Open shop again" -> CLOSED listings that still have stock and pickup time left become LIVE again. */
export async function reopenShop(shopId: string): Promise<number> {
  const result = await prisma.listing.updateMany({
    where: { shopId, status: "CLOSED", quantityLeft: { gt: 0 }, pickupEnd: { gt: new Date() } },
    data: { status: "LIVE" },
  });
  return result.count; // how many listings opened again
}

/**
 * CONTRACT with Nouman + Batool - don't change the return shape without telling them.
 * Returns { id, title, price, quantityLeft, ... } or null.
 */
export async function getListing(id: string): Promise<ListingCard | null> {
  if (!isUuid(id)) return null;
  const listing = await prisma.listing.findUnique({
    where: { id },
    include: listingInclude,
  });
  return listing ? toCard(listing) : null;
}

/** All listings of one shop (merchant's "My listings" page). */
export async function getShopListings(shopId: string): Promise<ListingCard[]> {
  const listings = await prisma.listing.findMany({
    where: { shopId },
    include: listingInclude,
    orderBy: { pickupEnd: "desc" }, // newest first
  });
  return listings.map(toCard);
}

// ---------- daily templates ----------
export async function createTemplate(shopId: string, data: TemplateInput): Promise<void> {
  await prisma.listingTemplate.create({
    data: {
      shopId,
      title: data.title,
      originalPrice: data.originalPrice,
      price: data.price,
      quantity: data.quantity,
      startTime: data.startTime,
      pickupEndTime: data.pickupEndTime,
      active: true,
    },
  });
}

// ---------- cron jobs (called from /api/cron) ----------

/** UPDATE "Listing" SET status = 'EXPIRED' WHERE status = 'LIVE' AND "pickupEnd" < now() */
export async function expireListings(): Promise<number> {
  const result = await prisma.listing.updateMany({
    where: { status: "LIVE", pickupEnd: { lt: new Date() } },
    data: { status: "EXPIRED" },
  });
  return result.count; // how many listings expired
}

/** For each active template whose startTime (Asia/Karachi) has passed today, create a listing (once per day). */
export async function postTemplates(): Promise<number> {
  const now = new Date();
  const templates = await prisma.listingTemplate.findMany({ where: { active: true } });

  // Today in Pakistan time: from 00:00 up to the next 00:00
  const dayStart = pakistanTodayAt("00:00");
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

  let created = 0;

  for (const t of templates) {
    const startAt = pakistanTodayAt(t.startTime);
    const endAt = pakistanTodayAt(t.pickupEndTime);

    // Skip if the start time hasn't come yet, or the pickup window is already over
    if (startAt > now || endAt <= now) continue;

    // "Posted today" = same shop + same title + pickupStart inside today's Pakistan day
    const alreadyPosted = await prisma.listing.findFirst({
      where: {
        shopId: t.shopId,
        title: t.title,
        pickupStart: { gte: dayStart, lt: dayEnd },
      },
    });
    if (alreadyPosted) continue;

    await prisma.listing.create({
      data: {
        shopId: t.shopId,
        title: t.title,
        originalPrice: t.originalPrice,
        price: t.price,
        quantity: t.quantity,
        quantityLeft: t.quantity,
        status: "LIVE",
        pickupStart: startAt,
        pickupEnd: endAt,
      },
    });
    created++;
  }
  return created; // how many listings were posted
}