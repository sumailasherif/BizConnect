import "server-only";

import type { Category, Shop } from "@/lib/database.types";
import { DISTRICT_LABELS } from "@/lib/districts";
import {
  listBuyerOrders,
  listMerchantOrders,
  type PublicOrderView,
} from "@/lib/orders";
import { SHOWCASE_SHOPS, type ShowcaseShop } from "@/lib/showcase-shops";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  EXPRESS_DELIVERY_FEE_MUR,
  FREE_DELIVERY_THRESHOLD_MUR,
  STANDARD_DELIVERY_FEE_MUR,
  computeDeliveryFeeMur,
} from "@/lib/validation/order";

export interface AgentClientContext {
  mode?: "customer" | "business";
  shareNumbers?: boolean;
  playbookId?: string;
  lang?: "en" | "fr" | "mfe";
  location?: string;
  business?: {
    name?: string;
    place?: string;
    openNow?: boolean;
  };
  metrics?: {
    revenueMur?: number;
    expensesMur?: number;
    netProfitMur?: number;
    marginPct?: number;
    vatDueMur?: number;
    outputVatMur?: number;
    inputVatMur?: number;
    invoiceCount?: number;
    pendingOrders?: number;
    awaitingPickup?: number;
    goalPct?: number;
  };
  overdueInvoices?: Array<{
    ref: string;
    party: string;
    amount: number;
    date?: string;
  }>;
  ledgerEntries?: Array<{
    ref?: string;
    type?: string;
    party?: string;
    amount?: number;
    status?: string;
    date?: string;
    vatRate?: number;
  }>;
  products?: Array<{
    id?: string | number;
    name: string;
    price: number;
    stock?: number;
    category?: string;
  }>;
  orders?: Array<{
    id?: string;
    orderNo?: string;
    shop?: string;
    buyer?: string;
    total?: number;
    status?: string;
    town?: string;
    payment?: string;
    items?: Array<{ title?: string; qty?: number; price?: number }>;
  }>;
  bookings?: Array<{
    id?: string;
    shop?: string;
    service?: string;
    day?: string;
    time?: string;
    customer?: string;
    status?: string;
  }>;
  resellAds?: Array<{
    title: string;
    price: number;
    orig?: number;
    cat?: string;
    town?: string;
    cond?: string;
  }>;
}

export interface AgentCallerAuth {
  userId: string | null;
  merchantShop: { id: string; slug: string; name: string } | null;
  trackingTokens: string[];
}

export interface AgentExecutionState {
  clientContext: AgentClientContext;
  auth: AgentCallerAuth;
  toolsUsed: string[];
  shopLinks: Array<{ name: string; url: string; meta: string }>;
}

