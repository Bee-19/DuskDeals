/**
 * Cron job - runs every few minutes (call it with the CRON_SECRET header).
 * OWNER: Munazza (Member 3)
 * Does 3 things:
 *  1. expireListings()  - LIVE listings past pickupEnd -> EXPIRED
 *  2. markNoShows()     - RESERVED orders past pickupEnd -> NO_SHOW
 *  3. postTemplates()   - auto-post today's daily templates
 */
import { NextResponse } from "next/server";
import { expireListings, postTemplates } from "@/server/services/listingService";
import { markNoShows } from "@/server/services/orderService";
import { errorResponse } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  // Only callers who know CRON_SECRET may run the jobs
  const secret = request.headers.get("authorization");
  if (!process.env.CRON_SECRET || secret !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const expired = await expireListings(); // LIVE listings whose pickup is over -> EXPIRED
    const noShows = await markNoShows(); // RESERVED orders never collected -> NO_SHOW
    const posted = await postTemplates(); // templates whose time has come -> new listings

    // How many rows each job changed
    return NextResponse.json({ expired, noShows, posted });
  } catch (e) {
    return errorResponse(e);
  }
}