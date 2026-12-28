import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/services/authService";
import { getMyShop } from "@/server/services/shopService";
import { getShopReport } from "@/server/services/reportService";
import { errorResponse } from "@/server/http";

export const dynamic = "force-dynamic";

// GET /api/reports -> last-7-days report for my shop
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    if (user.role !== "MERCHANT") {
      return NextResponse.json({ error: "Only shop owners can do this" }, { status: 403 });
    }

    // The shop comes from the logged-in user, never from the request
    const shop = await getMyShop(user.id);
    if (!shop) return NextResponse.json({ error: "Create your shop first" }, { status: 404 });

    const report = await getShopReport(shop.id);
    return NextResponse.json({ report });
  } catch (e) {
    return errorResponse(e);
  }
}