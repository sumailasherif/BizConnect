import "server-only";

import { randomBytes, randomUUID } from "node:crypto";

import type {
  Order,
  OrderEvent,
  OrderItem,
  OrderStatus,
  PaymentStatus,
} from "@/lib/database.types";
import { SHOWCASE_SHOPS } from "@/lib/showcase-shops";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  computeDeliveryFeeMur,
  type CreateOrderData,
} from "@/lib/validation/order";

const PRIVATE_ORDERS_BUCKET = "bazar-orders-private";
export const ORDER_TOKENS_COOKIE = "bazar_order_tokens";

export type PublicOrderView = Omit<Order, "tracking_token"> & {
  shop_whatsapp: string | null;
};

let ensuredBucket = false;

/** A checkout item that does not match the shop's real catalogue. */
export class OrderInputError extends Error {
  constructor(public code: "unknownShop" | "unknownItem" | "itemNotAvailable") {
    super(code);
    this.name = "OrderInputError";
  }
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code && ["42P01", "PGRST204", "PGRST205"].includes(error.code)) {
    return true;
  }
  return /could not find the table/i.test(error.message ?? "");
}

function normalizeTitleKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Resolves shop slug, shop name, shop WhatsApp phone, and authoritative catalogue price
 * whenever an item matches a known shop catalogue entry.
 */
function resolveCatalogueItem(input: {
  title: string;
  price: number;
  img?: string;
  shop?: string;
  shopSlug?: string;
}): {
  shopSlug: string;
  shopName: string;
  shopWhatsapp: string | null;
  titleSnapshot: string;
  unitPriceMur: number;
  imageUrl: string | null;
} {
  const titleNorm = normalizeTitleKey(input.title);
  const slugCandidate = input.shopSlug?.trim().toLowerCase();

  let matchedShop = slugCandidate ? SHOWCASE_SHOPS[slugCandidate] : undefined;

  if (!matchedShop && input.shop) {
    const shopNameNorm = input.shop.trim().toLowerCase();
    matchedShop = Object.values(SHOWCASE_SHOPS).find(
      (s) => s.name.toLowerCase() === shopNameNorm,
    );
  }

  if (!matchedShop) {
    matchedShop = Object.values(SHOWCASE_SHOPS).find((s) =>
      s.items.some(([t]) => normalizeTitleKey(t) === titleNorm),
    );
  }

  if (matchedShop) {
    const exactItem = matchedShop.items.find(
      ([t]) => normalizeTitleKey(t) === titleNorm,
    );
    const unitPriceMur = exactItem ? exactItem[1] : Math.round(input.price * 100) / 100;
    const rawImg = input.img?.trim() || matchedShop.img;
    const imageUrl = rawImg
      ? rawImg.startsWith("/") || rawImg.startsWith("http")
        ? rawImg
        : `/${rawImg}`
      : null;

    return {
      shopSlug: matchedShop.id,
      shopName: matchedShop.name,
      shopWhatsapp: matchedShop.phone ?? null,
      titleSnapshot: exactItem ? exactItem[0] : input.title.trim(),
      unitPriceMur,
      imageUrl,
    };
  }

  const rawImg = input.img?.trim();
  return {
    shopSlug: slugCandidate || "bazar-marketplace",
    shopName: input.shop?.trim() || "BizConnect Marketplace",
    shopWhatsapp: null,
    titleSnapshot: input.title.trim(),
    unitPriceMur: Math.round(input.price * 100) / 100,
    imageUrl: rawImg
      ? rawImg.startsWith("/") || rawImg.startsWith("http")
        ? rawImg
        : `/${rawImg}`
      : null,
  };
}

function lookupShopWhatsapp(shopSlug: string): string | null {
  return SHOWCASE_SHOPS[shopSlug.toLowerCase()]?.phone ?? null;
}

export function toPublicOrderView(order: Order, overrideWhatsapp?: string | null): PublicOrderView {
  const { tracking_token: _token, ...rest } = order;
  void _token;
  return {
    ...rest,
    subtotal_mur: Number(rest.subtotal_mur),
    delivery_fee_mur: Number(rest.delivery_fee_mur),
    total_mur: Number(rest.total_mur),
    items: (rest.items ?? []).map((it) => ({
      ...it,
      unit_price_mur: Number(it.unit_price_mur),
      qty: Number(it.qty),
    })),
    shop_whatsapp: overrideWhatsapp ?? lookupShopWhatsapp(rest.shop_slug),
  };
}

