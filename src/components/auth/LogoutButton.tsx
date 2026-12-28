"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Reusable sign out button. Pass className so it matches the navbar style.
export default function LogoutButton({
  className,
  children = "Sign out",
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await supabase.auth.signOut(); // end the Supabase session
    router.replace("/signin"); // go to sign in (no back button to old page)
    router.refresh(); // make server components forget the old user
  }

  return (
    <button type="button" onClick={handleLogout} disabled={loading} className={className}>
      {children}
    </button>
  );
}