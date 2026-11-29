import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

import { fail, guardWrite, ok, readJson } from "@/lib/api";
import { getUser } from "@/lib/auth";
import {
  ORDER_TOKENS_COOKIE,
  parseTrackingTokensCookie,
  updateOrderStatus,
} from "@/lib/orders";
import { getMyShop } from "@/lib/shops";
import { updateOrderSchema } from "@/lib/validation/order";

/**
 * PATCH /api/orders/[id]
 * - Buyers (authenticated or holding the order's HttpOnly tracking token) can cancel
 *   an order while status is "new" or "confirmed".
 * - Merchants can advance orders belonging to their own shop through preparation,
 *   rider dispatch, and delivery completion.
 */
export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/orders/[id]">,
) {
  const blocked = guardWrite(request);
  if (blocked) return blocked;

  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return fail(400, "invalidOrderId");
  }

  const body = await readJson(request);
  const parsed = updateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "validation");
  }

  const user = await getUser();
  let merchantShop: { id: string; slug: string } | null = null;
  if (user) {
    try {
      const shop = await getMyShop(user.id);
      if (shop) merchantShop = { id: shop.id, slug: shop.slug };
    } catch {
      merchantShop = null;
    }
  }

  const cookieStore = await cookies();
  const trackingTokens = parseTrackingTokensCookie(
    cookieStore.get(ORDER_TOKENS_COOKIE)?.value,
  );

  try {
    const result = await updateOrderStatus({
      orderId: id,
      actorUserId: user?.id ?? null,
      trackingTokens,
      merchantShop,
      nextStatus: parsed.data.status,
      riderInfo: parsed.data.riderInfo,
      paymentStatus: parsed.data.paymentStatus,
      note: parsed.data.note,
    });

    if (!result.ok) {
      return fail(result.status, result.error);
    }
    return ok({ order: result.order });
  } catch (err) {
    console.error("PATCH /api/orders/[id] failed:", err);
    return fail(500, "updateFailed");
  }
}
