"use client";

// @ts-ignore Leaflet exposes this stylesheet without TypeScript declarations.
import "leaflet/dist/leaflet.css";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import L from "leaflet";
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import { LocateFixed, MapPin } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { cn, formatPKR } from "@/lib/utils";

type NearbyShop = {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  distanceKm: number;
  liveCount: number;
  cheapestPrice: number;
};

const LAHORE: [number, number] = [31.5204, 74.3587];
const RADII = [2, 5, 10];

/** Price pin displayed on the map. */
function priceIcon(price: number, active: boolean) {
  return L.divIcon({
    className: "",
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    html: `
      <div style="transform:translate(-50%,-100%)" class="relative w-max">
        <div class="${
          active ? "bg-ink text-paper" : "bg-brand text-white"
        } rounded-full px-3 py-1 text-xs font-extrabold shadow-lift">
          ${formatPKR(price)}
        </div>
        <div class="${
          active ? "bg-ink" : "bg-brand"
        } absolute left-1/2 top-full -mt-1 h-2 w-2 -translate-x-1/2 rotate-45"></div>
      </div>
    `,
  });
}

/** Blue dot representing the user's location. */
const youIcon = L.divIcon({
  className: "",
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  html: `
    <div style="
      width:18px;
      height:18px;
      border-radius:999px;
      background:#2F6FE4;
      border:3px solid #fff;
      box-shadow:0 0 0 6px rgba(47,111,228,.25)
    "></div>
  `,
});

/** Moves the map when the centre or zoom changes. */
function FlyTo({
  center,
  zoom,
}: {
  center: [number, number];
  zoom: number;
}) {
  const map = useMap();

  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.8 });
  }, [map, center, zoom]);

  return null;
}

const zoomFor = (radiusKm: number) =>
  radiusKm <= 2 ? 14 : radiusKm <= 5 ? 13 : 12;

