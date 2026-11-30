import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

import { fail, guardWrite, notConfigured, ok, readJson } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { DISTRICT_LABELS } from "@/lib/districts";
import {
  appendTrackingToken,
  createOrderRecord,
  listBuyerOrders,
  listMerchantOrders,
  ORDER_TOKENS_COOKIE,
  OrderInputError,
  parseTrackingTokensCookie,
  toPublicOrderView,
} from "@/lib/orders";
import { sendOrderConfirmationEmail } from "@/lib/resend";
import { getMyShop } from "@/lib/shops";
import { createOrderSchema } from "@/lib/validation/order";

const PAYMENT_LABELS: Record<string, string> = {
  cash_on_delivery: "Cash on Delivery",
  mcb_juice: "MCB Juice",
  card_on_delivery: "Card (POS)",
};

/**
 * GET /api/orders
 * - Default (?scope=buyer): returns orders placed by the signed-in buyer or tracked
 *   in this browser's HttpOnly `bazar_order_tokens` cookie.
 * - ?scope=merchant: returns orders belonging to the signed-in merchant's shop.
 */
export async function GET(request: NextRequest) {
  const blocked = notConfigured();
  if (blocked) return blocked;

  const scope = request.nextUrl.searchParams.get("scope") || "buyer";
  const user = await getUser();

  if (scope === "merchant") {
    if (!user) return fail(401, "notSignedIn");
    let myShop = null;
    try {
      myShop = await getMyShop(user.id);
    } catch {
      myShop = null;
    }
    if (!myShop) return ok({ orders: [] });

    try {
      const orders = await listMerchantOrders({
        shopId: myShop.id,
        shopSlug: myShop.slug,
      });
      return ok({ orders });
    } catch (err) {
      console.error("GET /api/orders?scope=merchant failed:", err);
      return fail(500, "loadFailed");
    }
  }

  const cookieStore = await cookies();
  const trackingTokens = parseTrackingTokensCookie(
    cookieStore.get(ORDER_TOKENS_COOKIE)?.value,
  );

  try {
    const orders = await listBuyerOrders({
      buyerId: user?.id ?? null,
      trackingTokens,
    });
    return ok({ orders });
  } catch (err) {
    console.error("GET /api/orders failed:", err);
    return fail(500, "loadFailed");
  }
}

/**
 * POST /api/orders
 * Validates customer, destination, fulfillment, payment, and cart items on the server,
 * computes authoritative MUR totals, persists the order in Supabase, sets an HttpOnly
 * tracking cookie for guest buyers, and sends an email receipt when configured.
 */
export async function POST(request: Request) {
  const blocked = guardWrite(request);
  if (blocked) return blocked;

  const body = await readJson(request);
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      errors[key] ??= issue.message;
    }
    return fail(400, "validation", { errors });
  }

  const user = await getUser();
  const orderInput = {
    ...parsed.data,
    buyerEmail: parsed.data.buyerEmail ?? user?.email ?? undefined,
  };

  try {
    const { order, shopWhatsapp } = await createOrderRecord(
      orderInput,
      user?.id ?? null,
    );

    const cookieStore = await cookies();
    const existingTokens = parseTrackingTokensCookie(
      cookieStore.get(ORDER_TOKENS_COOKIE)?.value,
    );
    const updatedCookieVal = appendTrackingToken(
      existingTokens,
      order.tracking_token,
    );
    cookieStore.set(ORDER_TOKENS_COOKIE, updatedCookieVal, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 90, // 90 days
    });

    if (order.buyer_email) {
      const districtLabel = DISTRICT_LABELS[order.district] ?? "Mauritius";
      const deliveryLabel =
        order.fulfillment_method === "pickup"
          ? "Store Pickup"
          : order.delivery_tier === "express"
            ? "Delivery (Grabbit Express)"
            : "Delivery (Same-Day)";
      const destination =
        order.fulfillment_method === "pickup"
          ? `${order.shop_name} (${districtLabel})`
          : [order.street_address, order.town, districtLabel]
              .filter(Boolean)
              .join(", ");

      // Non-blocking receipt email
      void sendOrderConfirmationEmail({
        to: order.buyer_email,
        orderNo: order.order_no,
        buyerName: order.buyer_name,
        shopName: order.shop_name,
        fulfillmentMethod: order.fulfillment_method,
        deliveryLabel,
        destination,
        paymentLabel: PAYMENT_LABELS[order.payment_method] ?? "Cash on Delivery",
        subtotalMur: order.subtotal_mur,
        deliveryFeeMur: order.delivery_fee_mur,
        totalMur: order.total_mur,
        items: (order.items ?? []).map((it) => ({
          title: it.title_snapshot,
          qty: it.qty,
          unitPriceMur: it.unit_price_mur,
        })),
      });
    }

    return ok(
      { order: toPublicOrderView(order, shopWhatsapp) },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof OrderInputError) return fail(400, err.code);
    console.error("POST /api/orders failed:", err);
    return fail(500, "orderFailed");
  }
}
