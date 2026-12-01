// Load 30 real Mauritian SMEs into Supabase as UNCLAIMED listings (no owner, no ratings).
//
//   node scripts/seed-smes.mjs --dry-run          check the data, write nothing
//   node --env-file=.env scripts/seed-smes.mjs    add / refresh (safe to run twice)
//   node --env-file=.env scripts/seed-smes.mjs --remove   delete everything this script added
//
// Needs supabase/setup-shops.sql, setup-orders.sql and setup-catalog.sql to have been run.
// Products are EXAMPLES (is_example) with library photos until the owner claims the shop.
// Phone numbers are the ones published at source_url; they were not called or re-checked.
import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const GOV = "https://smesdb.govmu.org/smesdb/index.php/directory-smes_e_direc/listing/";

// Trade templates: category slug, business type, cover photo, example items [name, price, photo]
const T = {
  cakes: ["cakes-snacks", "products", "shop-chelseas.jpg", [["Celebration cake (1 kg)", 950, "prod-cake.jpg"], ["Pastry box (6)", 350, "prod-croissant.jpg"]]],
  catering: ["catering", "both", "shop-catering-buffet.jpg", [["Snack platter (30 pieces)", 750, "shop-catering-feast.jpg"], ["Event catering, per guest", 350, "shop-catering-buffet.jpg"]]],
  florist: ["flowers-gifts", "products", "shop-floral-events.jpg", [["Hand-tied bouquet", 850, "shop-floral-events.jpg"], ["Gift arrangement", 1200, "shop-floral-events.jpg"]]],
  soap: ["beauty", "products", "shop-skincare-flatlay.jpg", [["Handmade soap bar", 165, "shop-skincare-flatlay.jpg"], ["Gift set of 3", 450, "shop-skincare-flatlay.jpg"]]],
  crafts: ["crafts", "products", "cat-artisan-gifts.jpg", [["Handmade tote bag", 690, "cat-crafts.jpg"], ["Handmade crafts set", 350, "cat-artisan-gifts.jpg"]]],
  jewellery: ["crafts", "products", "cat-artisan-gifts.jpg", [["Drop earrings", 650, "cat-artisan-gifts.jpg"], ["Custom bracelet", 900, "cat-artisan-gifts.jpg"]]],
  boutique: ["fashion", "products", "cat-fashion-boutique.jpg", [["Ready-to-wear dress", 1450, "shop-fashion-1.jpg"], ["Island linen shirt", 1200, "shop-fashion-2.jpg"]]],
  tailor: ["fashion", "both", "cat-fashion.jpg", [["Made-to-measure garment", 1200, "shop-fashion-3.jpg"], ["Alteration", 200, "shop-fashion-4.jpg"]]],
  salon: ["hair-beauty-svc", "services", "cat-beauty-wellness.avif", [["Haircut", 300, "shop-salons-1.jpg"], ["Wash and blow-dry", 450, "shop-salons-2.jpg"]]],
  repair: ["repairs", "services", "cat-repairs-home.jpg", [["Call-out and diagnosis", 500, "cat-repairs.jpg"], ["Repair work, per hour", 400, "cat-repairs-home.jpg"]]],
  auto: ["repairs", "services", "cat-auto-transport.avif", [["Vehicle inspection", 800, "shop-auto-repair.jpg"], ["Body and paint estimate", 500, "cat-auto-transport.avif"]]],
  furniture: ["home-garden", "both", "shop-home-1.jpg", [["Made-to-order furniture", 6500, "cat-home-living.jpg"], ["Re-upholstery, per seat", 1500, "shop-home-3.jpg"]]],
};

