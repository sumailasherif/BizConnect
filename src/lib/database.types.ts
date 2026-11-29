/**
 * Row types for the tables the app uses, hand-written to match
 * supabase/migrations. (Replace with `supabase gen types` once the CLI is
 * linked to the project.)
 */
import type { District } from "@/lib/districts";
/** Languages: English, French, Mauritian Kreol (ISO 639-3 "mfe"). */
export type Locale = "en" | "fr" | "mfe";

export type UserRole = "buyer" | "merchant" | "admin";
export type VerificationStatus = "pending" | "verified" | "rejected";

export type Profile = {
  id: string;
  role: UserRole;
  full_name: string | null;
  phone: string | null;
  preferred_language: Locale;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Category = {
  id: string;
  slug: string;
  name_en: string;
  name_fr: string;
  name_mfe: string;
  parent_id: string | null;
  type: "product" | "service";
  sort_order: number;
};

export type Shop = {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description: string | null;
  category_id: string | null;
  whatsapp_phone: string;
  district: District;
  address: string | null;
  logo_url: string | null;
  cover_url: string | null;
  verification_status: VerificationStatus;
  rating_avg: number;
  rating_count: number;
  created_at: string;
  updated_at: string;
};

/** Picks the category name in the visitor's language. */
export function categoryName(category: Category, locale: Locale): string {
  return locale === "fr"
    ? category.name_fr
    : locale === "mfe"
      ? category.name_mfe
      : category.name_en;
}

export type OrderStatus =
  | "new"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "completed"
  | "cancelled";

export type FulfillmentMethod = "delivery" | "pickup";
export type DeliveryTier = "express" | "standard" | "pickup";
export type PaymentMethod = "cash_on_delivery" | "mcb_juice" | "card_on_delivery";
export type PaymentStatus = "unpaid" | "pending_verification" | "paid";

export type OrderItem = {
  id: string;
  order_id: string;
  shop_slug: string;
  shop_name: string;
  title_snapshot: string;
  image_url: string | null;
  unit_price_mur: number;
  qty: number;
  created_at: string;
};

export type OrderEvent = {
  id: string;
  order_id: string;
  status: OrderStatus;
  note: string | null;
  actor_id: string | null;
  created_at: string;
};

export type Order = {
  id: string;
  order_no: string;
  tracking_token: string;
  shop_id: string | null;
  shop_slug: string;
  shop_name: string;
  buyer_id: string | null;
  buyer_name: string;
  buyer_phone: string;
  buyer_email: string | null;
  channel: "shop_link" | "marketplace" | "whatsapp" | "facebook" | "instagram" | "manual";
  status: OrderStatus;
  fulfillment_method: FulfillmentMethod;
  delivery_tier: DeliveryTier;
  district: District;
  town: string;
  street_address: string | null;
  notes: string | null;
  payment_method: PaymentMethod;
  payment_reference: string | null;
  payment_status: PaymentStatus;
  subtotal_mur: number;
  delivery_fee_mur: number;
  total_mur: number;
  rider_info: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
  events?: OrderEvent[];
};

