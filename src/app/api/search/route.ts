import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/server/services/authService";
import { searchListings } from "@/server/services/browseService";
import { errorResponse } from "@/server/http";

// Uses the login cookie, so it must run on every request
export const dynamic = "force-dynamic";

// Query string values are text, so z.coerce turns them into numbers
const querySchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  maxPrice: z.coerce.number().optional(),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  radiusKm: z.coerce.number().optional(),
});

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    }

    // Read ?q=...&category=... and ignore empty values
    const { searchParams } = new URL(req.url);
    const raw: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      if (value !== "") raw[key] = value;
    });

    const parsed = querySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid search filters" }, { status: 400 });
    }

    const listings = await searchListings(parsed.data);
    return NextResponse.json(listings);
  } catch (e) {
    return errorResponse(e);
  }
}