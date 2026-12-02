import { fail, notConfigured, ok } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { getMyShop } from "@/lib/shops";
import { createClient } from "@/lib/supabase/server";

/**
 * GET /api/ledger?since=<ISO date> — the signed-in merchant's ledger rows saved on the server
 * (today: sales confirmed on WhatsApp). The dashboard merges them with its local ledger by id.
 * Read with the user's own session, so Row Level Security limits it to their shop.
 */
export async function GET(request: Request) {
  const blocked = notConfigured();
  if (blocked) return blocked;
  const user = await getUser();
  if (!user) return fail(401, "signInFirst");
  const shop = await getMyShop(user.id);
  if (!shop) return ok({ entries: [] });

  const since = new URL(request.url).searchParams.get("since");
  const sinceDate = since && !Number.isNaN(Date.parse(since)) ? new Date(since) : new Date(Date.now() - 90 * 86_400_000);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ledger_entries")
    .select("id, occurred_at, ref, type, party, category, item, qty, amount_mur, vat_mur, method, status, lines, source, created_at")
    .eq("shop_id", shop.id)
    .gte("occurred_at", sinceDate.toISOString())
    .order("occurred_at", { ascending: false })
    .limit(1000);
  if (error) {
    // table not created yet → behave like "no server entries" so the dashboard keeps working
    if (error.code === "42P01" || error.code === "PGRST205") return ok({ entries: [], setup: false });
    return fail(500, "loadFailed");
  }
  return ok({
    entries: (data ?? []).map((e) => ({
      id: e.id, date: e.occurred_at, ref: e.ref, type: e.type, party: e.party, category: e.category, item: e.item,
      qty: Number(e.qty), amount: Number(e.amount_mur), vat: Number(e.vat_mur), method: e.method, status: e.status,
      lines: e.lines, source: e.source,
    })),
  });
}
