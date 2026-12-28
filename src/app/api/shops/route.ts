import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/services/authService";
import { createShop, updateShop, getMyShop } from "@/server/services/shopService";
import { shopSchema } from "@/lib/validators";
import { errorResponse } from "@/server/http";

export const dynamic = "force-dynamic";

// Checks the user is logged in AND is a merchant. Returns the user, or an error response.
async function getMerchant() {
  const user = await getCurrentUser();
  if (!user) {
    return { error: NextResponse.json({ error: "Please sign in first" }, { status: 401 }) };
  }
  if (user.role !== "MERCHANT") {
    return { error: NextResponse.json({ error: "Only shop owners can do this" }, { status: 403 }) };
  }
  return { user };
}

// GET /api/shops -> the logged-in merchant's own shop (null if not created yet)
export async function GET() {
  try {
    const { user, error } = await getMerchant();
    if (error) return error;

    const shop = await getMyShop(user.id);
    return NextResponse.json({ shop });
  } catch (e) {
    return errorResponse(e);
  }
}

// POST /api/shops -> create a shop
export async function POST(req: Request) {
  try {
    const { user, error } = await getMerchant();
    if (error) return error;

    // Read the body safely (bad JSON becomes an empty object, which fails validation below)
    const body = await req.json().catch(() => ({}));
    const parsed = shopSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const shop = await createShop(user.id, parsed.data);
    return NextResponse.json({ shop }, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}

// PATCH /api/shops -> update my shop
export async function PATCH(req: Request) {
  try {
    const { user, error } = await getMerchant();
    if (error) return error;

    const body = await req.json().catch(() => ({}));
    const parsed = shopSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    // Find this merchant's shop, then update it (updateShop re-checks ownership)
    const myShop = await getMyShop(user.id);
    if (!myShop) {
      return NextResponse.json({ error: "Create your shop first" }, { status: 404 });
    }

    const shop = await updateShop(user.id, myShop.id, parsed.data);
    return NextResponse.json({ shop });
  } catch (e) {
    return errorResponse(e);
  }
}