"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import type { ShopInfo } from "@/types";

// Leaflet needs the browser (window), so it must not render on the server
const LocationPicker = dynamic(() => import("./LocationPicker"), {
  ssr: false,
  loading: () => (
    <div className="flex h-72 items-center justify-center rounded-3xl bg-tint text-muted sm:h-96">
      <Loader2 className="h-5 w-5 animate-spin" />
    </div>
  ),
});

// Default map position: Lahore
const DEFAULT_LAT = 31.5204;
const DEFAULT_LNG = 74.3587;

export function ShopForm({ shop }: { shop: ShopInfo | null }) {
  const router = useRouter();

  const [name, setName] = useState(shop?.name ?? "");
  const [category, setCategory] = useState(shop?.category ?? "Bakery");
  const [address, setAddress] = useState(shop?.address ?? "");
  const [closingTime, setClosingTime] = useState(shop?.closingTime ?? "");
  const [lat, setLat] = useState(shop?.lat ?? DEFAULT_LAT);
  const [lng, setLng] = useState(shop?.lng ?? DEFAULT_LNG);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Called by the map when the pin is dragged or the map is clicked
  function handleLocation(newLat: number, newLng: number) {
    setLat(newLat);
    setLng(newLng);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // No shop yet = create (POST). Shop exists = update (PATCH).
      const res = await fetch("/api/shops", {
        method: shop ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          address,
          lat,
          lng,
          closingTime: closingTime || null,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        setLoading(false);
        return;
      }

      // Saved: go to the merchant dashboard
      router.push("/merchant");
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-2">
      {/* Left: shop details */}
      <div className="cb-card space-y-4 p-6">
        <div>
          <label className="label" htmlFor="name">Shop name</label>
          <input
            id="name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sweet Crumbs Bakery"
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="category">Category</label>
          <select
            id="category"
            className="input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="Bakery">Bakery</option>
            <option value="Cafe">Cafe</option>
            <option value="Restaurant">Restaurant</option>
          </select>
        </div>

        <div>
          <label className="label" htmlFor="address">Address</label>
          <input
            id="address"
            className="input"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street, area, city"
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="closingTime">Closing time (optional)</label>
          <input
            id="closingTime"
            type="time"
            className="input"
            value={closingTime}
            onChange={(e) => setClosingTime(e.target.value)}
          />
        </div>
      </div>

      {/* Right: map + save */}
      <div className="cb-card space-y-4 p-6">
        <div>
          <p className="label">Shop location</p>
          <p className="mb-3 text-sm text-muted">
            Drag the pin or tap the map to mark exactly where your shop is.
          </p>
          <LocationPicker lat={lat} lng={lng} onChange={handleLocation} />
          <p className="mt-2 text-xs text-faint">
            Lat {lat.toFixed(5)}, Lng {lng.toFixed(5)}
          </p>
        </div>

        {/* Error box */}
        {error && (
          <div className="rounded-2xl bg-warn-soft px-4 py-3 text-sm text-warn">{error}</div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary flex w-full items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Saving..." : shop ? "Save changes" : "Create shop"}
        </button>
      </div>
    </form>
  );
}