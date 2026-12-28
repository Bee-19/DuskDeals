import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/services/authService";
import { getMyShop } from "@/server/services/shopService";
import { markSoldOut, updateListing } from "@/server/services/listingService";
import { listingBaseSchema } from "@/lib/validators";
import { errorResponse } from "@/server/http";

// PATCH /api/listings/[id]
// body { action: "soldOut" }  -> mark the listing as sold out
// body { price: 200, ... }    -> update the given fields
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    if (user.role !== "MERCHANT") return NextResponse.json({ error: "Only merchants can do this" }, { status: 403 });

    const shop = await getMyShop(user.id);
    if (!shop) return NextResponse.json({ error: "Please create your shop first" }, { status: 404 });

    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

    // Case 1: the "Sold out" button
    if (body.action === "soldOut") {
      await markSoldOut(params.id, shop.id);
      return NextResponse.json({ ok: true });
    }

    // Case 2: edit fields. Every field is optional here (.partial()).
    const parsed = listingBaseSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    // The service checks that the listing belongs to this shop
    const listing = await updateListing(params.id, shop.id, parsed.data);
    return NextResponse.json(listing);
  } catch (e) {
    return errorResponse(e);
  }
}