import { z } from "zod";

import { districts, type District } from "@/lib/districts";

export const FREE_DELIVERY_THRESHOLD_MUR = 1500;
export const EXPRESS_DELIVERY_FEE_MUR = 95;
export const STANDARD_DELIVERY_FEE_MUR = 60;

/**
 * Normalizes Mauritian mobile/landline numbers ("5712 3456", "+230 5712 3456",
 * "212 3456") as well as international numbers ("+33 6 12 34 56 78") into E.164.
 */
export function normalizeOrderPhone(input: string): string | null {
  const cleaned = input.trim().replace(/[\s().-]/g, "");
  if (!cleaned) return null;

  let digits = cleaned;
  if (digits.startsWith("+")) digits = digits.slice(1);
  else if (digits.startsWith("00")) digits = digits.slice(2);

  // Mauritius 8-digit mobile (5xxxxxxx) or 7-digit landline (2/4/6xxxxxxx)
  if (/^[5]\d{7}$/.test(digits) || /^[246]\d{6}$/.test(digits)) {
    return `+230${digits}`;
  }
  if (/^230([5]\d{7}|[246]\d{6})$/.test(digits)) {
    return `+${digits}`;
  }
  // International E.164 (7 to 15 digits)
  if (cleaned.startsWith("+") && /^[1-9]\d{6,14}$/.test(digits)) {
    return `+${digits}`;
  }
  return null;
}

export function computeDeliveryFeeMur(
  subtotalMur: number,
  fulfillmentMethod: "delivery" | "pickup",
  deliveryTier: "express" | "standard" | "pickup",
): number {
  if (fulfillmentMethod === "pickup" || subtotalMur <= 0) return 0;
  if (subtotalMur >= FREE_DELIVERY_THRESHOLD_MUR) return 0;
  return deliveryTier === "standard"
    ? STANDARD_DELIVERY_FEE_MUR
    : EXPRESS_DELIVERY_FEE_MUR;
}

const optionalTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { message: "tooLong" })
    .transform((v) => (v === "" ? undefined : v))
    .optional();

export const orderItemInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { message: "required" })
    .max(160, { message: "tooLong" }),
  price: z
    .number({ message: "invalidPrice" })
    .finite()
    .min(0, { message: "invalidPrice" })
    .max(10_000_000, { message: "invalidPrice" }),
  qty: z
    .number({ message: "invalidQty" })
    .int()
    .min(1, { message: "invalidQty" })
    .max(99, { message: "invalidQty" }),
  img: optionalTrimmed(500),
  shop: optionalTrimmed(120),
  shopSlug: optionalTrimmed(80),
});

export const createOrderSchema = z
  .object({
    buyerName: z
      .string()
      .trim()
      .min(2, { message: "nameTooShort" })
      .max(100, { message: "tooLong" }),
    buyerPhone: z.string().transform((val, ctx) => {
      const normalized = normalizeOrderPhone(val);
      if (!normalized) {
        ctx.addIssue({ code: "custom", message: "phoneFormat" });
        return z.NEVER;
      }
      return normalized;
    }),
    buyerEmail: z
      .email({ message: "emailFormat" })
      .max(254, { message: "tooLong" })
      .optional()
      .or(z.literal("").transform(() => undefined)),
    fulfillmentMethod: z.enum(["delivery", "pickup"]),
    deliveryTier: z.enum(["express", "standard", "pickup"]).default("express"),
    district: z.enum(districts).default("port_louis" as District),
    town: z
      .string()
      .trim()
      .min(2, { message: "townRequired" })
      .max(100, { message: "tooLong" }),
    streetAddress: optionalTrimmed(300),
    notes: optionalTrimmed(500),
    paymentMethod: z.enum(["cash_on_delivery", "mcb_juice", "card_on_delivery"]),
    paymentReference: optionalTrimmed(80),
    channel: z
      .enum(["shop_link", "marketplace", "whatsapp", "facebook", "instagram", "manual"])
      .default("marketplace"),
    items: z
      .array(orderItemInputSchema)
      .min(1, { message: "emptyCart" })
      .max(50, { message: "tooManyItems" }),
  })
  .superRefine((data, ctx) => {
    if (
      data.fulfillmentMethod === "delivery" &&
      (!data.streetAddress || data.streetAddress.trim().length < 3)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["streetAddress"],
        message: "addressRequired",
      });
    }
  });

export type CreateOrderInput = z.input<typeof createOrderSchema>;
export type CreateOrderData = z.output<typeof createOrderSchema>;

export const updateOrderSchema = z.object({
  status: z.enum([
    "new",
    "confirmed",
    "preparing",
    "ready",
    "out_for_delivery",
    "delivered",
    "completed",
    "cancelled",
  ]),
  riderInfo: optionalTrimmed(120),
  paymentStatus: z.enum(["unpaid", "pending_verification", "paid"]).optional(),
  note: optionalTrimmed(240),
});
