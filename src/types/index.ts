/**
 * Shared types = the "contracts" between members.
 * If you change a type here, tell the people who use it.
 */

export type Role = "CUSTOMER" | "MERCHANT";
export type ListingStatus = "LIVE" | "SOLD_OUT" | "CLOSED" | "EXPIRED";
export type OrderStatus = "RESERVED" | "COLLECTED" | "CANCELLED" | "NO_SHOW";

export interface CurrentUser {
  id: string;
  email: string;
  name: string | null;
  role: Role | null; // null = has not picked a role yet -> send to /role
}

export interface ShopInfo {
  id: string;
  name: string;
  category: string;
  address: string;
  lat: number;
  lng: number;
  closingTime: string | null;
}

export interface ListingCard {
  id: string;
  title: string;
  originalPrice: number;
  price: number;
  quantityLeft: number;
  pickupEnd: string; // ISO date
  status: ListingStatus;
  shop: Pick<ShopInfo, "id" | "name" | "lat" | "lng">;
  distanceKm?: number;
}

export interface SearchFilters {
  q?: string;
  category?: string;
  maxPrice?: number;
  lat?: number;
  lng?: number;
  radiusKm?: number;
}

export interface CartItem {
  listingId: string;
  qty: number;
}

export interface OrderSummary {
  id: string;
  pickupCode: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  shop: Pick<ShopInfo, "id" | "name" | "address">;
  items: { title: string; qty: number; price: number }[];
  /** Latest time to pick up (earliest pickupEnd of the items). ISO date. */
  pickupBy?: string;
  /** Money saved vs original price. */
  saved?: number;
  customerName?: string | null;
}

export interface ShopReport {
  totalOrders: number;
  itemsSaved: number;
  earned: number;
  last7Days: { day: string; orders: number; earned: number }[];
}
