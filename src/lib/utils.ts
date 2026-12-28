import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes: cn("px-2", cond && "px-4") */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function discountPct(original: number, discounted: number) {
  return Math.round((1 - discounted / original) * 100);
}

/** 1500 -> "Rs 1,500" */
export function formatPKR(amount: number) {
  return `Rs ${Math.round(amount).toLocaleString("en-PK")}`;
}

/** ISO date -> "9:30 PM" */
export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-PK", { hour: "numeric", minute: "2-digit" });
}

/** Haversine - km between two coords (Batool: nearby shops) */
export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Short pickup code "CB-7K3M" (no 0/O/1/I) - Nouman: createOrder */
export function generatePickupCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `CB-${s}`;
}

/** True if the text looks like a database id (uuid). Bad ids in the URL then give "not found" instead of a crash. */
export function isUuid(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}
