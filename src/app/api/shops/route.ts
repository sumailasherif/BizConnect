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

const DISTRICT_POINTS: Record<string, [number, number]> = {
  port_louis: [57.5012, -20.1609],
  plaines_wilhems: [57.4955, -20.2642],
  moka: [57.4976, -20.2248],
  pamplemousses: [57.575, -20.104],
  riviere_du_rempart: [57.6463, -20.0356],
  black_river: [57.3718, -20.3264],
  flacq: [57.7195, -20.1932],
  grand_port: [57.7, -20.4081],
  savanne: [57.515, -20.483],
};

function decodeEwkbPoint(hex: string): { lng: number; lat: number } | null {
  const clean = hex.trim();
  if (!/^[0-9a-fA-F]{42,50}$/.test(clean) || clean.length % 2 !== 0) return null;
  const buf = Buffer.from(clean, "hex");
  const le = buf[0] === 1;
  const rawType = le ? buf.readUInt32LE(1) : buf.readUInt32BE(1);
  const geomType = rawType & 0x0fffffff;
  const hasSrid = (rawType & 0x20000000) !== 0;
  if (geomType !== 1) return null;
  const offset = hasSrid ? 9 : 5;
  if (buf.length < offset + 16) return null;
  const lng = le ? buf.readDoubleLE(offset) : buf.readDoubleBE(offset);
  const lat = le ? buf.readDoubleLE(offset + 8) : buf.readDoubleBE(offset + 8);
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return null;
  return { lng, lat };
}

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
    const ewkb = decodeEwkbPoint(value);
    if (ewkb) return ewkb;
    const match = value.match(/POINT\s*\(\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*\)/i);
    if (match) {
      const lng = Number(match[1]);
      const lat = Number(match[2]);
      if (Number.isFinite(lng) && Number.isFinite(lat)) return { lng, lat };
    }
  }
  return null;
}

function spreadFallbackPoint(base: [number, number], key: string): { lng: number; lat: number } {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = ((hash << 5) - hash + key.charCodeAt(i)) | 0;
  }
  const angle = ((hash >>> 0) % 360) * (Math.PI / 180);
  const radius = 0.0018 + (((hash >>> 8) % 100) / 100) * 0.0045;
  return {
    lng: Number((base[0] + Math.cos(angle) * radius).toFixed(6)),
    lat: Number((base[1] + Math.sin(angle) * radius).toFixed(6)),
  };
}

const DISTRICT_LABELS: Record<string, string> = {
  port_louis: "Port Louis",
  plaines_wilhems: "Plaines Wilhems",
  moka: "Moka",
  pamplemousses: "Pamplemousses",
  riviere_du_rempart: "Rivière du Rempart",
  black_river: "Black River",
  flacq: "Flacq",
  grand_port: "Grand Port",
  savanne: "Savanne",
};

