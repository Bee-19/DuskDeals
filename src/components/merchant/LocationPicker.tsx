"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";

// Our own simple pin (a coral dot). This avoids Leaflet's default marker images,
// which break in Next.js builds.
const pinIcon = L.divIcon({
  className: "",
  html: '<div class="h-6 w-6 rounded-full border-4 border-white bg-brand shadow-lg"></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

type Props = {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
};

// Listens for clicks on the map and moves the pin there
function ClickToMove({ onChange }: { onChange: Props["onChange"] }) {
  useMapEvents({
    click(e) {
      onChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function LocationPicker({ lat, lng, onChange }: Props) {
  return (
    <div className="relative z-0 h-72 overflow-hidden rounded-3xl border border-line sm:h-96">
      <MapContainer center={[lat, lng]} zoom={14} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickToMove onChange={onChange} />
        {/* Draggable pin: when the drag ends we read its new position */}
        <Marker
          position={[lat, lng]}
          icon={pinIcon}
          draggable
          eventHandlers={{
            dragend(e) {
              const pos = (e.target as L.Marker).getLatLng();
              onChange(pos.lat, pos.lng);
            },
          }}
        />
      </MapContainer>
    </div>
  );
}