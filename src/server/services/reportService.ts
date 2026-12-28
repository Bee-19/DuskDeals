import { prisma } from "@/lib/prisma";
import type { ShopReport } from "@/types";

const PKT_OFFSET = 5 * 60 * 60 * 1000; // Pakistan is UTC+5, no daylight saving
const DAY = 24 * 60 * 60 * 1000;

// Report for the last 7 days (today + 6 days before) of COLLECTED orders
export async function getShopReport(shopId: string): Promise<ShopReport> {
  // Midnight today in Pakistan time, then go back 6 days
  const startOfToday = Math.floor((Date.now() + PKT_OFFSET) / DAY) * DAY - PKT_OFFSET;
  const windowStart = startOfToday - 6 * DAY;

  const orders = await prisma.order.findMany({
    where: { shopId, status: "COLLECTED", collectedAt: { gte: new Date(windowStart) } },
    select: {
      collectedAt: true,
      total: true,
      items: { select: { qty: true } }, // <- relation name "items"
    },
  });

  // Make 7 empty days first, so days with no orders show 0
  const days = new Map<string, { orders: number; earned: number }>();
  for (let i = 0; i < 7; i++) {
    const key = new Date(windowStart + i * DAY + PKT_OFFSET).toISOString().slice(0, 10);
    days.set(key, { orders: 0, earned: 0 });
  }

  let totalOrders = 0; // COUNT
  let itemsSaved = 0; // SUM of qty
  let earned = 0; // SUM of total

  for (const o of orders) {
    totalOrders += 1;
    earned += o.total;
    itemsSaved += o.items.reduce((sum, it) => sum + it.qty, 0);

    // Which Pakistan day was it collected on? ("2026-12-18")
    const key = new Date(o.collectedAt!.getTime() + PKT_OFFSET).toISOString().slice(0, 10);
    const day = days.get(key);
    if (day) {
      day.orders += 1;
      day.earned += o.total;
    }
  }

  const last7Days = Array.from(days.entries()).map(([day, v]) => ({
    day, // "YYYY-MM-DD", the page turns it into "Mon", "Tue"...
    orders: v.orders,
    earned: v.earned,
  }));

  return { totalOrders, itemsSaved, earned, last7Days };
}