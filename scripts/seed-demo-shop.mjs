// Create (or refresh) the Bazar demo shop, its login, products and sales history.
//
//   node --env-file=.env scripts/seed-demo-shop.mjs
//
// Safe to run more than once: it reuses the same auth user, shop slug and
// replaces only this demo shop's products and orders.
import { randomBytes, randomUUID } from "node:crypto";

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Run with: node --env-file=.env scripts/seed-demo-shop.mjs");

const admin = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const EMAIL = process.env.DEMO_EMAIL || "demo@bazar.mu";
const PASSWORD = process.env.DEMO_PASSWORD || "BazarDemo2026!";
const SLUG = "demo-bakery";
const SHOP = "Bazar Demo Bakery";

const PRODUCTS = [
  { name: "Signature Chocolate Fudge Cake", price: 950, stock: 12, image: "/photos/prod-cake.jpg", category: "Cakes & Snacks" },
  { name: "Red Velvet Cupcakes (Box of 6)", price: 480, stock: 9, image: "/photos/prod-croissant.jpg", category: "Cakes & Snacks" },
  { name: "Artisan Butter Croissants (Box of 4)", price: 280, stock: 14, image: "/photos/prod-croissant.jpg", category: "Bakery" },
  { name: "Mauritian Samoussas (Box of 12)", price: 180, stock: 22, image: "/photos/prod-samosa.jpg", category: "Snacks" },
  { name: "Single-Origin Roasted Coffee 250g", price: 420, stock: 6, image: "/photos/prod-coffee.jpg", category: "Drinks" },
];

const BUYERS = [
  ["Sarah M.", "+23057120001", "Curepipe"],
  ["Kevin R.", "+23057120002", "Quatre Bornes"],
  ["Priya S.", "+23057120003", "Rose Hill"],
  ["Maya R.", "+23057120004", "Vacoas"],
  ["Walk-in customer", "+23057120005", "Curepipe"],
  ["Online order", "+23057120006", "Phoenix"],
];

function orderNo(i) {
  return `BZR-DEMO-${String(i).padStart(3, "0")}`;
}

async function findUserByEmail(email) {
  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const found = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (found) return found;
    if (data.users.length < 200) return null;
  }
  return null;
}

const existing = await findUserByEmail(EMAIL);
let user = existing;
if (!user) {
  const { data, error } = await admin.auth.admin.createUser({
    email: EMAIL,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: "Demo Shop Owner" },
  });
  if (error) throw error;
  user = data.user;
  console.log("Created demo auth user.");
} else {
  const { error } = await admin.auth.admin.updateUserById(user.id, {
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: "Demo Shop Owner" },
  });
  if (error) throw error;
  console.log("Refreshed demo auth user password.");
}

const { error: profileError } = await admin.from("profiles").upsert(
  {
    id: user.id,
    full_name: "Demo Shop Owner",
    preferred_language: "en",
  },
  { onConflict: "id" },
);
if (profileError) throw profileError;

const { data: category } = await admin
  .from("categories")
  .select("id, slug")
  .eq("slug", "cakes-snacks")
  .maybeSingle();

const { data: shop, error: shopError } = await admin
  .from("shops")
  .upsert(
    {
      owner_id: user.id,
      name: SHOP,
      slug: SLUG,
      description:
        "Demo bakery for the Bazar merchant dashboard. Real products, real orders and a real sales history so every screen has something to show. This is a demo account.",
      category_id: category?.id ?? null,
      district: "plaines_wilhems",
      town: "Curepipe",
      address: "Curepipe, Mauritius",
      whatsapp_phone: "+23057123456",
      phone: "+23057123456",
      cover_url: "/photos/shop-chelseas.jpg",
      location: "SRID=4326;POINT(57.5261 -20.3167)",
      verification_status: "verified",
      business_type: "products",
      is_open: true,
      source: "demo",
      seed: true,
    },
    { onConflict: "slug" },
  )
  .select("id, slug, name")
  .single();
if (shopError) throw shopError;

