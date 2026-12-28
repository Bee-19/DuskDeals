// OWNER: Nouman | FR-1 Profile
import Link from "next/link";
import { Mail, ShoppingBag, Store } from "lucide-react";
import { requireUser } from "@/server/services/authService";
import ThemeToggle from "@/components/layout/ThemeToggle";
import LogoutButton from "@/components/auth/LogoutButton";
import ProfileForm from "@/components/profile/ProfileForm";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireUser();
  const initial = (user.name ?? user.email).charAt(0).toUpperCase();
  const isShop = user.role === "MERCHANT";

  return (
    <div className="mx-auto max-w-lg px-4 pb-10 pt-6 lg:pt-10">
      <div className="cb-card overflow-hidden">
        <div className="relative bg-tint px-5 pb-6 pt-8">
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-tint-2" />
          <div className="relative flex items-center gap-4">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-brand text-2xl font-extrabold text-white shadow-lift">{initial}</span>
            <div className="min-w-0">
              <h1 className="truncate text-xl font-extrabold tracking-[-0.03em] text-ink">{user.name ?? "No name yet"}</h1>
              <p className="flex items-center gap-1 truncate text-sm text-muted"><Mail className="h-3.5 w-3.5 shrink-0" /> {user.email}</p>
            </div>
          </div>
        </div>

        <div className="space-y-6 p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-muted">Account type</span>
            {user.role ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-extrabold text-brand-ink">
                {isShop ? <Store className="h-3.5 w-3.5" /> : <ShoppingBag className="h-3.5 w-3.5" />}
                {isShop ? "Shop owner" : "Customer"}
              </span>
            ) : (
              <Link href="/role" className="text-xs font-extrabold text-brand">Pick a role →</Link>
            )}
          </div>

          <ProfileForm initialName={user.name ?? ""} />

          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-muted">Theme</span>
            <ThemeToggle />
          </div>

          {isShop && (
            <Link href="/merchant" className="btn-ghost w-full"><Store className="h-4 w-4" /> Go to my shop</Link>
          )}
          <div className="border-t border-line pt-5">
            <LogoutButton className="btn-ghost w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
