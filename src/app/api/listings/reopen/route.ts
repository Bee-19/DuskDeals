// OWNER: Munazza
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/services/authService";
import { getMyShop } from "@/server/services/shopService";
import { reopenShop } from "@/server/services/listingService";
import { errorResponse } from "@/server/http";

// POST /api/listings/reopen -> CLOSED listings (stock + time left) become LIVE again
export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    if (user.role !== "MERCHANT") return NextResponse.json({ error: "Only merchants can do this" }, { status: 403 });

    const shop = await getMyShop(user.id);
    if (!shop) return NextResponse.json({ error: "Please create your shop first" }, { status: 404 });

    const opened = await reopenShop(shop.id);
    return NextResponse.json({ ok: true, opened });
  } catch (e) {
    return errorResponse(e);
  }
}
