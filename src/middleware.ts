/**
 * Runs before every page.
 * 1. Refreshes the Supabase login session (keeps users logged in)
 * 2. Not logged in + protected page  -> /signin
 * 3. Logged in + /signin or /signup  -> home
 * Role checks (merchant pages only for shop owners) happen in merchant/layout.tsx,
 * because middleware can't use Prisma.
 * OWNER: Nouman | Sprint 1
 */
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const PROTECTED = ["/orders", "/profile", "/reserve", "/merchant", "/role"];
const AUTH_PAGES = ["/signin", "/signup"];

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response; // .env not filled yet

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // DEV_USER_ID = acting as a seed user while developing -> don't block pages
  const devMode = process.env.NODE_ENV !== "production" && !!process.env.DEV_USER_ID;
  const path = request.nextUrl.pathname;

  if (!user && !devMode && PROTECTED.some((p) => path === p || path.startsWith(p + "/"))) {
    const to = request.nextUrl.clone();
    to.pathname = "/signin";
    to.searchParams.set("next", path);
    return NextResponse.redirect(to);
  }

  if (user && AUTH_PAGES.includes(path)) {
    const to = request.nextUrl.clone();
    to.pathname = "/";
    return NextResponse.redirect(to);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.json|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
