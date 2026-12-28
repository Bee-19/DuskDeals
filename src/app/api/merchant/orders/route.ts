// API: /api/merchant/orders -> today's orders of the logged-in merchant's shop
// OWNER: Fatima (used by OrdersBoard to refresh the list after "Complete")
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/services/authService";
import { getMyShop } from "@/server/services/shopService";
import { getShopOrders } from "@/server/services/orderService";
import { errorResponse } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    if (user.role !== "MERCHANT") {
      return NextResponse.json({ error: "Only shop owners can do this" }, { status: 403 });
    }

    const shop = await getMyShop(user.id);
    if (!shop) return NextResponse.json({ error: "Create your shop first" }, { status: 404 });

    const orders = await getShopOrders(shop.id);
    return NextResponse.json({ orders });
  } catch (e) {
    return errorResponse(e);
  }
}
