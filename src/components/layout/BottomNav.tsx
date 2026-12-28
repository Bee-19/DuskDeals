"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MapPin, ClipboardList, User } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/map", label: "Nearby", Icon: MapPin },
  { href: "/orders", label: "Orders", Icon: ClipboardList },
  { href: "/profile", label: "Me", Icon: User },
];

/** Phone tab bar: white bar, 5 tabs, active = coral with peach pill. (Theme - don't change) */
export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card/95 backdrop-blur lg:hidden">
      <ul className="mx-auto flex max-w-md justify-around px-2 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5">
        {TABS.map(({ href, label, Icon }) => {
          const on = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} className={cn("flex min-w-[60px] flex-col items-center gap-1 text-[11px] font-bold", on ? "text-brand" : "text-faint")}>
                <span className={cn("relative grid h-[30px] w-12 place-items-center rounded-full", on && "bg-brand-soft")}>
                  <Icon className="h-[22px] w-[22px]" strokeWidth={2} />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
