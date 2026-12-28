import { prisma } from "@/lib/prisma";
import type { ShopInput } from "@/lib/validators";
import type { ShopInfo } from "@/types";
import { AppError } from "@/server/errors";
import { isUuid } from "@/lib/utils";

// Turns a database Shop row into the ShopInfo shape the rest of the app uses
function toShopInfo(shop: {
  id: string;
  name: string;
  category: string;
  address: string;
  lat: number;
  lng: number;
  closingTime: string | null;
}): ShopInfo {
  return {
    id: shop.id,
    name: shop.name,
    category: shop.category,
    address: shop.address,
    lat: shop.lat,
    lng: shop.lng,
    closingTime: shop.closingTime ?? null,
  };
}

// Create a shop for this owner. Each owner can only have one shop.
export async function createShop(ownerId: string, data: ShopInput): Promise<ShopInfo> {
  const existing = await prisma.shop.findUnique({ where: { ownerId } });
  if (existing) throw new AppError("You already have a shop", 409);

  const shop = await prisma.shop.create({
    data: {
      ownerId,
      name: data.name,
      category: data.category,
      address: data.address,
      lat: data.lat,
      lng: data.lng,
      closingTime: data.closingTime || null,
    },
  });
  return toShopInfo(shop);
}

// Update a shop, but only if the logged-in user is its owner
export async function updateShop(
  ownerId: string,
  shopId: string,
  data: ShopInput
): Promise<ShopInfo> {
  const shop = await prisma.shop.findUnique({ where: { id: shopId } });
  if (!shop) throw new AppError("Shop not found", 404);
  if (shop.ownerId !== ownerId) throw new AppError("You can only edit your own shop", 403);

  const updated = await prisma.shop.update({
    where: { id: shopId },
    data: {
      name: data.name,
      category: data.category,
      address: data.address,
      lat: data.lat,
      lng: data.lng,
      closingTime: data.closingTime || null,
    },
  });
  return toShopInfo(updated);
}

// The shop that belongs to this owner (null if they haven't created one yet)
export async function getMyShop(ownerId: string): Promise<ShopInfo | null> {
  const shop = await prisma.shop.findUnique({ where: { ownerId } });
  return shop ? toShopInfo(shop) : null;
}

// Any shop by its id (null if it doesn't exist)
export async function getShop(id: string): Promise<ShopInfo | null> {
  if (!isUuid(id)) return null;
  const shop = await prisma.shop.findUnique({ where: { id } });
  return shop ? toShopInfo(shop) : null;
}