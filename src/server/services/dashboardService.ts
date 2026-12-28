import { prisma } from "@/lib/prisma";
import { getShopReport } from "@/server/services/reportService";

const PKT_OFFSET = 5 * 60 * 60 * 1000; // Pakistan is UTC+5
const DAY = 24 * 60 * 60 * 1000;

// The 3 numbers shown on the merchant dashboard
export async function getDashboardStats(shopId: string) {
  const now = new Date();
  // Midnight today in Pakistan time (same trick as F6)
  const startOfToday = new Date(Math.floor((now.getTime() + PKT_OFFSET) / DAY) * DAY - PKT_OFFSET);

  const [liveListings, reservedOrders, report] = await Promise.all([
    // Listings that are LIVE and whose pickup window has not ended
    prisma.listing.count({ where: { shopId, status: "LIVE", pickupEnd: { gt: now } } }),
    // Today's orders still waiting to be picked up
    prisma.order.count({ where: { shopId, status: "RESERVED", createdAt: { gte: startOfToday } } }),
    // Reuse the report so "earned" matches the reports page
    getShopReport(shopId),
  ]);

  return { liveListings, reservedOrders, earnedThisWeek: report.earned };
}