// Replace the demo catalogue.
const { error: deleteProductsError } = await admin.from("products").delete().eq("shop_id", shop.id);
if (deleteProductsError) throw deleteProductsError;
const { data: products, error: productError } = await admin
  .from("products")
  .insert(
    PRODUCTS.map((p, i) => ({
      shop_id: shop.id,
      kind: "product",
      name: p.name,
      description: `Fresh from ${SHOP} in Curepipe.`,
      category: p.category,
      price_mur: p.price,
      cost_price_mur: Math.round(p.price * 0.55 * 100) / 100,
      stock: p.stock,
      low_stock_alert: 4,
      visible: true,
      image_url: p.image,
      is_example: false,
      sort_order: i,
      seed: true,
    })),
  )
  .select("id, name, price_mur, image_url");
if (productError) throw productError;

// Replace the demo sales history.
const { error: deleteOrdersError } = await admin.from("orders").delete().eq("shop_slug", SLUG);
if (deleteOrdersError) throw deleteOrdersError;

const today = new Date();
const orders = [];
const items = [];
const events = [];
let n = 1;

for (let day = 30; day >= 0; day -= 1) {
  // 0, 1 or 2 orders per day, deterministic and busier near the weekend.
  const count = day % 7 === 0 ? 2 : day % 3 === 0 ? 1 : 1;
  for (let k = 0; k < count; k += 1) {
    const created = new Date(today);
    created.setDate(created.getDate() - day);
    created.setHours(9 + ((day + k) % 8), (day * 7 + k * 13) % 60, 0, 0);

    const buyer = BUYERS[n % BUYERS.length];
    const chosen = [products[n % products.length], products[(n + 2) % products.length]];
    const orderId = randomUUID();
    const qty = chosen.map((_, idx) => (idx === 0 ? 1 + (n % 2) : 1));
    const subtotal = chosen.reduce((sum, p, idx) => sum + Number(p.price_mur) * qty[idx], 0);
    const isNew = day <= 1;
    const isPrep = day <= 3 && day > 1;
    const status = isNew ? "new" : isPrep ? "confirmed" : "completed";
    const paymentStatus = status === "completed" ? "paid" : "unpaid";
    const ref = orderNo(n);

    orders.push({
      id: orderId,
      order_no: ref,
      tracking_token: randomBytes(16).toString("hex"),
      shop_id: shop.id,
      shop_slug: SLUG,
      shop_name: SHOP,
      buyer_name: buyer[0],
      buyer_phone: buyer[1],
      channel: n % 3 === 0 ? "whatsapp" : "shop_link",
      status,
      fulfillment_method: "pickup",
      delivery_tier: "pickup",
      district: "plaines_wilhems",
      town: buyer[2],
      payment_method: n % 2 === 0 ? "mcb_juice" : "cash_on_delivery",
      payment_status: paymentStatus,
      subtotal_mur: subtotal,
      delivery_fee_mur: 0,
      total_mur: subtotal,
      created_at: created.toISOString(),
      updated_at: created.toISOString(),
    });

    chosen.forEach((p, idx) => {
      items.push({
        order_id: orderId,
        shop_slug: SLUG,
        shop_name: SHOP,
        title_snapshot: p.name,
        image_url: p.image_url,
        unit_price_mur: Number(p.price_mur),
        qty: qty[idx],
        created_at: created.toISOString(),
      });
    });

    events.push({
      order_id: orderId,
      status: "new",
      note: "Demo order placed",
      created_at: created.toISOString(),
    });
    if (status !== "new") {
      events.push({
        order_id: orderId,
        status: "confirmed",
        note: "Demo order confirmed",
        created_at: new Date(created.getTime() + 20 * 60 * 1000).toISOString(),
      });
    }
    if (status === "completed") {
      events.push({
        order_id: orderId,
        status: "completed",
        note: "Demo order collected and paid",
        created_at: new Date(created.getTime() + 2 * 60 * 60 * 1000).toISOString(),
      });
    }
    n += 1;
  }
}

const { error: orderError } = await admin.from("orders").insert(orders);
if (orderError) throw orderError;
const { error: itemError } = await admin.from("order_items").insert(items);
if (itemError) throw itemError;
const { error: eventError } = await admin.from("order_events").insert(events);
if (eventError) throw eventError;

console.log(`Demo shop ready: ${SHOP} (/s/${SLUG})`);
console.log(`  Login:    ${EMAIL}`);
console.log(`  Password: ${PASSWORD}`);
console.log(`  Products: ${products.length}`);
console.log(`  Orders:   ${orders.length} (last 30 days)`);
console.log("Open /auth and sign in with the email + password above.");