// [slug, name, trade, district, town, mobile (WhatsApp), landline, source, source_url]
const SMES = [
  // Found with their own page / site / listing on the web
  ["chuckys-craze-cakes", "Chucky's Craze Cakes", "cakes", "plaines_wilhems", "Quatre Bornes", "52562421", "", "web", "https://www.facebook.com/p/Chuckys-Craze-Cakes-100064728160646/"],
  ["tizil-grill", "TiZil Grill Ltd", "catering", "plaines_wilhems", "Glen Park", "57022498", "", "sme_directory", GOV + "tizil-grill-ltd/"],
  ["edwige-boutique", "Edwige Boutique", "florist", "plaines_wilhems", "Quatre Bornes", "57750920", "", "web", "https://edwigeboutique.com/about-us.html"],
  ["enchanted-gifting", "Enchanted Exquisite Gifting", "florist", "plaines_wilhems", "Quatre Bornes", "57434227", "", "web", "https://www.expat.com/en/business/africa/mauritius/23_handicraft-enterprises/129_floral-shops/"],
  ["les-floralies", "Creations les Floralies", "florist", "plaines_wilhems", "Forest Side", "55001785", "", "web", "https://www.creationslesfloralies.com/"],
  ["authentic-bloom", "Authentic Bloom", "florist", "plaines_wilhems", "Floreal", "57055448", "", "web", "https://www.authenticbloom.com/"],
  ["star-candle-soap", "Star Candle & Soap", "soap", "savanne", "Camp Diable", "58263927", "", "web", "https://starcandlesoap.com/"],
  ["leon-savonnier", "Léon l'artisan savonnier", "soap", "riviere_du_rempart", "Grand Baie", "59842474", "", "web", "https://shetrades.edbmauritius.org/directory/?_page=4&_paged=default"],
  ["le-rustique", "Le Rustique Handmade", "crafts", "pamplemousses", "Pamplemousses", "59209488", "", "web", "https://shetrades.edbmauritius.org/directory/?_page=4&_paged=default"],
  ["sims-hair-beauty", "Sim's Hair and Beauty", "salon", "flacq", "Flacq", "57718511", "4138644", "web", "https://www.simshairandbeauty.com/"],
  ["euphoria-hair", "Euphoria Hair Studio", "salon", "flacq", "Flacq", "52562075", "", "web", "https://www.yelo.mu/category/hair-and-beauty-salons"],
  ["abdus-hairstyle", "Abdus Hairstyle", "salon", "plaines_wilhems", "Rose Hill", "57968227", "", "web", "https://www.yelo.mu/category/hair-and-beauty-salons/city:rose-hill"],
  ["rezah-hairway", "Rezah Hairway", "salon", "plaines_wilhems", "Belle Rose", "", "4540421", "web", "https://www.yelo.mu/category/hairdressers-mauritius/city:rose-hill"],
  ["sasha-coiffure", "Sasha Coiffure", "salon", "plaines_wilhems", "Curepipe", "", "6747014", "web", "https://www.expat.com/en/business/africa/mauritius/12_beauty-wellness/85_hair-dresser/"],
  ["chez-christine", "Chez Christine", "salon", "plaines_wilhems", "Rose Hill", "", "4645533", "web", "https://www.yelo.mu/category/hair-and-beauty-salons/city:rose-hill"],
  ["wensum-tailoring", "Wensum Tailoring", "tailor", "plaines_wilhems", "Forest Side", "", "6758359", "web", "https://www.wensum.mu/"],
  ["createrre", "Créa'terre", "crafts", "plaines_wilhems", "Beau Bassin", "58335814", "", "web", "https://www.facebook.com/p/Cr%C3%A9aterre-61556280790208/"],
  // Government SME e-Directory (individuals: surname + town only, never a street address)
  ["abdalla-bakes", "Abdalla Home Bakery", "cakes", "black_river", "Bambous", "59741534", "", "sme_directory", GOV + "abdalla-gloria/"],
  ["auckyaya-cakes", "Auckyaya Cake Design", "cakes", "plaines_wilhems", "Curepipe", "57061197", "6971753", "sme_directory", GOV + "auckyaya/"],
  ["belath-bakes", "Belath Home Bakery", "cakes", "grand_port", "Rose Belle", "58261169", "6271870", "sme_directory", GOV + "belath/"],
  ["enchanting-caterers", "Enchanting Caterers Ltd", "catering", "riviere_du_rempart", "Petit Raffray", "57950702", "", "sme_directory", GOV + "enchanting-caterers-ltd/"],
  ["mauri-siam", "Bijouterie Mauri-Siam Ltée", "jewellery", "port_louis", "Port Louis", "52573750", "2086979", "sme_directory", GOV + "bijouterie-mauri-siam-ltee/"],
  ["alpha3-floral", "Alpha3 Floral & Events", "florist", "port_louis", "Port Louis", "54981556", "", "sme_directory", GOV + "alpha3-floral-and-events-organiser-ltd/"],
  ["barosa-art", "Barosa Pyrography Art", "crafts", "grand_port", "Rose Belle", "57198406", "6270465", "sme_directory", GOV + "barosa/"],
  ["a-modo-mio", "A Modo Mio", "boutique", "plaines_wilhems", "Vacoas", "59343911", "", "sme_directory", GOV + "a-modo-mio-ltd/"],
  ["amacy-tailoring", "Amacy Tailoring", "tailor", "plaines_wilhems", "Rose Hill", "59146486", "4673314", "sme_directory", GOV + "amacy/"],
  ["cozy-sofas", "Cozy Sofas Ltd", "furniture", "pamplemousses", "Terre Rouge", "57328813", "", "sme_directory", GOV + "cozy-sofas-ltd/"],
  ["autocare-centre", "Autocare Centre Ltd", "auto", "plaines_wilhems", "Rose Hill", "57572300", "4677684", "sme_directory", GOV + "autocare-centre-ltd/"],
  ["aristide-panel", "Aristide Panel & Paint", "auto", "grand_port", "Mahebourg", "58954253", "", "sme_directory", GOV + "aristide/"],
  ["all-hands-services", "All Hands Services Ltd", "repair", "plaines_wilhems", "Quatre Bornes", "58351247", "", "sme_directory", GOV + "all-hands-services-ltd-2/"],
];

