// API: /api/me  ->  GET the logged-in user, PATCH { name } to rename
// OWNER: Nouman
import { NextResponse } from "next/server";
import { getCurrentUser, updateName } from "@/server/services/authService";
import { profileSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  return NextResponse.json(user);
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid name" }, { status: 400 });
  }
  await updateName(user.id, parsed.data.name);
  return NextResponse.json({ ok: true });
}
