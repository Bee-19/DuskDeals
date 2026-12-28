import { BottomNav } from "@/components/layout/BottomNav";
import { TopNav } from "@/components/layout/TopNav";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TopNav />
      <div className="min-h-dvh bg-paper pb-20 lg:pb-12">{children}</div>
      <BottomNav />
    </>
  );
}