// Town centres [lng, lat] for map pins (approximate on purpose: no street addresses)
const LL = {
  "Quatre Bornes": [57.479, -20.2654], "Glen Park": [57.4846, -20.2986], "Forest Side": [57.5175, -20.3055], "Floreal": [57.511, -20.301],
  "Camp Diable": [57.567, -20.445], "Grand Baie": [57.58, -20.013], "Pamplemousses": [57.575, -20.104], "Flacq": [57.714, -20.19],
  "Rose Hill": [57.47, -20.24], "Belle Rose": [57.466, -20.247], "Curepipe": [57.5197, -20.3163], "Beau Bassin": [57.467, -20.228],
  "Bambous": [57.406, -20.256], "Rose Belle": [57.596, -20.401], "Petit Raffray": [57.609, -20.023], "Port Louis": [57.5012, -20.1609],
  "Vacoas": [57.4783, -20.2981], "Terre Rouge": [57.524, -20.126], "Mahebourg": [57.7, -20.408],
};
const DISTRICTS = ["port_louis", "pamplemousses", "riviere_du_rempart", "flacq", "grand_port", "savanne", "black_river", "plaines_wilhems", "moka"];
const TRADE_WORD = { cakes: "Cakes and pastries", catering: "Catering and event food", florist: "Flowers and gifts", soap: "Handmade soap and care", crafts: "Handmade crafts", jewellery: "Jewellery", boutique: "Fashion and ready-to-wear", tailor: "Tailoring and clothing", salon: "Hair and beauty", repair: "Plumbing, electrical and home repairs", auto: "Vehicle repair", furniture: "Furniture and upholstery" };

const intl = (n) => (n ? "+230" + n : null);
const photo = (file) => "/photos/" + file;

