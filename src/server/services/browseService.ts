import { prisma } from "@/lib/prisma";
import { distanceKm, isUuid } from "@/lib/utils";
import type { ListingCard, SearchFilters, ShopInfo } from "@/types";

// Shape of one shop on the map (used by the API and the map page)
export interface NearbyShop {
  id: string;
  name: string;
  category: string;
  address: string;
  lat: number;
  lng: number;
  distanceKm: number;
  liveCount: number; // how many live deals the shop has
  cheapestPrice: number; // lowest price among them
}

// Data for the shop page: the shop + its live deals
export interface ShopPageData {
  shop: ShopInfo;
  listings: ListingCard[];
}

// Find live deals that match the filters
export async function searchListings(
  filters: SearchFilters = {}
): Promise<ListingCard[]> {
  const { q, category, maxPrice, lat, lng, radiusKm } = filters;

  // 1. Query the database (only deals that can still be reserved)
  const listings = await prisma.listing.findMany({
    where: {
      status: "LIVE",
      quantityLeft: { gt: 0 },
      pickupEnd: { gt: new Date() }, // not expired
      ...(q ? { title: { contains: q, mode: "insensitive" as const } } : {}),
      ...(category ? { shop: { category } } : {}),
      ...(maxPrice !== undefined ? { price: { lte: maxPrice } } : {}),
    },
    include: { shop: true },
    orderBy: { pickupEnd: "asc" }, // soonest ending first
  });

  // 2. Turn each row into a ListingCard
  const hasLocation = typeof lat === "number" && typeof lng === "number";

  let cards: ListingCard[] = listings.map((l) => ({
    id: l.id,
    title: l.title,
    originalPrice: l.originalPrice,
    price: l.price,
    quantityLeft: l.quantityLeft,
    pickupEnd: l.pickupEnd.toISOString(),
    status: l.status,
    shop: {
      id: l.shop.id,
      name: l.shop.name,
      lat: l.shop.lat,
      lng: l.shop.lng,
    },
    // add distance only when the customer's location is known
    ...(hasLocation
      ? { distanceKm: distanceKm(lat, lng, l.shop.lat, l.shop.lng) }
      : {}),
  }));

  // 3. With a location: apply the radius (if any) and sort nearest first
  if (hasLocation) {
    if (radiusKm !== undefined) {
      cards = cards.filter((c) => (c.distanceKm ?? 0) <= radiusKm);
    }
    cards.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
  }

  return cards;
}

// Shops near a point that have at least one live deal
export async function getNearbyShops(
  lat: number,
  lng: number,
  radiusKm = 5
): Promise<NearbyShop[]> {
  // 1. All live deals, with their shop
  const listings = await prisma.listing.findMany({
    where: {
      status: "LIVE",
      quantityLeft: { gt: 0 },
      pickupEnd: { gt: new Date() },
    },
    include: { shop: true },
  });

  // 2. Group the deals by shop (count them and track the cheapest price)
  const byShop = new Map<string, NearbyShop>();
  for (const l of listings) {
    const existing = byShop.get(l.shop.id);
    if (existing) {
      existing.liveCount += 1;
      existing.cheapestPrice = Math.min(existing.cheapestPrice, l.price);
    } else {
      byShop.set(l.shop.id, {
        id: l.shop.id,
        name: l.shop.name,
        category: l.shop.category,
        address: l.shop.address,
        lat: l.shop.lat,
        lng: l.shop.lng,
        distanceKm: distanceKm(lat, lng, l.shop.lat, l.shop.lng),
        liveCount: 1,
        cheapestPrice: l.price,
      });
    }
  }

  // 3. Keep shops inside the radius, nearest first
  return Array.from(byShop.values())
    .filter((s) => s.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

// One shop + its live deals. Returns null if the shop does not exist.
export async function getShopPage(shopId: string): Promise<ShopPageData | null> {
  if (!isUuid(shopId)) return null;
  const shop = await prisma.shop.findUnique({ where: { id: shopId } });
  if (!shop) return null;

  // Only deals that can still be reserved
  const listings = await prisma.listing.findMany({
    where: {
      shopId,
      status: "LIVE",
      quantityLeft: { gt: 0 },
      pickupEnd: { gt: new Date() },
    },
    orderBy: { pickupEnd: "asc" }, // soonest ending first
  });

  return {
    shop: {
      id: shop.id,
      name: shop.name,
      category: shop.category as ShopInfo["category"],
      address: shop.address,
      lat: shop.lat,
      lng: shop.lng,
      closingTime: shop.closingTime,
    },
    listings: listings.map((l) => ({
      id: l.id,
      title: l.title,
      originalPrice: l.originalPrice,
      price: l.price,
      quantityLeft: l.quantityLeft,
      pickupEnd: l.pickupEnd.toISOString(),
      status: l.status,
      shop: { id: shop.id, name: shop.name, lat: shop.lat, lng: shop.lng },
    })),
  };
}