function generateOrderNumber(): string {
  const now = new Date();
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(now.getUTCDate()).padStart(2, "0");
  const suffix = randomBytes(2).toString("hex").toUpperCase();
  return `BZR-${yy}${mm}${dd}-${suffix}`;
}

async function ensurePrivateOrdersBucket() {
  if (ensuredBucket) return;
  const admin = createAdminClient();
  const { data: existing } = await admin.storage.getBucket(PRIVATE_ORDERS_BUCKET);
  if (!existing) {
    await admin.storage.createBucket(PRIVATE_ORDERS_BUCKET, {
      public: false,
      fileSizeLimit: 524288,
      allowedMimeTypes: ["application/json"],
    });
  }
  ensuredBucket = true;
}

async function saveOrderToPrivateBucket(order: Order): Promise<void> {
  await ensurePrivateOrdersBucket();
  const admin = createAdminClient();
  const payload = JSON.stringify(order);
  const { error } = await admin.storage
    .from(PRIVATE_ORDERS_BUCKET)
    .upload(`orders/${order.id}.json`, payload, {
      contentType: "application/json",
      upsert: true,
    });
  if (error) {
    throw new Error(`Order storage write failed: ${error.message}`);
  }
}

async function listOrdersFromPrivateBucket(): Promise<Order[]> {
  await ensurePrivateOrdersBucket();
  const admin = createAdminClient();
  const { data: files, error } = await admin.storage
    .from(PRIVATE_ORDERS_BUCKET)
    .list("orders", {
      limit: 100,
      sortBy: { column: "created_at", order: "desc" },
    });
  if (error || !files?.length) return [];

  const loaded = await Promise.all(
    files
      .filter((f) => f.name.endsWith(".json"))
      .map(async (f) => {
        const { data } = await admin.storage
          .from(PRIVATE_ORDERS_BUCKET)
          .download(`orders/${f.name}`);
        if (!data) return null;
        try {
          return JSON.parse(await data.text()) as Order;
        } catch {
          return null;
        }
      }),
  );

  return loaded
    .filter((o): o is Order => Boolean(o))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

async function getOrderFromPrivateBucket(orderId: string): Promise<Order | null> {
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return null;
  await ensurePrivateOrdersBucket();
  const admin = createAdminClient();
  const { data, error } = await admin.storage
    .from(PRIVATE_ORDERS_BUCKET)
    .download(`orders/${orderId}.json`);
  if (error || !data) return null;
  try {
    return JSON.parse(await data.text()) as Order;
  } catch {
    return null;
  }
}

export function parseTrackingTokensCookie(rawCookie: string | undefined): string[] {
  if (!rawCookie) return [];
  return rawCookie
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^[0-9a-f]{32}$/i.test(s))
    .slice(0, 30);
}

export function appendTrackingToken(existing: string[], nextToken: string): string {
  const deduped = [nextToken, ...existing.filter((t) => t !== nextToken)].slice(0, 30);
  return deduped.join(",");
}

