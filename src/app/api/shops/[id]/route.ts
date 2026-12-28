import { NextResponse } from "next/server";
import { getShop } from "@/server/services/shopService";
import { errorResponse } from "@/server/http";

export const dynamic = "force-dynamic";

// GET /api/shops/[id] -> public shop details (no sign-in needed)
export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const shop = await getShop(params.id);
    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }
    return NextResponse.json({ shop });
  } catch (e) {
    return errorResponse(e);
  }
}