export default function NearbyMap() {
  const { isDark } = useTheme();

  const [center, setCenter] = useState<[number, number]>(LAHORE);
  const [located, setLocated] = useState(false);
  const [geoMsg, setGeoMsg] = useState<string | null>(null);
  const [radiusKm, setRadiusKm] = useState(5);
  const [shops, setShops] = useState<NearbyShop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [flyTarget, setFlyTarget] = useState<[number, number] | null>(null);

  const markerRefs = useRef<Record<string, L.Marker | null>>({});

  // 1. Ask the browser for the user's location.
  function locate() {
    if (!navigator.geolocation) {
      setCenter(LAHORE);
      setLocated(false);
      setGeoMsg("Location is not supported here. Showing Lahore.");
      return;
    }

    setGeoMsg(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCenter([pos.coords.latitude, pos.coords.longitude]);
        setLocated(true);
      },
      () => {
        setCenter(LAHORE);
        setLocated(false);
        setGeoMsg(
          "Location is off, so we are showing Lahore. Allow location to see shops near you."
        );
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 60_000,
      }
    );
  }

  useEffect(locate, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 2. Load shops whenever the centre or radius changes.
  useEffect(() => {
    const ctrl = new AbortController();

    setLoading(true);
    setError(null);

    fetch(
      `/api/nearby?lat=${center[0]}&lng=${center[1]}&radiusKm=${radiusKm}`,
      { signal: ctrl.signal }
    )
      .then(async (r) => {
        const data = await r.json();

        if (!r.ok) {
          throw new Error(data.error ?? "Could not load shops");
        }

        setShops(data.shops);
        setLoading(false);
      })
      .catch((e) => {
        if (e.name === "AbortError") return;

        setError(e.message);
        setLoading(false);
      });

    return () => ctrl.abort();
  }, [center, radiusKm]);

  // 3. Selecting a shop from the list flies to its location and opens its popup.
  useEffect(() => {
    if (!selectedId) return;

    const shop = shops.find((s) => s.id === selectedId);

    if (shop) {
      setFlyTarget([shop.lat, shop.lng]);
    }

    const timeout = setTimeout(
      () => markerRefs.current[selectedId]?.openPopup(),
      300
    );

    return () => clearTimeout(timeout);
  }, [selectedId, shops]);

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      {/* ---------- map ---------- */}
      <div
        className={cn(
          "cb-card relative overflow-hidden",
          isDark && "cb-map-dark"
        )}
      >
        <MapContainer
          center={center}
          zoom={zoomFor(radiusKm)}
          scrollWheelZoom
          className="z-0 h-[60vh] w-full lg:h-[72vh]"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FlyTo
            center={flyTarget ?? center}
            zoom={flyTarget ? 15 : zoomFor(radiusKm)}
          />

          {/* User location and search radius. */}
          <Marker position={center} icon={youIcon} interactive={false} />

          <Circle
            center={center}
            radius={radiusKm * 1000}
            pathOptions={{
              color: "#FF5A36",
              weight: 1,
              fillOpacity: 0.05,
            }}
          />

          {/* One pin for each shop with LIVE listings. */}
          {shops.map((s) => (
            <Marker
              key={s.id}
              position={[s.lat, s.lng]}
              icon={priceIcon(s.cheapestPrice, s.id === selectedId)}
              ref={(m) => {
                markerRefs.current[s.id] = m;
              }}
              eventHandlers={{
                click: () => {
                  setFlyTarget(null);
                  setSelectedId(s.id);
                },
              }}
            >
              <Popup>
                <div className="w-48">
                  <p className="text-sm font-extrabold">{s.name}</p>

                  <p className="text-xs text-muted">
                    {s.category} &middot; {s.distanceKm.toFixed(1)} km away
                  </p>

                  <p className="mt-2 text-xs">
                    <span className="rounded-full bg-ok-soft px-2 py-0.5 font-bold text-ok">
                      {s.liveCount} deal{s.liveCount > 1 ? "s" : ""} live
                    </span>{" "}
                    from <b>{formatPKR(s.cheapestPrice)}</b>
                  </p>

                  <Link
                    href={`/shop/${s.id}`}
                    className="mt-3 flex h-9 items-center justify-center rounded-xl bg-brand text-xs font-extrabold text-white"
                  >
                    View shop
                  </Link>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Locate-me button. */}
        <button
          type="button"
          onClick={() => {
            setFlyTarget(null);
            setSelectedId(null);
            locate();
          }}
          aria-label="Use my location"
          className="absolute right-3 top-3 z-[500] flex h-10 w-10 items-center justify-center rounded-full bg-card text-ink shadow-lift"
        >
          <LocateFixed
            size={18}
            className={located ? "text-brand" : ""}
          />
        </button>
      </div>

      {/* ---------- side list ---------- */}
      <div className="space-y-3">
        {/* Search radius buttons. */}
        <div className="flex items-center gap-2">
          {RADII.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setFlyTarget(null);
                setRadiusKm(r);
              }}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-bold",
                r === radiusKm
                  ? "bg-brand text-white"
                  : "bg-card text-ink shadow-card"
              )}
            >
              {r} km
            </button>
          ))}
        </div>

        {geoMsg && (
          <p className="rounded-2xl bg-warn-soft px-3 py-2 text-xs font-semibold text-warn">
            {geoMsg}
          </p>
        )}

        {error && (
          <p className="rounded-2xl bg-warn-soft px-3 py-2 text-xs font-semibold text-warn">
            {error}
          </p>
        )}

        {/* Loading state, empty state, or nearby shops. */}
        {loading ? (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="cb-card h-20 animate-pulse"
              />
            ))}
          </div>
        ) : shops.length === 0 && !error ? (
          <div className="cb-card p-5 text-center">
            <MapPin className="mx-auto text-faint" />

            <p className="mt-2 text-sm font-bold">
              No deals within {radiusKm} km
            </p>

            <p className="text-xs text-muted">
              Try a bigger radius. Shops post new deals near closing time.
            </p>
          </div>
        ) : (
          <ul className="space-y-2 lg:max-h-[calc(72vh-3rem)] lg:overflow-y-auto">
            {shops.map((s) => (
              <li key={s.id}>
                <div
                  className={cn(
                    "cb-card p-4",
                    s.id === selectedId && "ring-2 ring-brand"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(s.id)}
                    className="w-full text-left"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold">
                          {s.name}
                        </p>

                        <p className="truncate text-xs text-muted">
                          {s.category} &middot; {s.distanceKm.toFixed(1)} km
                        </p>
                      </div>

                      <span className="flex-none rounded-full bg-brand-soft px-2.5 py-1 text-xs font-extrabold text-brand-ink">
                        from {formatPKR(s.cheapestPrice)}
                      </span>
                    </div>

                    <div className="mt-2 text-left text-xs font-bold text-ok">
                      {s.liveCount} live deals
                    </div>
                  </button>

                  <div className="mt-2 flex justify-end">
                    <Link
                      href={`/shop/${s.id}`}
                      className="text-xs font-bold text-brand"
                    >
                      View shop &rarr;
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}