function formatDistrictName(raw: string | null | undefined): string {
  if (!raw) return "";
  const key = raw.trim().toLowerCase().replace(/\s+/g, "_");
  if (DISTRICT_LABELS[key]) return DISTRICT_LABELS[key];
  return raw
    .trim()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

const UNIFIED_CATEGORY_NAMES: Record<string, string> = {
  food: "Food & Cakes",
  fashion: "Fashion & Boutiques",
  salons: "Beauty & Wellness",
  artisan: "Artisan & Gifts",
  phones: "Phones & Tech",
  home: "Home & Living",
  services: "Repairs & Home",
  auto: "Auto & Transport",
};

/** Product-only boutiques that should appear under Fashion & Boutiques (not Book Services). */
const PRODUCT_ONLY_SLUGS = new Set(["a-modo-mio"]);

/** Accurate cover photo overrides for unclaimed seeded listings whose original DB covers were mismatched. */
const UNCLAIMED_COVER_OVERRIDES: Record<string, string> = {
  "chuckys-craze-cakes": "/photos/shop-chelseas.jpg",
  "abdalla-bakes": "/photos/prod-cake.jpg",
  "auckyaya-cakes": "/photos/shop-chelseas.jpg",
  "belath-bakes": "/photos/prod-croissant.jpg",
  "tizil-grill": "/photos/shop-catering-feast.jpg",
  "enchanting-caterers": "/photos/shop-catering-buffet.jpg",
  "edwige-boutique": "/photos/shop-floral-events.jpg",
  "enchanted-gifting": "/photos/shop-floral-events.jpg",
  "les-floralies": "/photos/shop-floral-events.jpg",
  "authentic-bloom": "/photos/shop-floral-events.jpg",
  "alpha3-floral": "/photos/shop-floral-events.jpg",
  "star-candle-soap": "/photos/shop-skincare-flatlay.jpg",
  "leon-savonnier": "/photos/shop-skincare-flatlay.jpg",
  "le-rustique": "/photos/cat-artisan-gifts.jpg",
  "createrre": "/photos/cat-crafts.jpg",
  "barosa-art": "/photos/cat-artisan-gifts.jpg",
  "mauri-siam": "/photos/cat-artisan-gifts.jpg",
  "a-modo-mio": "/photos/cat-fashion-boutique.jpg",
  "autocare-centre": "/photos/cat-auto-transport.avif",
  "aristide-panel": "/photos/shop-auto-repair.jpg",
  "all-hands-services": "/photos/cat-repairs-home.jpg",
  "cozy-sofas": "/photos/shop-home-1.jpg",
  "abdus-hairstyle": "/photos/cat-beauty-wellness.avif",
  "sims-hair-beauty": "/photos/cat-beauty-wellness.avif",
};

/** Smart cover photo resolver for unclaimed/directory listings across all 2,600+ Mauritian businesses.
 *  Never overrides a real merchant's custom uploaded cover photo. */
function pickByHash(seed: string, list: string[]): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return list[h % list.length];
}

