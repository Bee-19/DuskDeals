// API: /api/orders
// OWNER: Fatima (GET), Nouman (POST)
import { NextResponse } from "next/server";
import { errorResponse } from "@/server/http";
import { getCurrentUser } from "@/server/services/authService";
import { createOrder,getShopOrders,getMyOrders   } from "@/server/services/orderService";
import { reserveSchema } from "@/lib/validators";
import { getMyShop } from "@/server/services/shopService";

export const dynamic = "force-dynamic";

// GET /api/orders -> the logged-in customer's orders, newest first
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    if (user.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Only customers can do this" }, { status: 403 });
    }

    const orders = await getMyOrders(user.id);
    return NextResponse.json({ orders });
  } catch (e) {
    return errorResponse(e);
  }
}

/** Reserve: { items: [{ listingId, qty }] } -> 201 { order } */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
  if (user.role !== "CUSTOMER") {
    return NextResponse.json({ error: "Only customer accounts can reserve food" }, { status: 403 });
  }

  const parsed = reserveSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });

  try {
    const order = await createOrder(user.id, parsed.data.items);
    return NextResponse.json({ order }, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
