import { z } from "zod";

/**
 * Form validation (zod). Each owner fills in their own schema.
 * The same schema is used in the form AND in the API route.
 */

// OWNER: Fatima
export const shopSchema = z.object({
  name: z.string().trim().min(2, "Shop name is too short").max(80, "Shop name is too long"),
  category: z.enum(["Bakery", "Cafe", "Restaurant"], {
    errorMap: () => ({ message: "Choose Bakery, Cafe or Restaurant" }),
  }),
  address: z.string().trim().min(5, "Please enter the full address").max(200),
  lat: z.coerce.number().min(23, "Location must be inside Pakistan").max(37, "Location must be inside Pakistan"),
  lng: z.coerce.number().min(60, "Location must be inside Pakistan").max(78, "Location must be inside Pakistan"),
  // Optional. 24-hour "HH:MM", e.g. "22:30"
  closingTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Closing time must look like 22:30")
    .nullish(),
});

export type ShopInput = z.infer<typeof shopSchema>;
// OWNER: Munazza
// Plain object with the field rules. Kept separate so it can still be used
// with .partial() (a schema with .refine() cannot use .partial()).
export const listingBaseSchema = z.object({
  title: z.string().trim().min(2, "Title is too short"),
  description: z.string().optional(),
  originalPrice: z.number().int("Price must be a whole number").min(1, "Original price must be more than 0"),
  price: z.number().int("Price must be a whole number").min(1, "Price must be more than 0"),
  quantity: z
    .number()
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(100, "Quantity cannot be more than 100"),
  // Optional: createListing always sets pickupStart to "now"
  pickupStart: z.string().optional(),
  pickupEnd: z.string(),
});

// The real schema: field rules + rules that compare fields
export const listingSchema = listingBaseSchema
  // price must not be more than the original price
  .refine((d) => d.price <= d.originalPrice, {
    message: "Discounted price cannot be more than the original price",
    path: ["price"],
  })
  // pickupEnd must be a real date
  .refine((d) => !isNaN(new Date(d.pickupEnd).getTime()), {
    message: "Pickup end time is not a valid date",
    path: ["pickupEnd"],
  })
  // pickupEnd must be in the future (checked every time the schema runs)
  .refine((d) => new Date(d.pickupEnd).getTime() > Date.now(), {
    message: "Pickup end time must be in the future",
    path: ["pickupEnd"],
  });
export type ListingInput = z.infer<typeof listingSchema>;

// OWNER: Munazza
// "HH:MM" in 24 hour format, e.g. "21:00"
const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const templateSchema = z
  .object({
    title: z.string().trim().min(2, "Title is too short"),
    originalPrice: z.number().int().min(1, "Original price must be more than 0"),
    price: z.number().int().min(1, "Price must be more than 0"),
    quantity: z.number().int().min(1, "Quantity must be at least 1").max(100, "Quantity cannot be more than 100"),
    startTime: z.string().regex(timeRegex, "Use the format HH:MM, e.g. 21:00"),
    pickupEndTime: z.string().regex(timeRegex, "Use the format HH:MM, e.g. 22:30"),
  })
  .refine((d) => d.price <= d.originalPrice, {
    message: "Discounted price cannot be more than the original price",
    path: ["price"],
  })
  // "HH:MM" strings compare correctly as text, so "22:30" > "21:00"
  .refine((d) => d.pickupEndTime > d.startTime, {
    message: "Pickup end time must be after the start time",
    path: ["pickupEndTime"],
  });
export type TemplateInput = z.infer<typeof templateSchema>;

// OWNER: Nouman
export const reserveSchema = z.object({
  items: z
    .array(z.object({ listingId: z.string().uuid(), qty: z.number().int().min(1).max(10) }))
    .min(1)
    .max(10),
});

// OWNER: Nouman
export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(60, "Name is too long"),
});