import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/server/services/authService";
import { getMyShop } from "@/server/services/shopService";
import { verifyPickupCode } from "@/server/services/orderService";
import { errorResponse } from "@/server/http";

export const dynamic = "force-dynamic";

const verifySchema = z.object({
  code: z.string().trim().min(1, "Please enter the pickup code").max(20),
});

// POST /api/orders/verify  body: { code: "CB-1234" }
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    if (user.role !== "MERCHANT") {
      return NextResponse.json({ error: "Only shop owners can do this" }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    // The shop comes from the logged-in user, never from the request
    const shop = await getMyShop(user.id);
    if (!shop) return NextResponse.json({ error: "Create your shop first" }, { status: 404 });

    const order = await verifyPickupCode(shop.id, parsed.data.code);
    return NextResponse.json({ order });
  } catch (e) {
    return errorResponse(e);
  }
}