function shopRow(s, categoryId) {
  const [slug, name, trade, district, town, mobile, landline, source, sourceUrl] = s;
  const [, businessType, cover] = T[trade];
  const [lng, lat] = LL[town];
  return {
    slug, name, district, town, source, source_url: sourceUrl, category_id: categoryId, business_type: businessType,
    description: `Public listing • Prices & stock pending owner verification.`,
    whatsapp_phone: mobile ? intl(mobile) : null,
    phone: intl(landline || mobile),
    cover_url: photo(cover),
    location: `SRID=4326;POINT(${lng} ${lat})`,
    verification_status: "pending",
    seed: true,
  };
}

function validate() {
  const errors = [], slugs = new Set();
  for (const s of SMES) {
    const [slug, name, trade, district, town, mobile, landline, , url] = s;
    const bad = (why) => errors.push(`${slug}: ${why}`);
    if (!/^[a-z0-9]([a-z0-9-]{1,38})[a-z0-9]$/.test(slug)) bad("bad slug");
    if (slugs.has(slug)) bad("duplicate slug");
    slugs.add(slug);
    if (name.length < 2 || name.length > 60) bad("name length");
    if (!T[trade]) { bad("unknown trade"); continue; }
    if (!DISTRICTS.includes(district)) bad("unknown district");
    if (!LL[town]) bad("no map point for " + town);
    if (mobile && !/^5\d{7}$/.test(mobile)) bad("mobile must be 8 digits starting with 5");
    if (landline && !/^\d{7}$/.test(landline)) bad("landline must be 7 digits");
    if (!mobile && !landline) bad("no phone");
    if (!url.startsWith("https://")) bad("no source link");
    for (const f of [T[trade][2], ...T[trade][3].map((i) => i[2])]) {
      if (!existsSync(new URL("../public/photos/" + f, import.meta.url))) bad("missing photo " + f);
    }
  }
  if (errors.length) throw new Error("Data problems:\n" + errors.join("\n"));
  console.log(`Data OK: ${SMES.length} businesses, ${SMES.filter((s) => s[5]).length} with WhatsApp.`);
}

function check(label, { data, error }) {
  if (error) throw new Error(`${label}: ${error.message}`);
  return data;
}

async function main() {
  validate();
  if (process.argv.includes("--dry-run")) return;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Run with: node --env-file=.env scripts/seed-smes.mjs");
  const db = createClient(url, key, { auth: { persistSession: false } });

  if (process.argv.includes("--remove")) {
    // Only unclaimed rows this script added; a claimed shop is never deleted.
    const gone = check("remove", await db.from("shops").delete().eq("seed", true).is("owner_id", null).select("id"));
    console.log(`Removed ${gone.length} seeded shops (their products go with them).`);
    return;
  }

  const cats = check("categories", await db.from("categories").select("id, slug"));
  const catId = Object.fromEntries(cats.map((c) => [c.slug, c.id]));

  const existing = check("existing shops", await db.from("shops").select("id, slug, seed, owner_id").in("slug", SMES.map((s) => s[0])));
  // Never overwrite a real owner's shop or a shop this script did not create.
  const locked = new Set(existing.filter((s) => s.owner_id || !s.seed).map((s) => s.slug));
  const todo = SMES.filter((s) => !locked.has(s[0]));

  const shops = check("shops", await db.from("shops")
    .upsert(todo.map((s) => shopRow(s, catId[T[s[2]][0]] ?? null)), { onConflict: "slug" })
    .select("id, slug"));
  const idBySlug = Object.fromEntries(shops.map((s) => [s.slug, s.id]));

  check("old example items", await db.from("products").delete().in("shop_id", Object.values(idBySlug)).eq("seed", true));
  const products = todo.flatMap((s) => {
    const [, businessType, , items] = T[s[2]];
    return items.map(([name, price, file], i) => ({
      shop_id: idBySlug[s[0]], name, price_mur: price, image_url: photo(file), sort_order: i,
      kind: businessType === "services" ? "service" : "product",
      duration_min: businessType === "services" ? 60 : null,
      is_example: true, seed: true,
    }));
  });
  check("products", await db.from("products").insert(products));
  console.log(`Added or refreshed ${shops.length} shops and ${products.length} example items. Skipped ${locked.size} shops owned by someone else.`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
