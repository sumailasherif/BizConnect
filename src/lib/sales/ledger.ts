import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { aliasKey, type CatalogueItem, type SaleDraft, vatIncluded } from "@/lib/sales/draft";

/** Low-stock warning level for products (the products table has no per-item setting yet). */
export const LOW_STOCK_AT = 5;

export async function loadCatalogue(db: SupabaseClient, shopId: string): Promise<CatalogueItem[]> {
  const { data } = await db.from("products").select("id, name, price_mur, stock, kind").eq("shop_id", shopId).limit(500);
  return (data ?? []).map((p) => ({
    id: p.id as string,
    name: p.name as string,
    priceMur: Number(p.price_mur),
    stock: p.kind === "service" ? null : (p.stock as number | null),
    lowStockAlert: LOW_STOCK_AT,
  }));
}

/** The shop's learned words ("ti kafe" → Iced coffee). Empty if the table isn't there yet. */
export async function loadAliases(db: SupabaseClient, shopId: string): Promise<Record<string, string>> {
  const { data, error } = await db.from("shop_item_aliases").select("phrase, product_id").eq("shop_id", shopId).limit(1000);
  if (error) return {};
  return Object.fromEntries((data ?? []).map((a) => [a.phrase as string, a.product_id as string]));
}

/** Remembers that this phrase means this product, for this shop only. */
export async function learnAlias(db: SupabaseClient, shopId: string, phrase: string, productId: string): Promise<boolean> {
  const p = aliasKey(phrase).slice(0, 80);
  if (p.length < 2) return false;
  const { error } = await db
    .from("shop_item_aliases")
    .upsert({ shop_id: shopId, phrase: p, product_id: productId, updated_at: new Date().toISOString() }, { onConflict: "shop_id,phrase" });
  if (error) console.warn("[ledger] alias not saved", error.code);
  return !error;
}

function makeRef(): string {
  const d = new Date();
  const ymd = d.toISOString().slice(2, 10).replace(/-/g, "");
  return `WA-${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

/**
 * Writes a CONFIRMED draft to the ledger and takes the items out of stock.
 * Returns the new entry's ref and any items now running low.
 */
export async function commitDraft(
  db: SupabaseClient,
  args: { shopId: string; draft: SaleDraft; draftId: string; phone: string | null; source: "whatsapp" | "app" },
): Promise<{ id: string; ref: string; lowStock: Array<{ name: string; stock: number }> }> {
  const { draft } = args;
  const total = draft.totalMur ?? 0;
  const ref = makeRef();
  const item = draft.lines.map((l) => `${l.qty} × ${l.name}`).join(", ").slice(0, 300) || "Sale";
  const { data, error } = await db
    .from("ledger_entries")
    .insert({
      shop_id: args.shopId,
      ref,
      type: "sale",
      category: "Sales",
      item,
      qty: draft.lines.reduce((s, l) => s + l.qty, 0) || 1,
      amount_mur: total,
      vat_mur: vatIncluded(total),
      method: draft.method,
      status: draft.status,
      lines: draft.lines,
      source: args.source,
      draft_id: args.draftId,
      created_by_phone: args.phone,
    })
    .select("id")
    .single();
  if (error || !data) throw new Error(`ledger_insert_failed:${error?.code ?? "none"}`);

  const lowStock: Array<{ name: string; stock: number }> = [];
  for (const line of draft.lines) {
    if (!line.productId) continue;
    const { data: p } = await db.from("products").select("stock, name").eq("id", line.productId).eq("shop_id", args.shopId).maybeSingle();
    if (!p || p.stock === null || p.stock === undefined) continue;
    const next = Math.max(0, Number(p.stock) - line.qty);
    // Only update if nobody changed the stock in between (simple optimistic check).
    await db.from("products").update({ stock: next }).eq("id", line.productId).eq("stock", p.stock);
    if (next <= LOW_STOCK_AT) lowStock.push({ name: p.name as string, stock: next });
  }
  return { id: data.id as string, ref, lowStock };
}

/** Undo: marks an entry void and puts the items back in stock. */
export async function voidEntry(db: SupabaseClient, shopId: string, entryId: string): Promise<boolean> {
  const { data: e } = await db
    .from("ledger_entries")
    .update({ status: "void", voided_at: new Date().toISOString() })
    .eq("id", entryId)
    .eq("shop_id", shopId)
    .neq("status", "void")
    .select("lines")
    .maybeSingle();
  if (!e) return false;
  for (const line of (e.lines as Array<{ productId: string | null; qty: number }>) ?? []) {
    if (!line.productId) continue;
    const { data: p } = await db.from("products").select("stock").eq("id", line.productId).eq("shop_id", shopId).maybeSingle();
    if (p && p.stock !== null) await db.from("products").update({ stock: Number(p.stock) + line.qty }).eq("id", line.productId);
  }
  return true;
}

/** Today's paid and unpaid totals (Mauritius time, UTC+4). */
export async function todayTotals(db: SupabaseClient, shopId: string) {
  const now = new Date(Date.now() + 4 * 3600_000);
  const startMu = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - 4 * 3600_000);
  const { data } = await db
    .from("ledger_entries")
    .select("amount_mur, status, method")
    .eq("shop_id", shopId)
    .eq("type", "sale")
    .neq("status", "void")
    .gte("occurred_at", startMu.toISOString());
  const rows = data ?? [];
  const paid = rows.filter((r) => r.status === "paid").reduce((s, r) => s + Number(r.amount_mur), 0);
  const unpaid = rows.filter((r) => r.status === "unpaid").reduce((s, r) => s + Number(r.amount_mur), 0);
  const byMethod: Record<string, number> = {};
  for (const r of rows) if (r.status === "paid") byMethod[r.method as string] = (byMethod[r.method as string] ?? 0) + Number(r.amount_mur);
  return { count: rows.length, paid, unpaid, byMethod };
}
