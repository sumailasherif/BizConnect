import { getUser } from "@/lib/auth";
import { fail, guardWrite, ok, readJson } from "@/lib/api";
import { isOwnMediaUrl, shopUrl } from "@/lib/shops";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { createShopSchema, normalizeMuMobile } from "@/lib/validation/shop";

const TOWN_POINTS: Record<string, [number, number]> = {
  "port louis": [57.5012, -20.1609],
  "caudan": [57.4981, -20.1612],
  "bagatelle": [57.4955, -20.2245],
  "tribeca": [57.4895, -20.2531],
  "trianon": [57.4865, -20.2612],
  "curepipe": [57.5261, -20.3167],
  "quatre bornes": [57.4791, -20.2638],
  "rose hill": [57.4694, -20.2449],
  "grand baie": [57.5816, -20.0089],
  "phoenix": [57.4978, -20.2838],
  "cascavelle": [57.3985, -20.2786],
  "flic en flac": [57.3631, -20.2742],
  "tamarin": [57.3718, -20.3264],
  "moka": [57.4976, -20.2248],
  "vacoas": [57.4931, -20.298],
  "flacq": [57.7195, -20.1932],
  "mahebourg": [57.7, -20.4081],
  "mahébourg": [57.7, -20.4081],
  "goodlands": [57.6463, -20.0356],
  "floreal": [57.504, -20.309],
  "beau bassin": [57.467, -20.226],
  "rose belle": [57.594, -20.402],
  "camp diable": [57.573, -20.459],
  "pamplemousses": [57.575, -20.104],
};

function pointOf(value: unknown): { lng: number; lat: number } | null {
  if (!value) return null;
  if (typeof value === "object") {
    const geo = value as { coordinates?: unknown; type?: unknown };
    if (geo.type === "Point" && Array.isArray(geo.coordinates) && geo.coordinates.length >= 2) {
      const lng = Number(geo.coordinates[0]);
      const lat = Number(geo.coordinates[1]);
      if (Number.isFinite(lng) && Number.isFinite(lat)) return { lng, lat };
    }
  }
  if (typeof value === "string") {
    const match = value.match(/POINT\s*\(\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*\)/i);
    if (match) {
      const lng = Number(match[1]);
      const lat = Number(match[2]);
      if (Number.isFinite(lng) && Number.isFinite(lat)) return { lng, lat };
    }
  }
  return null;
}

/** Home/map category key from the database category slug. */
function homeCategory(slug: string | null | undefined, type: string | null | undefined): string {
  const s = (slug ?? "").toLowerCase();
  if (/cake|baker|food|cater|snack|restaurant|cafe|coffee/.test(s)) return "food";
  if (/hair|beauty|salon|spa|barber/.test(s)) return "salons";
  if (/flower|gift|home|garden|furniture|decor|soap/.test(s)) return "home";
  if (/craft|jewel|fashion|tailor|cloth/.test(s)) return "fashion";
  if (/phone|tech|laptop|electronic/.test(s)) return "phones";
  if (/repair|service|plumb|clean|auto|garage/.test(s)) return "services";
  if (/kid|baby|toy/.test(s)) return "kids";
  if (/car|vehicle|rental/.test(s)) return "vehicles";
  return type === "service" ? "services" : "home";
}

/**
 * GET /api/shops
 * Public directory used by Home and the Map. Returns real Supabase shops with
 * their visible catalogue items, so both screens show the same live business
 * data instead of the old hard-coded examples.
 */
