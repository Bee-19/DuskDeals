/**
 * AUTH SERVICE - FR-1 Sign up / login with role
 * OWNER: Nouman
 * Used by: everyone. In pages use requireUser()/requireRole(); in API routes use getCurrentUser().
 */
import { redirect } from "next/navigation";
import type { CurrentUser, Role } from "@/types";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

/** Dev shortcut: act as a seed user without logging in (see .env DEV_USER_ID). Never works in production. */
const DEV_USER_ID = process.env.NODE_ENV !== "production" ? process.env.DEV_USER_ID : undefined;

function toCurrentUser(u: { id: string; email: string; name: string | null; role: Role | null }): CurrentUser {
  return { id: u.id, email: u.email, name: u.name, role: u.role };
}

/**
 * The logged-in user from our User table, or null if not logged in.
 * 1. Supabase tells us who is logged in (from the session cookie)
 * 2. We load that person from our own User table
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    if (DEV_USER_ID) {
      const dev = await prisma.user.findUnique({ where: { id: DEV_USER_ID } });
      return dev ? toCurrentUser(dev) : null;
    }
    return null;
  }

  // Normally the trigger already created this row. upsert = safety net if it didn't.
  const row = await prisma.user.upsert({
    where: { id: user.id },
    update: {},
    create: {
      id: user.id,
      email: user.email ?? "",
      name: (user.user_metadata?.full_name as string | undefined) ?? (user.user_metadata?.name as string | undefined) ?? null,
    },
  });
  return toCurrentUser(row);
}

/** For PAGES: logged-in user, or send them to /signin. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  return user;
}

/** For PAGES: user must have this role. No role yet -> /role. Wrong role -> home. */
export async function requireRole(role: Role): Promise<CurrentUser> {
  const user = await requireUser();
  if (!user.role) redirect("/role");
  if (user.role !== role) redirect(user.role === "MERCHANT" ? "/merchant" : "/");
  return user;
}

/** Where to send a user after login, based on role. */
export function homeFor(role: Role | null): string {
  if (!role) return "/role";
  return role === "MERCHANT" ? "/merchant" : "/";
}

/** Profile page: change display name. */
export async function updateName(userId: string, name: string): Promise<void> {
  await prisma.user.update({ where: { id: userId }, data: { name } });
}

/**
 * Save the role picked on /role. Allowed only once (while role is still null).
 * updateMany with "role: null" in WHERE makes this safe even if clicked twice.
 */
export async function setRole(userId: string, role: Role): Promise<void> {
  const { count } = await prisma.user.updateMany({ where: { id: userId, role: null }, data: { role } });
  if (count === 0) throw new Error("Role already chosen");
}