export async function createOrderRecord(
  data: CreateOrderData,
  buyerId: string | null,
): Promise<{ order: Order; shopWhatsapp: string | null }> {
  const admin = createAdminClient();
  const nowIso = new Date().toISOString();
  const orderId = randomUUID();
  const orderNo = generateOrderNumber();
  const trackingToken = randomBytes(16).toString("hex");

  // Prices and shop identity always come from the database when the shop is
  // real. A browser can no longer send its own price for a database product.
  const resolvedItems = await Promise.all(
    data.items.map(async (item) => {
      const base = resolveCatalogueItem(item);
      const slug = base.shopSlug;

      const { data: dbShop, error: shopErr } = await admin
        .from("shops")
        .select("id, name, whatsapp_phone")
        .eq("slug", slug)
        .maybeSingle();

      if (shopErr && !isMissingTableError(shopErr)) {
        throw new OrderInputError("unknownShop");
      }

      if (dbShop) {
        const { data: dbProduct, error: productErr } = await admin
          .from("products")
          .select("id, name, price_mur, image_url, visible, stock")
          .eq("shop_id", dbShop.id)
          .eq("name", item.title.trim())
          .maybeSingle();

        if (productErr || !dbProduct) throw new OrderInputError("unknownItem");
        if (dbProduct.visible === false) throw new OrderInputError("itemNotAvailable");
        if (
          typeof dbProduct.stock === "number" &&
          dbProduct.stock < item.qty
        ) {
          throw new OrderInputError("itemNotAvailable");
        }

        return {
          shopSlug: slug,
          shopName: dbShop.name as string,
          shopWhatsapp: (dbShop.whatsapp_phone as string | null) ?? base.shopWhatsapp,
          titleSnapshot: dbProduct.name as string,
          unitPriceMur: Number(dbProduct.price_mur),
          imageUrl: (dbProduct.image_url as string | null) ?? base.imageUrl,
          qty: item.qty,
        };
      }

      const showcase = SHOWCASE_SHOPS[slug];
      if (!showcase) throw new OrderInputError("unknownShop");
      const exact = showcase.items.some(
        ([title]) => normalizeTitleKey(title) === normalizeTitleKey(item.title),
      );
      if (!exact) throw new OrderInputError("unknownItem");

      return { ...base, qty: item.qty };
    }),
  );

  const uniqueShops = Array.from(
    new Map(resolvedItems.map((it) => [it.shopSlug, it])).values(),
  );
  const primaryShop = uniqueShops[0]!;
  const shopDisplayName =
    uniqueShops.length > 1
      ? `${primaryShop.shopName} + ${uniqueShops.length - 1} more`
      : primaryShop.shopName;

  // Resolve real shop UUID & WhatsApp if public.shops exists in Supabase
  let resolvedShopId: string | null = null;
  let dbShopWhatsapp: string | null = null;
  try {
    const { data: dbShop, error: shopErr } = await admin
      .from("shops")
      .select("id, name, whatsapp_phone")
      .eq("slug", primaryShop.shopSlug)
      .maybeSingle();
    if (!shopErr && dbShop) {
      resolvedShopId = dbShop.id as string;
      dbShopWhatsapp = (dbShop.whatsapp_phone as string | null) ?? null;
    }
  } catch {
    // shops table may not be migrated yet; showcase metadata still resolves cleanly
  }

  const subtotalMur = resolvedItems.reduce(
    (sum, it) => sum + it.unitPriceMur * it.qty,
    0,
  );
  const effectiveTier =
    data.fulfillmentMethod === "pickup" ? "pickup" : data.deliveryTier;
  const deliveryFeeMur = computeDeliveryFeeMur(
    subtotalMur,
    data.fulfillmentMethod,
    effectiveTier,
  );
  const totalMur = subtotalMur + deliveryFeeMur;

  const paymentStatus: PaymentStatus =
    data.paymentMethod === "mcb_juice" && data.paymentReference
      ? "pending_verification"
      : "unpaid";

  const itemsRecords: OrderItem[] = resolvedItems.map((it) => ({
    id: randomUUID(),
    order_id: orderId,
    shop_slug: it.shopSlug,
    shop_name: it.shopName,
    title_snapshot: it.titleSnapshot,
    image_url: it.imageUrl,
    unit_price_mur: it.unitPriceMur,
    qty: it.qty,
    created_at: nowIso,
  }));

  const initialEvent: OrderEvent = {
    id: randomUUID(),
    order_id: orderId,
    status: "new",
    note:
      data.fulfillmentMethod === "pickup"
        ? "Order placed for store pickup"
        : `Order placed (${effectiveTier === "express" ? "Grabbit Express" : "Same-Day Delivery"})`,
    actor_id: buyerId,
    created_at: nowIso,
  };

  const fullOrder: Order = {
    id: orderId,
    order_no: orderNo,
    tracking_token: trackingToken,
    shop_id: resolvedShopId,
    shop_slug: primaryShop.shopSlug,
    shop_name: shopDisplayName,
    buyer_id: buyerId,
    buyer_name: data.buyerName,
    buyer_phone: data.buyerPhone,
    buyer_email: data.buyerEmail ?? null,
    channel: data.channel,
    status: "new",
    fulfillment_method: data.fulfillmentMethod,
    delivery_tier: effectiveTier,
    district: data.district,
    town: data.town,
    street_address:
      data.fulfillmentMethod === "delivery" ? (data.streetAddress ?? null) : null,
    notes: data.notes ?? null,
    payment_method: data.paymentMethod,
    payment_reference: data.paymentReference ?? null,
    payment_status: paymentStatus,
    subtotal_mur: subtotalMur,
    delivery_fee_mur: deliveryFeeMur,
    total_mur: totalMur,
    rider_info: null,
    created_at: nowIso,
    updated_at: nowIso,
    items: itemsRecords,
    events: [initialEvent],
  };

  const { items: _items, events: _events, ...orderRow } = fullOrder;
  void _items;
  void _events;

  const { error: orderErr } = await admin.from("orders").insert(orderRow);

  if (orderErr) {
    if (isMissingTableError(orderErr)) {
      await saveOrderToPrivateBucket(fullOrder);
      return {
        order: fullOrder,
        shopWhatsapp: dbShopWhatsapp ?? primaryShop.shopWhatsapp,
      };
    }
    throw new Error(`Order insert failed (${orderErr.code}): ${orderErr.message}`);
  }

  const [{ error: itemsErr }, { error: eventsErr }] = await Promise.all([
    admin.from("order_items").insert(itemsRecords),
    admin.from("order_events").insert(initialEvent),
  ]);

  if (itemsErr) {
    throw new Error(`Order items insert failed: ${itemsErr.message}`);
  }
  if (eventsErr) {
    console.error("Order event insert warning:", eventsErr.message);
  }

  return {
    order: fullOrder,
    shopWhatsapp: dbShopWhatsapp ?? primaryShop.shopWhatsapp,
  };
}

