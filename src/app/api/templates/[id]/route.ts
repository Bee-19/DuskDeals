import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/server/services/authService";
import { getMyShop } from "@/server/services/shopService";
import { setTemplateActive } from "@/server/services/templateService";
import { errorResponse } from "@/server/http";

// body must be { active: true } or { active: false }
const toggleSchema = z.object({ active: z.boolean() });

// PATCH /api/templates/[id] -> pause or resume a template
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    if (user.role !== "MERCHANT") return NextResponse.json({ error: "Only merchants can do this" }, { status: 403 });

    const shop = await getMyShop(user.id);
    if (!shop) return NextResponse.json({ error: "Please create your shop first" }, { status: 404 });

    const body = await req.json().catch(() => null);
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    await setTemplateActive(params.id, shop.id, parsed.data.active);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}