function resolveShopCoverUrl(
  shop: {
    slug?: string | null;
    name?: string | null;
    description?: string | null;
    cover_url?: string | null;
    owner_id?: string | null;
  },
  cat: string,
  categorySlug?: string | null,
): string | null {
  // Always keep a real shop owner's uploaded cover photo
  if (shop.owner_id && shop.cover_url) return shop.cover_url;

  const slug = String(shop.slug ?? "").toLowerCase();
  if (UNCLAIMED_COVER_OVERRIDES[slug]) return UNCLAIMED_COVER_OVERRIDES[slug];

  const text = `${shop.name ?? ""} ${slug} ${categorySlug ?? ""} ${shop.description ?? ""}`.toLowerCase();

  // 1. Gyms & Fitness
  if (/\bgym\b|fitness|crossfit|workout|pilates|yoga|bodybuild|martial|boxing|athletic|sport\s*club/.test(text)) {
    return "/photos/shop-gym.jpg";
  }
  // 2. Massage & Wellness Spas
  if (/massage|spa\b|wellness|hammam|reflexolog|aromatherap|ayurved|thai\s*spa|relax/.test(text)) {
    return "/photos/shop-massage-spa.jpg";
  }
  // 3. Beauty, Hair, Barbers & Nails
  if (/hair|coiff|barber|salon|nail|beauty|beaut[eé]|esth[eé]t|brow|lash|makeup|manicur|pedicur/.test(text)) {
    return pickByHash(slug, ["/photos/cat-beauty-wellness.avif", "/photos/cat-beauty.jpg", "/photos/shop-salons-1.jpg", "/photos/shop-salons-2.jpg"]);
  }
  // 4. Pizza & Italian
  if (/pizza|pizzeria|pasta|trattoria|italian/.test(text)) {
    return "/photos/shop-pizza.jpg";
  }
  // 5. Cakes, Bakeries & Patisserie
  if (/cake|patisser|p[aâ]tisser|cupcake|bakery|boulanger|pastry|dessert|donut|waffle|macaron|sweet|gateau|g[aâ]teau|croissant/.test(text)) {
    return pickByHash(slug, ["/photos/shop-chelseas.jpg", "/photos/prod-cake.jpg", "/photos/shop-le-fournil.jpg", "/photos/prod-croissant.jpg"]);
  }
  // 6. Coffee, Cafés & Drinks
  if (/coffee|caf[eé]|espresso|latte|tea\b|boba|bubble|juice|smoothie|roast/.test(text)) {
    return pickByHash(slug, ["/photos/shop-dodo-cafe.jpg", "/photos/prod-coffee.jpg"]);
  }
  // 7. Burgers, Grill, BBQ, Tacos, Fast Food & Snacks
  if (/burger|grill|bbq|barbecue|chicken|kebab|taco|fast\s*food|snack|wings|steak|rotisser|fries|shawarma/.test(text)) {
    return "/photos/shop-grill-burgers.jpg";
  }
  // 8. Catering & Events Food
  if (/cater|traiteur|banquet|buffet/.test(text)) {
    return pickByHash(slug, ["/photos/shop-catering-buffet.jpg", "/photos/shop-catering-feast.jpg"]);
  }
  // 9. Mauritian / Asian / Restaurant Cuisine (Boulette, Noodles, Briani, Curry, Dholl Puri, Restaurant)
  if (/restaurant|boulette|noodle|mine\b|briani|biryani|curry|dholl|roti|farata|samosa|samoussa|seafood|sushi|chinese|indian|kitchen|bistro|food|eat|dining|halal|table/.test(text)) {
    return pickByHash(slug, ["/photos/shop-catering-feast.jpg", "/photos/shop-grill-burgers.jpg", "/photos/shop-catering-buffet.jpg"]);
  }
  // 10. Florists & Floral Events
  if (/flor|flower|bloom|bouquet|fleur/.test(text)) {
    return "/photos/shop-floral-events.jpg";
  }
  // 11. Soap, Candles & Skincare
  if (/soap|savon|candle|bougie|skincare|cosmetic/.test(text)) {
    return "/photos/shop-skincare-flatlay.jpg";
  }
  // 12. Jewellery & Watches
  if (/jewel|bijou|gold|silver|diamond|watch|horlog/.test(text)) {
    return "/photos/cat-artisan-gifts.jpg";
  }
  // 13. Auto Repair, Garage, Tyres, Panel Beating & Car Wash
  if (/auto|garage|mechanic|tyre|tire|panel|paint|car\s*wash|detailing|motor|brake|exhaust|windscreen/.test(text)) {
    return pickByHash(slug, ["/photos/cat-auto-transport.avif", "/photos/shop-auto-repair.jpg"]);
  }
  // 14. Taxis, Transfers & Car Rentals
  if (/taxi|transfer|shuttle|tour\b|excursion/.test(text)) {
    return "/photos/shop-taxi-mu.jpg";
  }
  if (/car\s*rent|rental|hire/.test(text)) {
    return "/photos/shop-car-rental-mu.jpg";
  }
  // 15. Plumbing, Electrical, AC & Home Repairs
  if (/plumb|electr|aircon|\bac\b|handyman|repair|fix|locksmith|clean|pest|cctv|alarm|security|roof|paint/.test(text)) {
    return pickByHash(slug, ["/photos/cat-repairs.jpg", "/photos/cat-repairs-home.jpg"]);
  }
  // 16. Phones, Computers & Electronics
  if (/phone|mobile|iphone|samsung|laptop|computer|pc\b|tech|electronic|digital|gadget|camera|audio|it\b/.test(text)) {
    return pickByHash(slug, ["/photos/cat-phones-tech.jpg", "/photos/shop-tech-hub.jpg", "/photos/shop-phones-2.jpg"]);
  }
  // 17. Fashion, Boutiques & Tailoring
  if (/fashion|boutique|cloth|tailor|dress|wear|shirt|shoe|bag|textile|apparel|lingerie|garment/.test(text)) {
    return pickByHash(slug, ["/photos/cat-fashion-boutique.jpg", "/photos/cat-fashion.jpg", "/photos/shop-fashion-1.jpg"]);
  }
  // 18. Furniture, Home & Living
  if (/sofa|furniture|meuble|decor|home|living|curtain|bedding|mattress|kitchenware|garden|hardware|quincailler|bricolage|shade|blind/.test(text)) {
    return pickByHash(slug, ["/photos/shop-home-1.jpg", "/photos/cat-home-living.jpg"]);
  }
  // 19. Artisan, Crafts & Gifts
  if (/craft|artisan|handmade|gift|souvenir|art\b|ceramic|pottery|wood/.test(text)) {
    return pickByHash(slug, ["/photos/cat-artisan-gifts.jpg", "/photos/cat-crafts.jpg"]);
  }

  // Category-level fallback so no shop gets a poor or unrelated cover
  const byCat: Record<string, string> = {
    food: "/photos/shop-catering-feast.jpg",
    fashion: "/photos/cat-fashion-boutique.jpg",
    salons: "/photos/cat-beauty-wellness.avif",
    artisan: "/photos/cat-artisan-gifts.jpg",
    phones: "/photos/cat-phones-tech.jpg",
    home: "/photos/cat-home-living.jpg",
    services: "/photos/cat-repairs.jpg",
    auto: "/photos/cat-auto-transport.avif",
  };
  return byCat[cat] || shop.cover_url || "/photos/cat-artisan-gifts.jpg";
}