export async function listBuyerOrders(params: {
  buyerId: string | null;
  trackingTokens: string[];
}): Promise<PublicOrderView[]> {
  const { buyerId, trackingTokens } = params;
  if (!buyerId && trackingTokens.length === 0) return [];

  const admin = createAdminClient();
  const collected = new Map<string, Order>();

  if (buyerId) {
    const { data, error } = await admin
      .from("orders")
      .select("*, items:order_items(*), events:order_events(*)")
      .eq("buyer_id", buyerId)
      .order("created_at", { ascending: false })
      .limit(40);

    if (error) {
      if (isMissingTableError(error)) {
        const fallback = await listOrdersFromPrivateBucket();
        const tokenSet = new Set(trackingTokens);
        return fallback
          .filter(
            (o) =>
              (buyerId && o.buyer_id === buyerId) ||
              tokenSet.has(o.tracking_token),
          )
          .map((o) => toPublicOrderView(o));
      }
      throw new Error(`Buyer orders query failed: ${error.message}`);
    }

    for (const row of (data as Order[] | null) ?? []) {
      collected.set(row.id, row);
    }
  }

  if (trackingTokens.length > 0) {
    const { data, error } = await admin
      .from("orders")
      .select("*, items:order_items(*), events:order_events(*)")
      .in("tracking_token", trackingTokens)
      .order("created_at", { ascending: false })
      .limit(40);

    if (error) {
      if (isMissingTableError(error)) {
        const fallback = await listOrdersFromPrivateBucket();
        const tokenSet = new Set(trackingTokens);
        return fallback
          .filter(
            (o) =>
              (buyerId && o.buyer_id === buyerId) ||
              tokenSet.has(o.tracking_token),
          )
          .map((o) => toPublicOrderView(o));
      }
      throw new Error(`Guest orders query failed: ${error.message}`);
    }

    for (const row of (data as Order[] | null) ?? []) {
      collected.set(row.id, row);
    }
  }

  return Array.from(collected.values())
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((o) => toPublicOrderView(o));
}