export async function GET() {
  try {
    const admin = createAdminClient();
    const { data: rows, error } = await admin
      .from("shops")
      .select(
        "id, slug, name, description, category_id, whatsapp_phone, phone, district, town, address, logo_url, cover_url, verification_status, rating_avg, rating_count, business_type, is_open, owner_id, location, category:categories(slug,name_en,name_fr,name_mfe,type)",
      )
      .order("name");

    if (error) return fail(500, "loadFailed");
    const shops = rows ?? [];
    const ids = shops.map((s) => s.id);
    const { data: productRows } = ids.length
      ? await admin
          .from("products")
          .select("id, shop_id, kind, name, description, price_mur, image_url, stock, duration_min")
          .in("shop_id", ids)
          .eq("visible", true)
          .order("sort_order")
      : { data: [] as Record<string, unknown>[] };

    const productsByShop = new Map<string, Record<string, unknown>[]>();
    for (const product of productRows ?? []) {
      const key = String(product.shop_id);
      const list = productsByShop.get(key) ?? [];
      list.push(product);
      productsByShop.set(key, list);
    }

    return ok({
      shops: shops.map((shop) => {
        const category = shop.category as
          | { slug?: string; name_en?: string; type?: string }
          | null;
        const townKey = String(shop.town ?? "").toLowerCase();
        const fallback = TOWN_POINTS[townKey] ?? [57.5012, -20.1609];
        const point = pointOf(shop.location) ?? { lng: fallback[0], lat: fallback[1] };
        const type = category?.type ?? "product";
        return {
          id: shop.id,
          slug: shop.slug,
          name: shop.name,
          description: shop.description,
          categorySlug: category?.slug ?? null,
          categoryName: category?.name_en ?? "Local Business",
          cat: homeCategory(category?.slug, type),
          businessType: shop.business_type ?? "products",
          type,
          district: shop.district,
          town: shop.town,
          address: shop.address,
          phone: shop.phone ?? shop.whatsapp_phone ?? null,
          whatsappPhone: shop.whatsapp_phone,
          logoUrl: shop.logo_url,
          coverUrl: shop.cover_url,
          verified: shop.verification_status === "verified",
          unclaimed: !shop.owner_id,
          rating: Number(shop.rating_avg) > 0 ? Number(shop.rating_avg).toFixed(1) : null,
          reviews: shop.rating_count ?? 0,
          openNow: shop.is_open !== false,
          lng: point.lng,
          lat: point.lat,
          products: (productsByShop.get(shop.id) ?? []).map((p) => ({
            id: p.id,
            name: p.name,
            description: p.description,
            priceMur: Number(p.price_mur),
            imageUrl: p.image_url,
            kind: p.kind,
            stock: p.stock,
            durationMin: p.duration_min,
          })),
        };
      }),
    });
  } catch (err) {
    console.error("GET /api/shops failed:", err);
    return fail(500, "loadFailed");
  }
}

/**
 * Create the signed-in user's shop (from the old onboarding action).
 * Body: { name, slug, categoryId, district, whatsappPhone, description?, logoUrl? }
 * The account becomes a "merchant" automatically (database trigger).
 */
export async function POST(request: Request) {
  const blocked = guardWrite(request);
  if (blocked) return blocked;

  const user = await getUser();
  if (!user) return fail(401, "notSignedIn");

  const body = await readJson(request);
  const fields = ["name", "slug", "categoryId", "district", "whatsappPhone", "description", "logoUrl"];
  const values = Object.fromEntries(fields.map((f) => [f, String(body[f] ?? "")]));

  const parsed = createShopSchema.safeParse(values);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return fail(400, "validation", { errors });
  }

  const shop = parsed.data;
  if (shop.logoUrl && !isOwnMediaUrl(shop.logoUrl, user.id)) {
    return fail(400, "validation", { errors: { logoUrl: "uploadFailed" } });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("shops")
    .insert({
      owner_id: user.id,
      name: shop.name,
      slug: shop.slug,
      category_id: shop.categoryId,
      district: shop.district,
      whatsapp_phone: shop.whatsappPhone,
      description: shop.description ?? null,
      logo_url: shop.logoUrl ?? null,
    })
    .select("id, slug, name")
    .single();

  if (error) {
    // 23505 = unique violation: the link is taken, or they already have a shop.
    if (error.code === "23505") {
      return error.message.includes("owner_id")
        ? fail(409, "alreadyHasShop")
        : fail(400, "validation", { errors: { slug: "slugTaken" } });
    }
    return fail(500, "generic");
  }

  return ok({ shop: { ...data, url: shopUrl(data.slug) } }, { status: 201 });
}

/**
 * PATCH /api/shops
 * Update the signed-in merchant's own shop contact details — currently the
 * WhatsApp number used by the dashboard, storefront and shared invoices.
 * Body: { whatsappPhone }
 */
export async function PATCH(request: Request) {
  const blocked = guardWrite(request);
  if (blocked) return blocked;

  const user = await getUser();
  if (!user) return fail(401, "notSignedIn");

  const body = await readJson(request);
  const phone = normalizeMuMobile(String(body.whatsappPhone ?? ""));
  if (!phone) return fail(400, "validation", { errors: { whatsappPhone: "phoneFormat" } });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("shops")
    .update({ whatsapp_phone: phone })
    .eq("owner_id", user.id)
    .select("id, slug, name, whatsapp_phone")
    .maybeSingle();

  if (error) return fail(500, "generic");
  if (!data) return fail(404, "noShop");

  return ok({ shop: { ...data, url: shopUrl(data.slug) } });
}
