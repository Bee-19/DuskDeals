import { MerchantNav } from "@/components/layout/MerchantNav";
import { requireRole } from "@/server/services/authService";

export const dynamic = "force-dynamic";

// Only shop owners can open /merchant pages (customers are sent home).
export default async function MerchantLayout({ children }: { children: React.ReactNode }) {
  await requireRole("MERCHANT");
  return (
    <div className="flex min-h-dvh bg-paper">
      <MerchantNav />
      <div className="flex-1 pb-16 md:pb-0">{children}</div>
    </div>
  );
}