export async function listMerchantOrders(params: {
  shopId: string;
  shopSlug: string;
}): Promise<PublicOrderView[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("orders")
    .select("*, items:order_items(*), events:order_events(*)")
    .or(`shop_id.eq.${params.shopId},shop_slug.eq.${params.shopSlug}`)
    .order("created_at", { ascending: false })
    .limit(60);

  if (error) {
    if (isMissingTableError(error)) {
      const fallback = await listOrdersFromPrivateBucket();
      return fallback
        .filter(
          (o) =>
            o.shop_id === params.shopId ||
            o.shop_slug === params.shopSlug ||
            (o.items ?? []).some((i) => i.shop_slug === params.shopSlug),
        )
        .map((o) => toPublicOrderView(o));
    }
    throw new Error(`Merchant orders query failed: ${error.message}`);
  }

  return ((data as Order[] | null) ?? []).map((o) => toPublicOrderView(o));
}

export async function updateOrderStatus(params: {
  orderId: string;
  actorUserId: string | null;
  trackingTokens: string[];
  merchantShop: { id: string; slug: string } | null;
  nextStatus: OrderStatus;
  riderInfo?: string;
  paymentStatus?: PaymentStatus;
  note?: string;
}): Promise<{ ok: true; order: PublicOrderView } | { ok: false; status: number; error: string }> {
  const admin = createAdminClient();
  let existing: Order | null = null;
  let usingFallback = false;

  const { data, error } = await admin
    .from("orders")
    .select("*, items:order_items(*), events:order_events(*)")
    .eq("id", params.orderId)
    .maybeSingle();

  if (error) {
    if (isMissingTableError(error)) {
      usingFallback = true;
      existing = await getOrderFromPrivateBucket(params.orderId);
    } else {
      return { ok: false, status: 500, error: "updateFailed" };
    }
  } else {
    existing = (data as Order | null) ?? null;
  }

  if (!existing) {
    return { ok: false, status: 404, error: "orderNotFound" };
  }

  const isBuyer =
    (Boolean(params.actorUserId) && existing.buyer_id === params.actorUserId) ||
    params.trackingTokens.includes(existing.tracking_token);

  // Only the shop that owns the order may move it forward. A merchant who
  // happens to sell one item in a multi-shop cart must not change the order.
  const isMerchant =
    Boolean(params.merchantShop) &&
    (existing.shop_id === params.merchantShop!.id ||
      existing.shop_slug === params.merchantShop!.slug);

  if (!isBuyer && !isMerchant) {
    return { ok: false, status: 403, error: "forbidden" };
  }

  // Buyers may only cancel while the order is still "new" or "confirmed".
  if (!isMerchant) {
    if (params.nextStatus !== "cancelled") {
      return { ok: false, status: 403, error: "forbidden" };
    }
    if (!["new", "confirmed"].includes(existing.status)) {
      return { ok: false, status: 409, error: "cannotCancelNow" };
    }
  }

  const nowIso = new Date().toISOString();
  const nextPaymentStatus: PaymentStatus =
    params.paymentStatus ??
    (params.nextStatus === "delivered" || params.nextStatus === "completed"
      ? "paid"
      : existing.payment_status);

  const nextRider =
    params.riderInfo !== undefined ? params.riderInfo : existing.rider_info;

  const eventRecord: OrderEvent = {
    id: randomUUID(),
    order_id: existing.id,
    status: params.nextStatus,
    note: params.note ?? null,
    actor_id: params.actorUserId,
    created_at: nowIso,
  };

  if (usingFallback) {
    const updatedOrder: Order = {
      ...existing,
      status: params.nextStatus,
      payment_status: nextPaymentStatus,
      rider_info: nextRider ?? null,
      updated_at: nowIso,
      events: [...(existing.events ?? []), eventRecord],
    };
    await saveOrderToPrivateBucket(updatedOrder);
    return { ok: true, order: toPublicOrderView(updatedOrder) };
  }

  const { error: updErr } = await admin
    .from("orders")
    .update({
      status: params.nextStatus,
      payment_status: nextPaymentStatus,
      rider_info: nextRider ?? null,
    })
    .eq("id", existing.id);

  if (updErr) {
    return { ok: false, status: 500, error: "updateFailed" };
  }

  await admin.from("order_events").insert(eventRecord);

  const updatedOrder: Order = {
    ...existing,
    status: params.nextStatus,
    payment_status: nextPaymentStatus,
    rider_info: nextRider ?? null,
    updated_at: nowIso,
    events: [...(existing.events ?? []), eventRecord],
  };

  return { ok: true, order: toPublicOrderView(updatedOrder) };
}
