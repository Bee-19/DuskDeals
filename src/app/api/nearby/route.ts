import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/server/services/authService";
import { getNearbyShops } from "@/server/services/browseService";
import { errorResponse } from "@/server/http";

// Uses the login cookie, so it must run on every request
export const dynamic = "force-dynamic";

// lat and lng are required. radiusKm defaults to 5.
const querySchema = z.object({
  lat: z.coerce.number(),
  lng: z.coerce.number(),
  radiusKm: z.coerce.number().positive().default(5),
});

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const parsed = querySchema.safeParse({
      lat: searchParams.get("lat") ?? undefined,
      lng: searchParams.get("lng") ?? undefined,
      radiusKm: searchParams.get("radiusKm") ?? undefined,
    });
    if (!parsed.success) {
      return NextResponse.json({ error: "lat and lng are required" }, { status: 400 });
    }

    const { lat, lng, radiusKm } = parsed.data;
    const shops = await getNearbyShops(lat, lng, radiusKm);
    return NextResponse.json({ shops });
  } catch (e) {
    return errorResponse(e);
  }
}