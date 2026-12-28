import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/services/authService";
import { getMyShop } from "@/server/services/shopService";
import { createListing, getShopListings } from "@/server/services/listingService";
import { listingSchema } from "@/lib/validators";
import { errorResponse } from "@/server/http";

// GET /api/listings -> all listings of the merchant's own shop
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    if (user.role !== "MERCHANT") return NextResponse.json({ error: "Only merchants can do this" }, { status: 403 });

    const shop = await getMyShop(user.id);
    if (!shop) return NextResponse.json({ error: "Please create your shop first" }, { status: 404 });

    return NextResponse.json(await getShopListings(shop.id));
  } catch (e) {
    return errorResponse(e);
  }
}

// POST /api/listings -> post a new listing
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    if (user.role !== "MERCHANT") return NextResponse.json({ error: "Only merchants can do this" }, { status: 403 });

    const shop = await getMyShop(user.id);
    if (!shop) return NextResponse.json({ error: "Please create your shop first" }, { status: 404 });

    // Check the body with zod
    const body = await req.json().catch(() => null);
    const parsed = listingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const listing = await createListing(shop.id, parsed.data);
    return NextResponse.json(listing, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
