
"use client";

import dynamic from "next/dynamic";

const NearbyMap = dynamic(
  () => import("@/components/browse/NearbyMap"),
  {
    ssr: false,
    loading: () => (
      <div className="cb-card flex h-[60vh] items-center justify-center text-sm text-muted">
        Loading nearby map...
      </div>
    ),
  }
);

export default function NearbyMapLoader() {
  return <NearbyMap />;
}