export interface BizConnectRealtimeTool {
  [key: string]: unknown;
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

/**
 * OpenAI-compatible Function Calling Tools ("Real-Time Data & Database Skills")
 * exposed to the DeepSeek model on every turn.
 */
export const BIZCONNECT_REALTIME_TOOLS: BizConnectRealtimeTool[] = [
  {
    type: "function",
    function: {
      name: "query_shops_and_products",
      description:
        "Search live Mauritian shops, shopping malls, products, and services across Supabase (public.shops, public.categories) and the 55 verified BizConnect Mauritius storefronts. Use whenever the user asks about shops, items, food, fashion, electronics, salons, repairs, malls, prices in Rs, or nearby places.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description:
              "Optional search keywords (e.g. 'cake', 'coffee', 'spa', 'CCTV', 'iPhone', 'book', 'sofa', 'airport taxi'). Leave empty to list top shops.",
          },
          location: {
            type: "string",
            description:
              "Optional Mauritian town, district, or shopping mall (e.g. 'Bagatelle', 'Tribeca', 'Caudan', 'La Croisette', 'Grand Baie', 'Curepipe', 'Port Louis', 'Quatre Bornes', 'Phoenix', 'Cascavelle', 'Tamarin', 'Blue Bay').",
          },
          maxPriceMur: {
            type: "number",
            description:
              "Optional maximum item price in Mauritian Rupees (e.g. 500 for items under Rs 500).",
          },
          bookableOnly: {
            type: "boolean",
            description:
              "Set true when searching specifically for appointment/service businesses (salons, spas, repairs, airport transfers, home visits).",
          },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "check_service_bookings",
      description:
        "Check real-time 2-step service booking schedules, modes (In-Shop, Home / Site Visit, Airport / Pickup), prices, and open Morning/Afternoon/Evening time slots across Mauritian service providers and active bookings.",
      parameters: {
        type: "object",
        properties: {
          serviceOrShop: {
            type: "string",
            description:
              "Service keyword or shop name (e.g. 'spa', 'Johaness', 'hair', 'taxi', 'airport', 'CCTV', 'plumber', 'SOS Maison').",
          },
          preferredDay: {
            type: "string",
            description:
              "Optional day filter such as 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', or 'today'.",
          },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "query_live_orders",
      description:
        "Query live customer or merchant orders from Supabase (orders table / private storage bucket) and the active session order queue, including order status, Grabbit delivery tier, payment status (MCB Juice / COD), and totals.",
      parameters: {
        type: "object",
        properties: {
          statusFilter: {
            type: "string",
            description:
              "Optional status filter (e.g. 'pending', 'new', 'preparing', 'out_for_delivery', 'delivered', 'unpaid').",
          },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "query_merchant_ledger_and_stock",
      description:
        "Query the merchant's live business ledger, revenue, scanned supplier expenses, net profit margin, MRA 15% Output vs Input VAT calculation, overdue invoices, active service bookings, and live product inventory / low-stock alerts.",
      parameters: {
        type: "object",
        properties: {
          focus: {
            type: "string",
            enum: ["all", "vat", "profit", "overdue", "stock", "bookings"],
            description: "Specific business area to inspect in detail.",
          },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "check_resale_market_prices",
      description:
        "Check real Mauritian Rupee (MUR) secondhand / retail market value ranges and active BizConnect Escrow peer-to-peer resell listings for any item (furniture, appliances, clothes, sneakers, phones, laptops, consoles, watches, vehicles, etc.).",
      parameters: {
        type: "object",
        properties: {
          itemQuery: {
            type: "string",
            description:
              "Item or category name to look up (e.g. 'iPhone 13 Pro', 'Sofa', 'Air Fryer', 'PS5', 'Nike Jordan', 'Toyota Yaris').",
          },
          condition: {
            type: "string",
            enum: ["Brand New", "Like New", "Gently Used", "Fair"],
          },
        },
        required: ["itemQuery"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_mauritius_tax_and_delivery_rules",
      description:
        "Retrieve authoritative Mauritius Revenue Authority (MRA) VAT rules (15% standard, 0% zero-rated, exempt, Rs 6M threshold, 20th monthly filing), Grabbit island-wide delivery fees, MCB Juice/Blink payments, and BizConnect 3-step Escrow protection rules.",
      parameters: {
        type: "object",
        properties: {
          subtotalMur: {
            type: "number",
            description:
              "Optional order or invoice amount in MUR to compute exact 15% VAT and Grabbit delivery fees.",
          },
        },
      },
    },
  },
];

async function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((resolve) => {
        timer = setTimeout(() => resolve(fallback), ms);
      }),
    ]);
  } catch {
    return fallback;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

let cachedCataloguePromise: Promise<{
  dbShops: Shop[];
  dbCategories: Category[];
}> | null = null;
let cachedCatalogueAt = 0;
const CATALOGUE_CACHE_TTL_MS = 60_000;

async function fetchSupabaseShopsAndCategories(): Promise<{
  dbShops: Shop[];
  dbCategories: Category[];
}> {
  const now = Date.now();
  if (cachedCataloguePromise && now - cachedCatalogueAt < CATALOGUE_CACHE_TTL_MS) {
    return cachedCataloguePromise;
  }

  cachedCatalogueAt = now;
  cachedCataloguePromise = withTimeout(
    (async () => {
      const admin = createAdminClient();
      const [shopsRes, catsRes] = await Promise.all([
        admin
          .from("shops")
          .select(
            "id, owner_id, name, slug, description, category_id, whatsapp_phone, district, address, logo_url, cover_url, verification_status, rating_avg, rating_count, created_at, updated_at",
          )
          .order("created_at", { ascending: false })
          .limit(50),
        admin.from("categories").select("*").order("sort_order").limit(40),
      ]);
      return {
        dbShops: ((shopsRes.data as Shop[] | null) ?? []),
        dbCategories: ((catsRes.data as Category[] | null) ?? []),
      };
    })(),
    2400,
    { dbShops: [], dbCategories: [] },
  );

  return cachedCataloguePromise;
}

interface UnifiedShopRecord {
  slug: string;
  name: string;
  category: string;
  location: string;
  address: string;
  phone: string | null;
  hours: string;
  openNow: boolean;
  rating: string;
  bookable: boolean;
  tagline: string;
  source: "supabase_db" | "verified_mauritius_directory";
  url: string;
  items: Array<{ title: string; priceMur: number }>;
  booking?: ShowcaseShop["booking"];
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9àâçéèêëîïôûùüÿñæœ\s-]/gi, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !["the", "and", "for", "with", "near", "open", "shop", "shops", "mauritius", "dans", "pour", "les", "des", "enn", "bann", "dan"].includes(w));
}

async function buildUnifiedCatalogue(): Promise<{
  shops: UnifiedShopRecord[];
  categories: string[];
  dbShopCount: number;
}> {
  const { dbShops, dbCategories } = await fetchSupabaseShopsAndCategories();
  const catById = new Map(dbCategories.map((c) => [c.id, c.name_en]));
  const map = new Map<string, UnifiedShopRecord>();

  // 1. Live Supabase `public.shops` rows
  for (const s of dbShops) {
    const showcase = SHOWCASE_SHOPS[s.slug.toLowerCase()];
    const distLabel = DISTRICT_LABELS[s.district] ?? s.district;
    map.set(s.slug.toLowerCase(), {
      slug: s.slug,
      name: s.name,
      category:
        (s.category_id && catById.get(s.category_id)) ||
        showcase?.cat ||
        "Local Business",
      location: showcase?.meta || distLabel,
      address: s.address || showcase?.address || distLabel,
      phone: s.whatsapp_phone || showcase?.phone || null,
      hours: showcase?.hours || "Mon–Sat · 09:00–18:00",
      openNow: showcase?.openNow ?? true,
      rating:
        Number(s.rating_avg) > 0
          ? Number(s.rating_avg).toFixed(1)
          : showcase?.rating || "5.0",
      bookable: showcase?.bookable ?? false,
      tagline: s.description || showcase?.tagline || "",
      source: "supabase_db",
      url: `/s/${s.slug}`,
      items: (showcase?.items ?? []).map(([title, priceMur]) => ({
        title,
        priceMur,
      })),
      booking: showcase?.booking,
    });
  }

  // 2. All 55 Verified Mauritian Shops & Malls
  for (const s of Object.values(SHOWCASE_SHOPS)) {
    const key = s.id.toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        slug: s.id,
        name: s.name,
        category: s.cat,
        location: s.meta,
        address: s.address || s.meta,
        phone: s.phone ?? null,
        hours: s.hours || "Mon–Sat · 09:00–17:30",
        openNow: s.openNow ?? true,
        rating: s.rating,
        bookable: Boolean(s.bookable),
        tagline: s.tagline || "",
        source: "verified_mauritius_directory",
        url: `/s/${s.id}`,
        items: s.items.map(([title, priceMur]) => ({ title, priceMur })),
        booking: s.booking,
      });
    }
  }

  const categoryNames = Array.from(
    new Set([
      ...dbCategories.map((c) => `${c.name_en} (${c.type})`),
      ...Array.from(map.values()).map((s) => s.category),
    ]),
  );

  return {
    shops: Array.from(map.values()),
    categories: categoryNames,
    dbShopCount: dbShops.length,
  };
}

const MARKET_BENCHMARKS: Array<{
  pattern: RegExp;
  label: string;
  min: number;
  avg: number;
  max: number;
}> = [
  { pattern: /iphone\s*16\s*pro/i, label: "iPhone 16 Pro", min: 48000, avg: 55000, max: 62000 },
  { pattern: /iphone\s*15\s*pro/i, label: "iPhone 15 Pro", min: 38000, avg: 44000, max: 50000 },
  { pattern: /iphone\s*15/i, label: "iPhone 15", min: 29000, avg: 34500, max: 39500 },
  { pattern: /iphone\s*14\s*pro/i, label: "iPhone 14 Pro", min: 31000, avg: 36500, max: 42000 },
  { pattern: /iphone\s*13\s*pro/i, label: "iPhone 13 Pro", min: 24500, avg: 33000, max: 39000 },
  { pattern: /iphone\s*13/i, label: "iPhone 13", min: 18500, avg: 23500, max: 28000 },
  { pattern: /galaxy\s*s24/i, label: "Samsung Galaxy S24", min: 29000, avg: 35000, max: 42000 },
  { pattern: /galaxy\s*s23/i, label: "Samsung Galaxy S23", min: 22000, avg: 27000, max: 32000 },
  { pattern: /macbook\s*pro/i, label: "MacBook Pro", min: 52000, avg: 68000, max: 88000 },
  { pattern: /macbook\s*air/i, label: "MacBook Air", min: 34000, avg: 44000, max: 56000 },
  { pattern: /ipad/i, label: "Apple iPad", min: 14000, avg: 19500, max: 28000 },
  { pattern: /ps5|playstation\s*5/i, label: "PlayStation 5", min: 21000, avg: 26500, max: 32000 },
  { pattern: /switch/i, label: "Nintendo Switch", min: 10500, avg: 14500, max: 19000 },
  { pattern: /airpods\s*max/i, label: "AirPods Max", min: 16500, avg: 23500, max: 28000 },
  { pattern: /airpods/i, label: "Apple AirPods", min: 5200, avg: 8500, max: 13500 },
  { pattern: /sofa|couch/i, label: "3-Seater Sofa (Mauritius)", min: 12000, avg: 24000, max: 42000 },
  { pattern: /fridge|refrigerator|washing\s*machine/i, label: "Major Home Appliance", min: 11000, avg: 19500, max: 32000 },
  { pattern: /air\s*fryer|microwave|nespresso/i, label: "Kitchen Appliance", min: 2800, avg: 5400, max: 9200 },
  { pattern: /jordan|dunk|nike/i, label: "Authentic Nike / Jordan Sneakers", min: 4500, avg: 6800, max: 9800 },
  { pattern: /stroller|cot|car\s*seat/i, label: "Baby Stroller / Cot / Car Seat", min: 3500, avg: 7200, max: 13500 },
  { pattern: /guitar|keyboard|padel|bike|bicycle/i, label: "Musical / Sports Gear", min: 4500, avg: 9800, max: 18500 },
  { pattern: /scooter|pcx|nmax/i, label: "125–155cc Scooter", min: 55000, avg: 88000, max: 135000 },
  { pattern: /yaris|vitz|swift|aqua/i, label: "Used Hatchback (Mauritius)", min: 460000, avg: 575000, max: 680000 },
];

export async function executeBizConnectTool(
  toolName: string,
  rawArgs: string,
  state: AgentExecutionState,
): Promise<unknown> {
  state.toolsUsed.push(toolName);
  let args: Record<string, unknown> = {};
  try {
    args = rawArgs ? (JSON.parse(rawArgs) as Record<string, unknown>) : {};
  } catch {
    args = {};
  }

  switch (toolName) {
    case "query_shops_and_products": {
      const queryStr = typeof args.query === "string" ? args.query.trim() : "";
      const locStr =
        typeof args.location === "string" && args.location.trim()
          ? args.location.trim()
          : "";
      const maxPrice =
        typeof args.maxPriceMur === "number" && Number.isFinite(args.maxPriceMur)
          ? args.maxPriceMur
          : null;
      const bookableOnly = Boolean(args.bookableOnly);

      const { shops, categories, dbShopCount } = await buildUnifiedCatalogue();
      const qTokens = tokenize(queryStr);
      const locTokens = tokenize(locStr);

      const scored = shops
        .map((shop) => {
          if (bookableOnly && !shop.bookable) return null;

          const hayShop = `${shop.name} ${shop.category} ${shop.location} ${shop.address} ${shop.tagline}`.toLowerCase();
          const hayItems = shop.items.map((i) => i.title.toLowerCase()).join(" ");

          if (locTokens.length > 0) {
            const locMatch = locTokens.some((t) => hayShop.includes(t));
            if (!locMatch) return null;
          }

          let matchingItems = shop.items;
          if (maxPrice !== null) {
            matchingItems = matchingItems.filter(
              (it) => it.priceMur > 0 && it.priceMur <= maxPrice,
            );
            if (matchingItems.length === 0) return null;
          }

          let score = shop.source === "supabase_db" ? 2 : 1;
          if (qTokens.length > 0) {
            let hits = 0;
            for (const tok of qTokens) {
              if (shop.name.toLowerCase().includes(tok)) hits += 5;
              else if (hayItems.includes(tok)) hits += 4;
              else if (hayShop.includes(tok)) hits += 2;
            }
            if (hits === 0) return null;
            score += hits;

            const itemMatches = matchingItems.filter((it) =>
              qTokens.some((t) => it.title.toLowerCase().includes(t)),
            );
            if (itemMatches.length > 0) matchingItems = itemMatches;
          }

          return { shop, matchingItems: matchingItems.slice(0, 5), score };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
        .sort((a, b) => b.score - a.score)
        .slice(0, 8);

      for (const entry of scored.slice(0, 3)) {
        if (!state.shopLinks.some((l) => l.url === entry.shop.url)) {
          state.shopLinks.push({
            name: entry.shop.name,
            url: entry.shop.url,
            meta: entry.shop.location,
          });
        }
      }

      return {
        totalCatalogueShops: shops.length,
        supabaseLiveShopsCount: dbShopCount,
        availableCategories: categories.slice(0, 12),
        matchedCount: scored.length,
        matches: scored.map(({ shop, matchingItems }) => ({
          name: shop.name,
          slug: shop.slug,
          url: shop.url,
          category: shop.category,
          location: shop.location,
          address: shop.address,
          hours: shop.hours,
          openNow: shop.openNow,
          rating: shop.rating,
          whatsapp: shop.phone,
          bookable: shop.bookable,
          source: shop.source,
          sampleItems: matchingItems.map(
            (i) => `${i.title} (${i.priceMur === 0 ? "Free quote" : `Rs ${i.priceMur.toLocaleString("en-US")}`})`,
          ),
        })),
      };
    }

    case "check_service_bookings": {
      const q =
        typeof args.serviceOrShop === "string"
          ? args.serviceOrShop.trim().toLowerCase()
          : "";
      const prefDay =
        typeof args.preferredDay === "string" ? args.preferredDay.trim() : "";
      const { shops } = await buildUnifiedCatalogue();
      const activeBookings = state.clientContext.bookings ?? [];

      const qTokens = tokenize(q);
      const bookableShops = shops
        .filter((s) => s.bookable)
        .filter((s) => {
          if (qTokens.length === 0) return true;
          const hay = `${s.name} ${s.category} ${s.location} ${s.tagline} ${s.items.map((i) => i.title).join(" ")}`.toLowerCase();
          return qTokens.some((t) => hay.includes(t));
        })
        .slice(0, 6);

      for (const s of bookableShops.slice(0, 3)) {
        if (!state.shopLinks.some((l) => l.url === s.url)) {
          state.shopLinks.push({ name: s.name, url: s.url, meta: s.location });
        }
      }

      return {
        activeSessionBookingsCount: activeBookings.length,
        activeSessionBookings: activeBookings.slice(0, 6),
        bookableProviders: bookableShops.map((s) => {
          const takenTimes = activeBookings
            .filter(
              (b) =>
                b.shop &&
                b.shop.toLowerCase().includes(s.name.toLowerCase().slice(0, 6)) &&
                (!prefDay || (b.day && b.day.toLowerCase().includes(prefDay.toLowerCase()))),
            )
            .map((b) => b.time);
          const allSlots = s.booking?.slots ?? ["09:30", "11:00", "13:30", "15:00", "16:30"];
          const openSlots = allSlots.filter((slot) => !takenTimes.includes(slot));
          return {
            name: s.name,
            url: s.url,
            location: s.location,
            whatsapp: s.phone,
            mode: s.booking?.mode ?? "In-Shop",
            durationMin: s.booking?.durationMin ?? 45,
            depositMur: s.booking?.depositMur ?? 0,
            daysOpen: s.booking?.days ?? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
            availableSlots: openSlots,
            servicesAndPrices: s.items.slice(0, 5).map(
              (i) => `${i.title}: ${i.priceMur === 0 ? "Free site survey" : `Rs ${i.priceMur.toLocaleString("en-US")}`}`,
            ),
          };
        }),
      };
    }

    case "query_live_orders": {
      const statusFilter =
        typeof args.statusFilter === "string"
          ? args.statusFilter.trim().toLowerCase()
          : "";

      let dbOrders: PublicOrderView[] = [];
      if (
        state.clientContext.mode === "business" &&
        state.auth.merchantShop
      ) {
        dbOrders = await withTimeout(
          listMerchantOrders({
            shopId: state.auth.merchantShop.id,
            shopSlug: state.auth.merchantShop.slug,
          }),
          2500,
          [],
        );
      } else if (state.auth.userId || state.auth.trackingTokens.length > 0) {
        dbOrders = await withTimeout(
          listBuyerOrders({
            buyerId: state.auth.userId,
            trackingTokens: state.auth.trackingTokens,
          }),
          2500,
          [],
        );
      }

      const clientOrders = state.clientContext.orders ?? [];
      const combined = [
        ...dbOrders.map((o) => ({
          orderNo: o.order_no,
          shop: o.shop_name,
          buyer: o.buyer_name,
          status: o.status,
          paymentMethod: o.payment_method,
          paymentStatus: o.payment_status,
          fulfillment: `${o.fulfillment_method} (${o.delivery_tier})`,
          town: `${o.town}, ${DISTRICT_LABELS[o.district] ?? o.district}`,
          totalMur: o.total_mur,
          rider: o.rider_info,
          source: "supabase",
          items: (o.items ?? []).map((i) => `${i.qty}x ${i.title_snapshot}`),
        })),
        ...clientOrders.map((o) => ({
          orderNo: o.orderNo || o.id || "Local-Order",
          shop: o.shop || "BizConnect Shop",
          buyer: o.buyer || "Customer",
          status: o.status || "new",
          paymentMethod: o.payment || "MCB Juice",
          paymentStatus: "recorded",
          fulfillment: "delivery",
          town: o.town || "Mauritius",
          totalMur: Number(o.total) || 0,
          rider: null,
          source: "live_session",
          items: (o.items ?? []).map((i) => `${i.qty || 1}x ${i.title || "Item"}`),
        })),
      ].filter((o) =>
        !statusFilter
          ? true
          : o.status.toLowerCase().includes(statusFilter) ||
            o.paymentStatus.toLowerCase().includes(statusFilter),
      );

      return {
        authenticatedUser: Boolean(state.auth.userId),
        merchantShop: state.auth.merchantShop?.name ?? null,
        totalOrdersFound: combined.length,
        orders: combined.slice(0, 12),
      };
    }

    case "query_merchant_ledger_and_stock": {
      const ctx = state.clientContext;
      const m = ctx.metrics ?? {};
      const overdue = ctx.overdueInvoices ?? [];
      const products = ctx.products ?? [];
      const ledger = ctx.ledgerEntries ?? [];
      const bookings = ctx.bookings ?? [];

      const lowStock = products.filter(
        (p) => typeof p.stock === "number" && p.stock > 0 && p.stock <= 5,
      );
      const outOfStock = products.filter(
        (p) => typeof p.stock === "number" && p.stock <= 0,
      );
      const overdueTotalMur = overdue.reduce(
        (sum, inv) => sum + (Number(inv.amount) || 0),
        0,
      );

      return {
        business: ctx.business ?? { name: "Your Mauritian SME", place: "Mauritius" },
        liveMetrics: {
          revenueMur: m.revenueMur ?? 0,
          expensesMur: m.expensesMur ?? 0,
          netProfitMur: m.netProfitMur ?? 0,
          marginPct: m.marginPct ?? 0,
          estimatedNetMraVatDueMur: m.vatDueMur ?? 0,
          outputVat15PctMur: m.outputVatMur ?? null,
          inputVatCreditMur: m.inputVatMur ?? null,
          invoiceCount: m.invoiceCount ?? ledger.filter((e) => e.type === "sale").length,
          pendingOrders: m.pendingOrders ?? 0,
          awaitingGrabbitPickup: m.awaitingPickup ?? 0,
          monthlyGoalProgressPct: m.goalPct ?? 0,
        },
        overdueReceivables: {
          count: overdue.length,
          totalMur: overdueTotalMur,
          invoices: overdue.slice(0, 10),
        },
        inventorySummary: {
          totalSkus: products.length,
          lowStockAlertCount: lowStock.length,
          outOfStockCount: outOfStock.length,
          lowStockItems: lowStock.slice(0, 8),
          outOfStockItems: outOfStock.slice(0, 8),
          catalogueSample: products.slice(0, 10),
        },
        recentLedgerEntries: ledger.slice(0, 10),
        upcomingBookingsCount: bookings.length,
        upcomingBookings: bookings.slice(0, 6),
        mraVatReminder:
          "MRA standard VAT is 15%. Net VAT payable = Output VAT on taxable sales minus Input VAT from valid VAT supplier invoices. Monthly MRA return & payment due by the 20th of the following month (compulsory registration above Rs 6,000,000 annual turnover).",
      };
    }

    case "check_resale_market_prices": {
      const itemQuery =
        typeof args.itemQuery === "string" ? args.itemQuery.trim() : "";
      const condition =
        typeof args.condition === "string" ? args.condition : "Like New";
      const factor =
        condition === "Brand New"
          ? 1.08
          : condition === "Like New"
            ? 1
            : condition === "Gently Used"
              ? 0.9
              : 0.78;

      const hit = MARKET_BENCHMARKS.find((b) => b.pattern.test(itemQuery));
      const round100 = (n: number) => Math.max(200, Math.round((n * factor) / 100) * 100);

      const resellAds = (state.clientContext.resellAds ?? []).filter((ad) => {
        if (!itemQuery) return true;
        const toks = tokenize(itemQuery);
        const hay = `${ad.title} ${ad.cat || ""} ${ad.town || ""}`.toLowerCase();
        return toks.length === 0 || toks.some((t) => hay.includes(t));
      });

      return {
        itemQueried: itemQuery,
        conditionAssumed: condition,
        mauritiusMarketBenchmarkMur: hit
          ? {
              matchedReference: hit.label,
              minMur: round100(hit.min),
              avgMur: round100(hit.avg),
              maxMur: round100(hit.max),
            }
          : {
              matchedReference: "General Mauritius resale estimate",
              note: "Exact MUR range depends on brand/age; check /resell.html AI Market Lookup for live model comparison.",
            },
        matchingEscrowListingsOnBizConnect: resellAds.slice(0, 6),
        escrowNote:
          "All peer-to-peer deals on /resell.html hold buyer funds in BizConnect Escrow until in-person or Grabbit handover is confirmed.",
      };
    }

    case "get_mauritius_tax_and_delivery_rules": {
      const sub =
        typeof args.subtotalMur === "number" && args.subtotalMur > 0
          ? args.subtotalMur
          : 1000;
      const vatInclNet = Math.round((sub / 1.15) * 100) / 100;
      const vatInclTax = Math.round((sub - vatInclNet) * 100) / 100;
      const vatExclTax = Math.round(sub * 0.15 * 100) / 100;

      return {
        mraVatRules: {
          standardRatePct: 15,
          compulsoryRegistrationAnnualTurnoverMur: 6_000_000,
          monthlyFilingDeadline: "20th of the following month via mra.mu",
          zeroRated0PctExamples: [
            "Basic food staples (rice, flour, bread, edible oils, milk, infant formula)",
            "Books & printed educational materials",
            "Exported goods & services",
            "Pharmaceutical products",
          ],
          exemptExamples: [
            "Medical, hospital & dental services",
            "Educational & training institutions",
            "Public passenger transport",
            "Financial services",
          ],
          sampleCalculationForAmountMur: {
            amountMur: sub,
            ifVatInclusive15Pct: { netMur: vatInclNet, vatMur: vatInclTax, grossMur: sub },
            ifVatExclusive15Pct: { netMur: sub, vatMur: vatExclTax, grossMur: sub + vatExclTax },
          },
        },
        grabbitDeliveryPricingMur: {
          freeDeliveryThresholdMur: FREE_DELIVERY_THRESHOLD_MUR,
          expressSameDayFeeMur: EXPRESS_DELIVERY_FEE_MUR,
          standardIslandWideFeeMur: STANDARD_DELIVERY_FEE_MUR,
          storePickupFeeMur: 0,
          feeForSampleSubtotalExpressMur: computeDeliveryFeeMur(sub, "delivery", "express"),
          feeForSampleSubtotalStandardMur: computeDeliveryFeeMur(sub, "delivery", "standard"),
        },
        paymentsAndEscrow: {
          supportedPayments: ["MCB Juice", "Emtel / My.T Blink", "Cash on Delivery (COD)", "Card POS on Delivery"],
          bizconnectEscrowSteps: [
            "1. Buyer pays into BizConnect Escrow (funds locked safely)",
            "2. Handover via meetup at a Mauritian mall/town or Grabbit Express",
            "3. Buyer inspects item & confirms handover -> instant MCB Juice payout to seller",
          ],
        },
      };
    }

    default:
      return { error: `Unknown tool: ${toolName}` };
  }
}
