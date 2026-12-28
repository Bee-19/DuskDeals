import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, homeFor } from "@/server/services/authService";

export const dynamic = "force-dynamic";

// Only allow redirects to pages inside our own site (blocks "https://evil.com" or "//evil.com")
function safeNext(next: string | null): string | null {
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return null;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const next = safeNext(url.searchParams.get("next"));

  // Where to send the user if anything goes wrong
  const failUrl = new URL("/signin?error=callback", url.origin);

  // No code in the link = nothing to exchange
  if (!code) return NextResponse.redirect(failUrl);

  try {
    // Swap the one-time code (from Google or the email link) for a login session.
    // The session is saved in cookies automatically.
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(failUrl);

    // Load our own User record (role may still be null for new users)
    const user = await getCurrentUser();
    if (!user) return NextResponse.redirect(failUrl);

    // Go to "next" if given, otherwise to the home page for this role
    const target = next ?? homeFor(user.role);
    return NextResponse.redirect(new URL(target, url.origin));
  } catch (e) {
    console.error("Auth callback failed:", e);
    return NextResponse.redirect(failUrl);
  }
}