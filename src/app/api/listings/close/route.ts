import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/services/authService";
import { getMyShop } from "@/server/services/shopService";
import { closeShopForTonight } from "@/server/services/listingService";
import { errorResponse } from "@/server/http";

// POST /api/listings/close -> every LIVE listing of my shop becomes CLOSED
export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    if (user.role !== "MERCHANT") return NextResponse.json({ error: "Only merchants can do this" }, { status: 403 });

    const shop = await getMyShop(user.id);
    if (!shop) return NextResponse.json({ error: "Please create your shop first" }, { status: 404 });

    await closeShopForTonight(shop.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
