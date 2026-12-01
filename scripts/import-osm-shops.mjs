/**
 * Import cleaned Mauritian SMEs from `supabase/mauritius-osm-shops.geojson`
 * into the Supabase `shops` table as unclaimed `Public Directory` records
 * (`verification_status: "pending"`, `owner_id: null`).
 *
 * Also extracts `shop=mall` entries into `public/osm-hubs.json` so malls
 * power location/hub filters without cluttering SME categories.
 *
 * Usage:
 *   node scripts/import-osm-shops.mjs --dry-run
 *   node --env-file=.env scripts/import-osm-shops.mjs
 *   node --env-file=.env scripts/import-osm-shops.mjs --remove
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const GEOJSON_PATH = new URL("../supabase/mauritius-osm-shops.geojson", import.meta.url);
const HUBS_OUT_PATH = new URL("../public/osm-hubs.json", import.meta.url);

// Mainland Mauritius bounding box (excludes Rodrigues ~63.49, -19.70)
const MU_BOUNDS = { minLng: 57.30, maxLng: 57.85, minLat: -20.55, maxLat: -19.95 };

const RESERVED_SLUGS = new Set([
  "admin", "api", "app", "auth", "bazar", "dashboard", "help", "login",
  "logout", "new", "onboarding", "privacy", "settings", "shop", "shops",
  "signup", "support", "terms", "www",
]);

const EXCLUDED_NAMES_RE = new RegExp(
  [
    "^closed$", "^n/?a$", "^test$", "^unknown$", "^shop$", "^store$",
    "mauritius commercial bank", "\\bmcb\\b", "\\bsbm\\b", "state bank of mauritius",
    "cim finance", "financial services commission", "\\babsa\\b", "\\bhsbc\\b",
    "bank one", "afrasia", "mau[\\s-]?bank", "bcp bank", "bni",
    "accenture", "ceb\\b", "central electricity", "central water authority", "\\bcwa\\b",
    "mauritius telecom", "emtel", "myt\\b",
    "mcdonald", "\\bkfc\\b", "burger king", "pizza hut", "domino'?s",
    "subway", "nando'?s", "ocean basket", "\\bspur\\b",
    "decathlon", "winner'?s", "super\\s*u\\b", "intermart", "dream\\s*price",
    "jumbo\\b", "carrefour", "courts mammouth", "\\b361\\b", "\\bgalaxy\\b",
    "london way", "lolo hypermarket", "simla way",
  ].join("|"),
  "i",
);

const EXCLUDED_OFFICES = new Set([
  "financial", "security", "water_utility", "government", "telecommunication",
  "insurance", "diplomatic", "ngo", "political_party", "association",
]);

const EXCLUDED_AMENITIES = new Set([
  "bank", "atm", "bureau_de_change", "police", "post_office", "townhall",
  "courthouse", "embassy", "fuel", "parking", "place_of_worship", "school",
  "college", "university", "hospital", "clinic", "pharmacy",
]);

// Town -> District mapping + centroids for fallback
const TOWN_CENTERS = [
  { town: "Port Louis", district: "port_louis", lng: 57.5012, lat: -20.1609 },
  { town: "Caudan", district: "port_louis", lng: 57.4981, lat: -20.1612 },
  { town: "Riche Terre", district: "pamplemousses", lng: 57.5167, lat: -20.1231 },
  { town: "Terre Rouge", district: "pamplemousses", lng: 57.5240, lat: -20.1260 },
  { town: "Pamplemousses", district: "pamplemousses", lng: 57.5750, lat: -20.1040 },
  { town: "Triolet", district: "pamplemousses", lng: 57.5480, lat: -20.0560 },
  { town: "Pointe aux Canonniers", district: "pamplemousses", lng: 57.5540, lat: -20.0040 },
  { town: "Grand Baie", district: "riviere_du_rempart", lng: 57.5816, lat: -20.0089 },
  { town: "Pereybère", district: "riviere_du_rempart", lng: 57.5940, lat: -19.9940 },
  { town: "Goodlands", district: "riviere_du_rempart", lng: 57.6463, lat: -20.0356 },
  { town: "Rivière du Rempart", district: "riviere_du_rempart", lng: 57.6847, lat: -20.1031 },
  { town: "Centre de Flacq", district: "flacq", lng: 57.7195, lat: -20.1932 },
  { town: "Bel Air", district: "flacq", lng: 57.7520, lat: -20.2580 },
  { town: "Beau Bassin", district: "plaines_wilhems", lng: 57.4670, lat: -20.2260 },
  { town: "Rose Hill", district: "plaines_wilhems", lng: 57.4694, lat: -20.2449 },
  { town: "Quatre Bornes", district: "plaines_wilhems", lng: 57.4791, lat: -20.2638 },
  { town: "Phoenix", district: "plaines_wilhems", lng: 57.4978, lat: -20.2838 },
  { town: "Vacoas", district: "plaines_wilhems", lng: 57.4931, lat: -20.2980 },
  { town: "Floréal", district: "plaines_wilhems", lng: 57.5040, lat: -20.3090 },
  { town: "Curepipe", district: "plaines_wilhems", lng: 57.5261, lat: -20.3167 },
  { town: "Moka", district: "moka", lng: 57.4976, lat: -20.2248 },
  { town: "Bagatelle", district: "moka", lng: 57.4955, lat: -20.2245 },
  { town: "Saint Pierre", district: "moka", lng: 57.5236, lat: -20.2175 },
  { town: "Ebène", district: "moka", lng: 57.4922, lat: -20.2445 },
  { town: "Trianon", district: "plaines_wilhems", lng: 57.4865, lat: -20.2612 },
  { town: "Bambous", district: "black_river", lng: 57.4060, lat: -20.2560 },
  { town: "Flic en Flac", district: "black_river", lng: 57.3631, lat: -20.2742 },
  { town: "Tamarin", district: "black_river", lng: 57.3718, lat: -20.3264 },
  { town: "Black River", district: "black_river", lng: 57.3670, lat: -20.3600 },
  { town: "Mahébourg", district: "grand_port", lng: 57.7000, lat: -20.4081 },
  { town: "Rose Belle", district: "grand_port", lng: 57.5940, lat: -20.4020 },
  { town: "Plaisance", district: "grand_port", lng: 57.6740, lat: -20.4310 },
  { town: "Chemin Grenier", district: "savanne", lng: 57.4650, lat: -20.4870 },
  { town: "Souillac", district: "savanne", lng: 57.5160, lat: -20.5170 },
  { town: "Rivière des Anguilles", district: "savanne", lng: 57.5580, lat: -20.4850 },
];

// Map OSM tag values -> { catSlug, bizType, cover }
const TAG_RULES = [
  // Food & Cakes
  {
    keys: ["bakery", "pastry", "confectionery"],
    catSlug: "cakes-snacks",
    bizType: "products",
    cover: "/photos/shop-food-1.jpg",
  },
  {
    keys: ["cafe", "restaurant", "fast_food", "food_court", "ice_cream", "beverages", "tea", "coffee"],
    catSlug: "home-cooked-food",
    bizType: "products",
    cover: "/photos/shop-food-2.jpg",
  },
  {
    keys: ["butcher", "greengrocer", "seafood", "convenience", "spices", "deli", "farm"],
    catSlug: "fruit-veg",
    bizType: "products",
    cover: "/photos/shop-food-3.jpg",
  },
  // Fashion & Boutiques
  {
    keys: ["clothes", "shoes", "boutique", "bag", "fashion_accessories", "fabric", "tailor"],
    catSlug: "fashion",
    bizType: "products",
    cover: "/photos/cat-fashion-boutique.jpg",
  },
  // Beauty & Wellness
  {
    keys: ["hairdresser", "beauty", "massage", "spa", "fitness_centre", "barber"],
    catSlug: "hair-beauty-svc",
    bizType: "services",
    cover: "/photos/cat-beauty-wellness.avif",
  },
  {
    keys: ["cosmetics", "perfumery"],
    catSlug: "beauty",
    bizType: "products",
    cover: "/photos/shop-home-1.jpg",
  },
  // Artisan & Gifts
  {
    keys: ["gift", "florist", "jewelry", "handicraft", "books", "stationery", "art", "craft", "pottery", "watchmaker"],
    catSlug: "flowers-gifts",
    bizType: "products",
    cover: "/photos/cat-artisan-gifts.jpg",
  },
  // Phones & Tech
  {
    keys: ["electronics", "mobile_phone", "computer", "it", "telecommunication", "hifi", "camera", "copyshop"],
    catSlug: "electronics",
    bizType: "products",
    cover: "/photos/cat-phones-tech.jpg",
  },
  // Home & Living
  {
    keys: ["furniture", "houseware", "lighting", "bed", "general", "interior_decoration", "carpet", "kitchen", "curtain", "appliance", "garden_centre"],
    catSlug: "home-garden",
    bizType: "products",
    cover: "/photos/cat-home-living.jpg",
  },
  // Repairs & Home (services)
  {
    keys: ["hvac", "carpenter", "metal_construction", "electronics_repair", "glaziery", "plumber", "electrician", "locksmith", "laundry", "dry_cleaning", "shoe_repair", "repair"],
    catSlug: "repairs",
    bizType: "services",
    cover: "/photos/cat-repairs-home.jpg",
  },
  // Repairs & Home (hardware / DIY retail)
  {
    keys: ["hardware", "doityourself", "paint"],
    catSlug: "repairs",
    bizType: "products",
    cover: "/photos/cat-repairs-home.jpg",
  },
  // Auto & Transport (services)
  {
    keys: ["car_repair", "car_wash", "motorcycle_repair", "driving_school", "travel_agency", "car_rental", "taxi"],
    catSlug: "auto-transport",
    bizType: "services",
    cover: "/photos/cat-auto-transport.avif",
  },
  // Auto & Transport (parts/tyres/sales)
  {
    keys: ["car_parts", "tyres", "motorcycle", "car"],
    catSlug: "auto-transport",
    bizType: "products",
    cover: "/photos/cat-auto-transport.avif",
  },
];

function kmBetween(lng1, lat1, lng2, lat2) {
  const R = 6371;
  const toRad = Math.PI / 180;
  const dLat = (lat2 - lat1) * toRad;
  const dLng = (lng2 - lng1) * toRad;
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function classifyFeature(props) {
  const vals = [props.shop, props.craft, props.amenity, props.leisure, props.office]
    .filter(Boolean)
    .map((v) => String(v).toLowerCase().trim());

  for (const rule of TAG_RULES) {
    for (const v of vals) {
      if (rule.keys.includes(v)) return { ...rule, matchedTag: v };
    }
  }
  return null;
}

function nearestTownAndDistrict(lng, lat, rawCity) {
  const cleanRaw = String(rawCity || "").trim();
  if (cleanRaw) {
    const low = cleanRaw.toLowerCase();
    const matched = TOWN_CENTERS.find((t) => low.includes(t.town.toLowerCase()));
    if (matched) return { town: matched.town, district: matched.district };
  }
  let best = TOWN_CENTERS[0];
  let bestKm = Infinity;
  for (const t of TOWN_CENTERS) {
    const d = kmBetween(lng, lat, t.lng, t.lat);
    if (d < bestKm) {
      bestKm = d;
      best = t;
    }
  }
  return {
    town: cleanRaw.length >= 2 && cleanRaw.length <= 60 ? cleanRaw : best.town,
    district: best.district,
  };
}

function parseMuPhone(props) {
  const raw = props.phone || props["contact:phone"] || props["contact:mobile"] || props.mobile || "";
  if (!raw) return { phone: null, whatsapp_phone: null };
  // Take first phone if semicolon/comma separated
  const first = String(raw).split(/[;,/]/)[0];
  let digits = first.replace(/\D/g, "");
  if (digits.startsWith("00230")) digits = digits.slice(5);
  else if (digits.startsWith("230") && digits.length >= 10) digits = digits.slice(3);

  if (/^5\d{7}$/.test(digits)) {
    return { phone: `+230${digits}`, whatsapp_phone: `+230${digits}` };
  }
  if (/^\d{7}$/.test(digits)) {
    return { phone: `+230${digits}`, whatsapp_phone: null };
  }
  return { phone: null, whatsapp_phone: null };
}

function cleanName(raw) {
  let s = String(raw || "").replace(/\s+/g, " ").trim();
  if (s.length > 60) s = s.slice(0, 57).trim() + "...";
  return s;
}

function makeSlug(name, usedSlugs) {
  let base = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (base.length < 3) base = `shop-${base || "mu"}`;
  if (base.length > 35) base = base.slice(0, 35).replace(/-+$/g, "");
  if (RESERVED_SLUGS.has(base)) base = `${base}-mu`;

  let candidate = base;
  let n = 2;
  while (usedSlugs.has(candidate) || RESERVED_SLUGS.has(candidate)) {
    const suffix = `-${n++}`;
    candidate = base.slice(0, 40 - suffix.length).replace(/-+$/g, "") + suffix;
  }
  usedSlugs.add(candidate);
  return candidate;
}

function buildCleanDataset() {
  const geo = JSON.parse(readFileSync(GEOJSON_PATH, "utf8"));
  const features = Array.isArray(geo.features) ? geo.features : [];

  const hubs = [];
  const seenHubs = new Set();
  const accepted = [];
  const seenLocations = new Map(); // normalizedName -> [{ lng, lat }]
  const usedSlugs = new Set();

  const stats = {
    total: features.length,
    outsideMainland: 0,
    excludedChainOrOffice: 0,
    unclassified: 0,
    duplicatesRemoved: 0,
    mallsExported: 0,
    shopsReady: 0,
  };

  for (const f of features) {
    const coords = f.geometry?.coordinates;
    if (!Array.isArray(coords) || coords.length < 2) continue;
    const lng = Number(coords[0]);
    const lat = Number(coords[1]);
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue;

    // 1. Mainland Mauritius filter
    if (
      lng < MU_BOUNDS.minLng || lng > MU_BOUNDS.maxLng ||
      lat < MU_BOUNDS.minLat || lat > MU_BOUNDS.maxLat
    ) {
      stats.outsideMainland++;
      continue;
    }

    const p = f.properties || {};
    const name = cleanName(p.name);
    if (name.length < 2) {
      stats.excludedChainOrOffice++;
      continue;
    }

    // 2. Malls -> extract into public/osm-hubs.json (skip as SME cards)
    if (String(p.shop || "").toLowerCase() === "mall") {
      const hubKey = name.toLowerCase();
      if (!seenHubs.has(hubKey) && !EXCLUDED_NAMES_RE.test(name)) {
        seenHubs.add(hubKey);
        const loc = nearestTownAndDistrict(lng, lat, p["addr:city"] || p["addr:suburb"]);
        hubs.push({ name, town: loc.town, district: loc.district, lng, lat });
        stats.mallsExported++;
      }
      continue;
    }

    // 3. Exclude banks, utilities, corporate/multinational chains, placeholders
    if (
      EXCLUDED_NAMES_RE.test(name) ||
      EXCLUDED_OFFICES.has(String(p.office || "").toLowerCase()) ||
      EXCLUDED_AMENITIES.has(String(p.amenity || "").toLowerCase())
    ) {
      stats.excludedChainOrOffice++;
      continue;
    }

    // 4. Map OSM tags -> 8 BizConnect categories
    const cat = classifyFeature(p);
    if (!cat) {
      stats.unclassified++;
      continue;
    }

    // 5. Deduplicate identical business names within 150 meters
    const normName = name.toLowerCase().replace(/[^a-z0-9]/g, "");
    const prevCoords = seenLocations.get(normName) || [];
    const isDup = prevCoords.some((pt) => kmBetween(lng, lat, pt.lng, pt.lat) <= 0.15);
    if (isDup) {
      stats.duplicatesRemoved++;
      continue;
    }
    prevCoords.push({ lng, lat });
    seenLocations.set(normName, prevCoords);

    const { town, district } = nearestTownAndDistrict(
      lng,
      lat,
      p["addr:city"] || p["addr:suburb"] || p["addr:town"] || p["addr:village"],
    );
    const { phone, whatsapp_phone } = parseMuPhone(p);
    const osmId = p["@id"] ? String(p["@id"]) : "";
    const hours = p.opening_hours ? String(p.opening_hours).trim() : null;
    const slug = makeSlug(name, usedSlugs);

    accepted.push({
      slug,
      name,
      catSlug: cat.catSlug,
      business_type: cat.bizType,
      cover_url: cat.cover,
      district,
      town,
      address: p["addr:street"] ? String(p["addr:street"]).slice(0, 180) : null,
      phone,
      whatsapp_phone,
      description: hours
        ? `Public listing (${hours}) • Prices & stock pending owner verification.`
        : "Public listing • Prices & stock pending owner verification.",
      availability: hours ? { opening_hours: hours } : {},
      location: `SRID=4326;POINT(${lng} ${lat})`,
      source: "web",
      source_url: osmId ? `https://www.openstreetmap.org/${osmId}` : "https://www.openstreetmap.org/",
      verification_status: "pending",
      seed: true,
    });
  }

  stats.shopsReady = accepted.length;
  return { accepted, hubs, stats };
}

async function run() {
  const dryRun = process.argv.includes("--dry-run");
  const remove = process.argv.includes("--remove");

  if (remove) {
    const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
      auth: { persistSession: false },
    });
    const { data, error } = await admin
      .from("shops")
      .delete()
      .eq("seed", true)
      .like("source_url", "https://www.openstreetmap.org/%")
      .select("id");
    if (error) throw new Error(error.message);
    console.log(`Removed ${data?.length ?? 0} OSM-imported shops.`);
    return;
  }

  const { accepted, hubs, stats } = buildCleanDataset();
  console.log("OSM GeoJSON Cleanup Summary:", stats);

  // Save clean hubs JSON for location/hub filters
  writeFileSync(HUBS_OUT_PATH, JSON.stringify({ hubs }, null, 2) + "\n", "utf8");
  console.log(`Saved ${hubs.length} shopping hubs to public/osm-hubs.json.`);

  if (dryRun) {
    const byCat = {};
    for (const s of accepted) byCat[s.catSlug] = (byCat[s.catSlug] || 0) + 1;
    console.log("Category breakdown (dry-run):", byCat);
    console.log("Sample record:", accepted[0]);
    return;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in environment.");
  }

  const admin = createClient(url, key, { auth: { persistSession: false } });

  // Ensure `auto-transport` category exists for Auto & Transport SMEs
  await admin.from("categories").upsert(
    {
      slug: "auto-transport",
      name_en: "Auto & Transport",
      name_fr: "Auto & Transport",
      name_mfe: "Loto ek Transpor",
      type: "service",
      sort_order: 1050,
    },
    { onConflict: "slug" },
  );

  const { data: cats, error: catErr } = await admin.from("categories").select("id, slug");
  if (catErr) throw new Error("Failed to load categories: " + catErr.message);
  const catBySlug = Object.fromEntries((cats || []).map((c) => [c.slug, c.id]));

  // Preserve existing claimed/curated slugs so we don't collide
  const { data: existing } = await admin.from("shops").select("slug, source_url");
  const existingNonOsmSlugs = new Set(
    (existing || [])
      .filter((s) => !String(s.source_url || "").startsWith("https://www.openstreetmap.org/"))
      .map((s) => s.slug),
  );

  const rows = [];
  for (const item of accepted) {
    const category_id = catBySlug[item.catSlug];
    if (!category_id) continue;
    let slug = item.slug;
    if (existingNonOsmSlugs.has(slug)) {
      slug = `${slug.slice(0, 35)}-osm`;
    }
    const { catSlug: _omit, ...rest } = item;
    rows.push({ ...rest, slug, category_id });
  }

  const BATCH = 100;
  let upserted = 0;
  for (let i = 0; i < rows.length; i += BATCH) {
    const slice = rows.slice(i, i + BATCH);
    const { error } = await admin.from("shops").upsert(slice, { onConflict: "slug" });
    if (error) {
      throw new Error(`Batch ${i}-${i + slice.length} failed: ${error.message}`);
    }
    upserted += slice.length;
  }

  console.log(`Upserted ${upserted} clean Mauritian SMEs into Supabase public.shops.`);
}

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
