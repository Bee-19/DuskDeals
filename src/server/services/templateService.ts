/**
 * TEMPLATE SERVICE - extra functions for the templates page (M7)
 * OWNER: Munazza
 * createTemplate stays in listingService.ts.
 */
import type { TemplateInput } from "@/lib/validators";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/server/errors";
import { isUuid } from "@/lib/utils";

// A template as the page needs it: the form fields + id + active
export type TemplateRow = TemplateInput & { id: string; active: boolean };

/** All templates of one shop, including id and active (for the pause/resume toggle). */
export async function getTemplateRows(shopId: string): Promise<TemplateRow[]> {
  return prisma.listingTemplate.findMany({
    where: { shopId },
    select: {
      id: true,
      title: true,
      originalPrice: true,
      price: true,
      quantity: true,
      startTime: true,
      pickupEndTime: true,
      active: true,
    },
    orderBy: { startTime: "asc" },
  });
}

/** Pause (false) or resume (true) a template. Filtering by shopId blocks other shops. */
export async function setTemplateActive(id: string, shopId: string, active: boolean): Promise<void> {
  if (!isUuid(id)) throw new AppError("Template not found", 404);
  const result = await prisma.listingTemplate.updateMany({
    where: { id, shopId },
    data: { active },
  });
  if (result.count === 0) throw new AppError("Template not found", 404);
}