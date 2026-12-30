/**
 * ORDER SERVICE - FR-5 Reserve + FR-6 Pickup code
 * Each function has its own owner: Nouman (reserve, cancel, order page),
 * Fatima (pickup code check, orders board, history), Munazza (no-show cron).
 * DB concepts: transactions (ACID), concurrency, row locking
 */
import type { CartItem, OrderSummary } from "@/types";
import { prisma } from "@/lib/prisma";
import { generatePickupCode, isUuid } from "@/lib/utils";
import type { Prisma } from "@prisma/client";

/** Error with an HTTP status, so API routes can show a clear message. */
export class OrderError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

/** Everything we need from the DB to build an OrderSummary. */
export const orderInclude = {
  shop: { select: { id: true, name: true, address: true } },
  user: { select: { name: true } },
  items: { include: { listing: { select: { title: true, originalPrice: true, pickupEnd: true } } } },
} satisfies Prisma.OrderInclude;

type OrderWithDetails = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

/** DB row -> OrderSummary (Fatima: reuse this in getMyOrders / getShopOrders). */
export function toSummary(o: OrderWithDetails): OrderSummary {
  const pickupBy = o.items.length
    ? new Date(Math.min(...o.items.map((i) => i.listing.pickupEnd.getTime()))).toISOString()
    : undefined;
  return {
    id: o.id,
    pickupCode: o.pickupCode,
    status: o.status,
    total: o.total,
    createdAt: o.createdAt.toISOString(),
    shop: o.shop,
    items: o.items.map((i) => ({ title: i.listing.title, qty: i.qty, price: i.price })),
    pickupBy,
    saved: o.items.reduce((sum, i) => sum + (i.listing.originalPrice - i.price) * i.qty, 0),
    customerName: o.user.name,
  };
}

// ============ Nouman ============

/**
 * Reserve items - ONE transaction, so stock is never oversold.
 *
 * How two people can't both get the last item:
 *   UPDATE "Listing" SET "quantityLeft" = "quantityLeft" - qty
 *   WHERE id = ? AND status = 'LIVE' AND "quantityLeft" >= qty
 * Postgres LOCKS the row while it updates it. The second person waits, then the
 * WHERE no longer matches (stock is 0), so 0 rows change -> we throw "sold out"
 * and the whole transaction is ROLLED BACK (nothing half-saved).
 */
export async function createOrder(userId: string, items: CartItem[]): Promise<OrderSummary> {
  // join duplicate lines: [{A,1},{A,2}] -> {A:3}
  const wanted = new Map<string, number>();
  for (const { listingId, qty } of items) wanted.set(listingId, (wanted.get(listingId) ?? 0) + qty);
  const ids = Array.from(wanted.keys());

  return prisma.$transaction(async (tx) => {
    const listings = await tx.listing.findMany({ where: { id: { in: ids } } });
    if (listings.length !== ids.length) throw new OrderError("Item not found", 404);

    const shopIds = new Set(listings.map((l) => l.shopId));
    if (shopIds.size > 1) throw new OrderError("You can only reserve from one shop at a time");
    const shopId = listings[0].shopId;

    const now = new Date();
    for (const l of listings) {
      const qty = wanted.get(l.id)!;
      // 1) conditional UPDATE = row lock + stock check in one step
      const { count } = await tx.listing.updateMany({
        where: { id: l.id, status: "LIVE", quantityLeft: { gte: qty }, pickupEnd: { gt: now } },
        data: { quantityLeft: { decrement: qty } },
      });
      if (count === 0) {
        throw new OrderError(
          l.quantityLeft > 0 && l.quantityLeft < qty
            ? `Only ${l.quantityLeft} left of ${l.title}`
            : `Sorry, ${l.title} is sold out`,
          409,
        );
      }
      // 2) nothing left -> SOLD_OUT
      await tx.listing.updateMany({
        where: { id: l.id, status: "LIVE", quantityLeft: 0 },
        data: { status: "SOLD_OUT" },
      });
    }

    // 3) unique pickup code (CB-XXXX)
    let pickupCode = generatePickupCode();
    for (let i = 0; i < 5 && (await tx.order.findUnique({ where: { pickupCode } })); i++) {
      pickupCode = generatePickupCode();
    }

    // 4) the order + its items (price saved at the time of reserving)
    const total = listings.reduce((sum, l) => sum + l.price * wanted.get(l.id)!, 0);
    const order = await tx.order.create({
      data: {
        userId,
        shopId,
        pickupCode,
        total,
        items: { create: listings.map((l) => ({ listingId: l.id, qty: wanted.get(l.id)!, price: l.price })) },
      },
      include: orderInclude,
    });
    return toSummary(order);
  });
}

