// API: /api/role  { role: "CUSTOMER" | "MERCHANT" }  ->  saves the role once
// OWNER: Nouman
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, homeFor, setRole } from "@/server/services/authService";

const bodySchema = z.object({ role: z.enum(["CUSTOMER", "MERCHANT"]) });

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Pick Customer or Shop owner" }, { status: 400 });

  try {
    await setRole(user.id, parsed.data.role);
  } catch {
    return NextResponse.json({ error: "You already picked a role" }, { status: 409 });
  }
  // Shop owners go and create their shop first
  const next = parsed.data.role === "MERCHANT" ? "/merchant/shop" : homeFor("CUSTOMER");
  return NextResponse.json({ ok: true, next });
}
