"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, ClipboardList, BarChart3, Repeat, LogOut, Leaf, Store } from "lucide-react";
import { cn } from "@/lib/utils";
import LogoutButton from "@/components/auth/LogoutButton";

const TABS = [
  { href: "/merchant", label: "Dashboard", Icon: LayoutDashboard, exact: true },
  { href: "/merchant/listings", label: "Listings", Icon: Package },
  { href: "/merchant/orders", label: "Orders", Icon: ClipboardList },
  { href: "/merchant/templates", label: "Templates", Icon: Repeat },
  { href: "/merchant/reports", label: "Reports", Icon: BarChart3 },
  { href: "/merchant/shop", label: "Shop", Icon: Store },
];

/** Merchant sidebar (desktop) + bottom bar (phone). (Theme - don't change) */
export function MerchantNav() {
  const path = usePathname();
  const isOn = (href: string, exact?: boolean) => (exact ? path === href : path.startsWith(href));

  return (
    <>
      {/* desktop sidebar */}
      <aside className="hidden w-56 shrink-0 flex-col border-r border-line bg-card p-4 md:flex">
        <Link href="/" className="mb-6 flex items-center gap-2 font-bold text-brand"><Leaf className="h-5 w-5" /> ClosingBite</Link>
        <nav className="space-y-1">
          {TABS.map(({ href, label, Icon, exact }) => (
            <Link key={href} href={href} className={cn("flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium", isOn(href, exact) ? "bg-brand-soft text-brand-ink" : "text-muted hover:bg-paper")}>
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
        </nav>
        <LogoutButton className="mt-auto flex items-center gap-2 px-3 py-2 text-sm text-muted">
          <LogOut className="h-4 w-4" /> Sign out
        </LogoutButton>
      </aside>
      {/* mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card/95 backdrop-blur md:hidden">
        <ul className="grid grid-cols-6">
          {TABS.map(({ href, label, Icon, exact }) => (
            <li key={href}>
              <Link href={href} className={cn("flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium", isOn(href, exact) ? "text-brand" : "text-muted")}>
                <Icon className="h-5 w-5" /> {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
