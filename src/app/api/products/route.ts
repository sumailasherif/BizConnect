import { z } from "zod";

import { fail, guardWrite, ok, readJson } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { getMyShop } from "@/lib/shops";
import { createClient } from "@/lib/supabase/server";

const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  price: z.number().finite().min(0).max(10_000_000),
  stock: z.number().int().min(0).max(1_000_000).optional(),
  category: z.string().trim().max(60).optional(),
  description: z.string().trim().max(1000).optional(),
  imageUrl: z.string().trim().max(500).optional(),
  kind: z.enum(["product", "service"]).default("product"),
  visible: z.boolean().default(true),
});

/** GET /api/products — the signed-in merchant's own catalogue. */
export async function GET() {
  const user = await getUser();
  if (!user) return fail(401, "notSignedIn");

  const shop = await getMyShop(user.id);
  if (!shop) return ok({ products: [] });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, shop_id, kind, name, description, category, price_mur, stock, visible, image_url, duration_min, sort_order",
    )
    .eq("shop_id", shop.id)
    .order("sort_order");

  if (error) return fail(500, "loadFailed");
  return ok({
    products: (data ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      category: p.category,
      price: Number(p.price_mur),
      stock: p.stock,
      visible: p.visible !== false,
      image: p.image_url,
      kind: p.kind,
      durationMin: p.duration_min,
    })),
  });
}

/** POST /api/products — add one item to the signed-in merchant's own shop. */
export async function POST(request: Request) {
  const blocked = guardWrite(request);
  if (blocked) return blocked;

  const user = await getUser();
  if (!user) return fail(401, "notSignedIn");

  const shop = await getMyShop(user.id);
  if (!shop) return fail(409, "noShop");

  const parsed = productSchema.safeParse(await readJson(request));
  if (!parsed.success) return fail(400, "validation");
  const input = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .insert({
      shop_id: shop.id,
      kind: input.kind,
      name: input.name,
      description: input.description ?? null,
      category: input.category ?? null,
      price_mur: input.price,
      stock: input.stock ?? null,
      visible: input.visible,
      image_url: input.imageUrl ?? null,
    })
    .select("id, kind, name, description, category, price_mur, stock, visible, image_url")
    .single();

  if (error) return fail(500, "saveFailed");
  return ok(
    {
      product: {
        id: data.id,
        name: data.name,
        description: data.description,
        category: data.category,
        price: Number(data.price_mur),
        stock: data.stock,
        visible: data.visible !== false,
        image: data.image_url,
        kind: data.kind,
      },
    },
    { status: 201 },
  );
}