/** Home/map unified 8-category key from the database category slug and shop metadata. */
function homeCategory(
  slug: string | null | undefined,
  type: string | null | undefined,
  shopSlug?: string | null,
  shopName?: string | null,
): string {
  const s = (slug ?? "").toLowerCase();
  const ident = `${shopSlug ?? ""} ${shopName ?? ""}`.toLowerCase();
  if (/auto|garage|panel|paint|taxi|rental|car|vehicle|transport|tyre|tire|mechanic/.test(ident)) return "auto";
  if (/\bgym\b|fitness|crossfit|pilates|yoga|massage|spa\b|wellness|hair|coiff|barber|salon|nail|beauty|beaut[eé]|esth[eé]t/.test(ident)) return "salons";
  if (/pizza|cake|patisser|p[aâ]tisser|bakery|boulanger|burger|grill|bbq|cater|traiteur|restaurant|boulette|noodle|briani|biryani|curry|dholl|roti|snack|coffee|caf[eé]|food|bistro|kitchen|sushi/.test(ident)) return "food";
  if (/cake|baker|food|cater|snack|restaurant|cafe|coffee/.test(s)) return "food";
  if (/hair|beauty|salon|spa|barber|wellness|gym|fitness|massage/.test(s)) {
    if (/soap|candle/.test(ident)) return "artisan";
    return "salons";
  }
  if (/flower|gift|craft|jewel|artisan|soap|candle/.test(s)) return "artisan";
  if (/fashion|tailor|cloth|boutique/.test(s)) return "fashion";
  if (/phone|tech|laptop|electronic/.test(s)) return "phones";
  if (/home|garden|furniture|decor|living/.test(s)) return "home";
  if (/car|vehicle|rental|auto|garage|taxi|transport/.test(s)) return "auto";
  if (/repair|service|plumb|clean/.test(s)) return "services";
  if (/kid|baby|toy/.test(s)) return "artisan";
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
    type ShopRow = {
      id: string;
      slug: string;
      name: string;
      description: string | null;
      category_id: string | null;
      whatsapp_phone: string | null;
      phone: string | null;
      district: string;
      town: string | null;
      address: string | null;
      logo_url: string | null;
      cover_url: string | null;
      verification_status: string;
      rating_avg: number;
      rating_count: number;
      business_type: string;
      is_open: boolean;
      owner_id: string | null;
      location: unknown;
      category: unknown;
    };
    const shops: ShopRow[] = [];
    for (let from = 0; ; from += 1000) {
      const { data: page, error } = await admin
        .from("shops")
        .select(
          "id, slug, name, description, category_id, whatsapp_phone, phone, district, town, address, logo_url, cover_url, verification_status, rating_avg, rating_count, business_type, is_open, owner_id, location, category:categories(slug,name_en,name_fr,name_mfe,type)",
        )
        .order("name")
        .range(from, from + 999);
      if (error) return fail(500, "loadFailed");
      if (!page || page.length === 0) break;
      shops.push(...(page as ShopRow[]));
      if (page.length < 1000) break;
    }

    const { data: productRows } = await admin
      .from("products")
      .select("id, shop_id, kind, name, description, price_mur, image_url, stock, duration_min")
      .eq("visible", true)
      .order("sort_order");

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
        const townKey = String(shop.town ?? "").toLowerCase().trim();
        const distKey = String(shop.district ?? "").toLowerCase().trim().replace(/\s+/g, "_");
        const fallbackBase = TOWN_POINTS[townKey] ?? DISTRICT_POINTS[distKey] ?? [57.5012, -20.1609];
        const point = pointOf(shop.location) ?? spreadFallbackPoint(fallbackBase, shop.slug || shop.id);
        const cat = homeCategory(category?.slug, category?.type ?? "product", shop.slug, shop.name);
        const isProductOnly = PRODUCT_ONLY_SLUGS.has(String(shop.slug ?? "").toLowerCase());
        const type = isProductOnly ? "product" : (category?.type ?? "product");
        const businessType = isProductOnly ? "products" : (shop.business_type ?? "products");
        const coverUrl = resolveShopCoverUrl(shop, cat, category?.slug);
        const shopProducts = productsByShop.get(shop.id) ?? [];
        const isVerified = shop.verification_status === "verified";
        const isFeatured = Boolean(
          isVerified &&
          (Number(shop.rating_avg) >= 4.8 ||
            ["mksmartlife", "noutaxi", "chelseas", "artisan-coffee", "johaness-spa", "bookcourt"].includes(
              String(shop.slug ?? "").toLowerCase(),
            )),
        );
        const hasRecentPost = Boolean(isFeatured || isVerified || shopProducts.length > 0);
        const topProduct = shopProducts[0] as
          | { name?: string; price_mur?: number; description?: string; image_url?: string }
          | undefined;
        const latestPost = hasRecentPost
          ? {
              tag: isFeatured ? "Featured Promo" : (topProduct ? "New in Store" : "Active Update"),
              timeAgo: isFeatured ? "1h ago" : "3h ago",
              text: topProduct?.name
                ? `${topProduct.name}${Number(topProduct.price_mur) > 0 ? ` — Rs ${Number(topProduct.price_mur).toLocaleString("en-US")}` : ""} available now at ${shop.name}.`
                : (shop.description && shop.description.trim().length > 12
                    ? shop.description.trim().slice(0, 130)
                    : `Open for orders & WhatsApp inquiries today at ${shop.name}.`),
              imageUrl: coverUrl,
            }
          : null;
        return {
          id: shop.id,
          slug: shop.slug,
          name: shop.name,
          description: shop.description,
          categorySlug: category?.slug ?? null,
          categoryName: UNIFIED_CATEGORY_NAMES[cat] ?? category?.name_en ?? "Local Business",
          cat,
          businessType,
          type,
          district: formatDistrictName(shop.district),
          districtCode: shop.district,
          town: shop.town,
          address: shop.address,
          phone: shop.phone ?? shop.whatsapp_phone ?? null,
          whatsappPhone: shop.whatsapp_phone,
          logoUrl: shop.logo_url,
          coverUrl,
          verified: isVerified,
          unclaimed: !shop.owner_id,
          isFeatured,
          hasRecentPost,
          latestPost,
          rating: Number(shop.rating_avg) > 0 ? Number(shop.rating_avg).toFixed(1) : null,
          reviews: shop.rating_count ?? 0,
          openNow: shop.is_open !== false,
          isOpen: shop.is_open !== false,
          lng: point.lng,
          lat: point.lat,
          products: shopProducts.map((p) => {
            const rawImg = String(p.image_url ?? "");
            const cleanImg = /prod-(bag|earrings|samosa|plant|soap)\.jpg/i.test(rawImg)
              ? resolveShopCoverUrl(shop, cat, category?.slug)
              : p.image_url;
            return {
              id: p.id,
              name: p.name,
              description: p.description,
              priceMur: Number(p.price_mur),
              imageUrl: cleanImg,
              kind: p.kind,
              stock: p.stock,
              durationMin: p.duration_min,
            };
          }),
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