/** Customer cancels a RESERVED order -> stock goes back (also one transaction). */
export async function cancelOrder(orderId: string, userId: string): Promise<void> {
  if (!isUuid(orderId)) throw new OrderError("Order not found", 404);
  await prisma.$transaction(async (tx) => {
    // only RESERVED orders of this user can be cancelled (count check = safe if clicked twice)
    const { count } = await tx.order.updateMany({
      where: { id: orderId, userId, status: "RESERVED" },
      data: { status: "CANCELLED" },
    });
    if (count === 0) throw new OrderError("This order can't be cancelled", 409);

    const items = await tx.orderItem.findMany({ where: { orderId } });
    const now = new Date();
    for (const it of items) {
      await tx.listing.update({ where: { id: it.listingId }, data: { quantityLeft: { increment: it.qty } } });
      // it was sold out because of this order -> live again (if pickup time not over)
      await tx.listing.updateMany({
        where: { id: it.listingId, status: "SOLD_OUT", quantityLeft: { gt: 0 }, pickupEnd: { gt: now } },
        data: { status: "LIVE" },
      });
    }
  });
}

/** One order for the order page. Only its owner can see it (userId in WHERE). */
export async function getOrder(orderId: string, userId: string): Promise<OrderSummary | null> {
  if (!isUuid(orderId)) return null;
  const order = await prisma.order.findFirst({ where: { id: orderId, userId }, include: orderInclude });
  return order ? toSummary(order) : null;
}

/** Listing + shop for the reserve page (read only). */
export async function getReservable(listingId: string) {
  if (!isUuid(listingId)) return null;
  return prisma.listing.findUnique({
    where: { id: listingId },
    include: { shop: { select: { id: true, name: true, address: true, closingTime: true } } },
  });
}

// ============ Fatima ============

// Merchant enters the customer's code (CB-XXXX). If it matches a RESERVED order
// of THIS shop, mark it COLLECTED and return the order.
export async function verifyPickupCode(shopId: string, code: string): Promise<OrderSummary> {
  const pickupCode = code.trim().toUpperCase();

  // One single database step: find the order AND update it together.
  // This stops the same code from being collected twice.
  const result = await prisma.order.updateMany({
    where: { shopId, pickupCode, status: "RESERVED" },
    data: { status: "COLLECTED", collectedAt: new Date() },
  });

  // Nothing matched: wrong code, another shop's order, or already collected
  if (result.count === 0) {
    throw new OrderError("Wrong code or already collected", 404);
  }

  // updateMany doesn't return the row, so load it now (pickupCode is unique)
  const order = await prisma.order.findFirst({
    where: { shopId, pickupCode },
    include: orderInclude,
  });
  if (!order) throw new OrderError("Order not found", 404);

  return toSummary(order);
}

// All orders this shop received today, newest first
export async function getShopOrders(shopId: string): Promise<OrderSummary[]> {
  // "Today" starts at midnight Pakistan time (UTC+5, no daylight saving).
  // The server clock may be UTC, so we calculate the start of day ourselves.
  const PKT_OFFSET = 5 * 60 * 60 * 1000;
  const DAY = 24 * 60 * 60 * 1000;
  const startOfToday = new Date(Math.floor((Date.now() + PKT_OFFSET) / DAY) * DAY - PKT_OFFSET);

  const orders = await prisma.order.findMany({
    where: { shopId, createdAt: { gte: startOfToday } },
    include: orderInclude,
    orderBy: { createdAt: "desc" },
  });
  return orders.map(toSummary);
}

// All orders placed by this customer, newest first
export async function getMyOrders(userId: string): Promise<OrderSummary[]> {
  const orders = await prisma.order.findMany({
    where: { userId },
    include: orderInclude,
    orderBy: { createdAt: "desc" },
  });
  return orders.map(toSummary);
}
// ============ Munazza ============

/** Cron: RESERVED orders whose listing pickupEnd has passed -> NO_SHOW. */
export async function markNoShows(): Promise<number> {
  const result = await prisma.order.updateMany({
    where: {
      status: "RESERVED",
      items: { some: {} }, // the order must have at least one item
      // "every item expired" = no item still has a pickup window that is open
      NOT: { items: { some: { listing: { pickupEnd: { gte: new Date() } } } } },
    },
    data: { status: "NO_SHOW" },
  });
  return result.count;
}

/** Scalar PL/pgSQL function public.customer_total_saved (05_logic.sql): money saved on collected orders. */
export async function getTotalSaved(userId: string): Promise<number> {
  const rows = await prisma.$queryRaw<{ saved: number }[]>`SELECT public.customer_total_saved(${userId}::uuid) AS saved`;
  return Number(rows[0]?.saved ?? 0);
}
