import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/services/authService";
import { getMyShop } from "@/server/services/shopService";
import { createTemplate } from "@/server/services/listingService";
import { getTemplateRows } from "@/server/services/templateService";
import { templateSchema } from "@/lib/validators";
import { errorResponse } from "@/server/http";

// GET /api/templates -> daily templates of the merchant's shop
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    if (user.role !== "MERCHANT") return NextResponse.json({ error: "Only merchants can do this" }, { status: 403 });

    const shop = await getMyShop(user.id);
    if (!shop) return NextResponse.json({ error: "Please create your shop first" }, { status: 404 });

    return NextResponse.json(await getTemplateRows(shop.id));
  } catch (e) {
    return errorResponse(e);
  }
}

// POST /api/templates -> save a new daily template
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    if (user.role !== "MERCHANT") return NextResponse.json({ error: "Only merchants can do this" }, { status: 403 });

    const shop = await getMyShop(user.id);
    if (!shop) return NextResponse.json({ error: "Please create your shop first" }, { status: 404 });

    const body = await req.json().catch(() => null);
    const parsed = templateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    await createTemplate(shop.id, parsed.data);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}