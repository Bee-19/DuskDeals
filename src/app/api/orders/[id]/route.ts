// API: /api/orders/[id]
// OWNER: Nouman
import { NextResponse } from "next/server";
import { errorResponse } from "@/server/http";
import { getCurrentUser } from "@/server/services/authService";
import { cancelOrder, getOrder } from "@/server/services/orderService";

type Ctx = { params: { id: string } };

export async function GET(_req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
  const order = await getOrder(params.id, user.id);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  return NextResponse.json({ order });
}

/** Cancel a RESERVED order (stock goes back). */
export async function DELETE(_req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
  try {
    await cancelOrder(params.id, user.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
