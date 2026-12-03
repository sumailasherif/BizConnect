/**
 * Sale draft: the shared "brain" used by WhatsApp (and later the in-app 🎙 button).
 *
 *   text (typed, or transcribed from a voice note)
 *     → rulebook parse (normalize.ts)            — always available, no keys needed
 *     → optional AI parse (if AI_API_KEY is set)  — only when the rulebook isn't sure
 *     → match items to the shop's real products, compute totals, flag problems
 *     → a DRAFT the merchant must confirm. Nothing is written to the ledger here.
 */
import {
  SALE_WORDS,
  canonicalWords,
  cleanText,
  detectPayment,
  numberWord,
  removePaymentWords,
  type PaymentMethod,
} from "@/lib/sales/normalize";

export type CatalogueItem = { id: string; name: string; priceMur: number; stock: number | null; lowStockAlert: number };

export type DraftLine = {
  spoken: string;             // what the merchant said for this item
  productId: string | null;   // matched product, or null for a one-off / unknown item
  name: string;               // product name (or the spoken words if unknown)
  qty: number;
  unitPriceMur: number | null;
  lineTotalMur: number | null;
  match: "exact" | "close" | "unknown";
};

export type SaleDraft = {
  lines: DraftLine[];
  spokenTotalMur: number | null;   // the amount the merchant said, if any
  computedTotalMur: number | null; // sum of the lines, if every line has a price
  totalMur: number | null;         // what will be recorded
  method: PaymentMethod;
  status: "paid" | "unpaid";
  flags: string[];                 // reasons to double-check, e.g. "total_mismatch", "unknown_item", "no_price"
  parsedBy: "rules" | "ai";
};

/* ---------------- fuzzy matching against the shop's products ---------------- */

function bigrams(s: string): Map<string, number> {
  const m = new Map<string, number>();
  const t = ` ${s} `;
  for (let i = 0; i < t.length - 1; i++) { const g = t.slice(i, i + 2); m.set(g, (m.get(g) ?? 0) + 1); }
  return m;
}
/** Dice similarity (0..1) of two strings' character pairs. */
export function similarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const A = bigrams(a), B = bigrams(b);
  let overlap = 0, total = 0;
  A.forEach((n, g) => { overlap += Math.min(n, B.get(g) ?? 0); total += n; });
  B.forEach((n) => { total += n; });
  return (2 * overlap) / total;
}
/** How a spoken item name is stored as a learned alias ("Ti kafe" → "ti cafe"). */
export const aliasKey = (s: string) => canonicalWords(s).join(" ");
const key = aliasKey;

export function matchProduct(spoken: string, catalogue: CatalogueItem[], aliases: Record<string, string> = {}): { item: CatalogueItem | null; score: number } {
  const k = key(spoken);
  if (aliases[k]) {
    const hit = catalogue.find((c) => c.id === aliases[k]);
    if (hit) return { item: hit, score: 1 };
  }
  let best: CatalogueItem | null = null, bestScore = 0;
  for (const c of catalogue) {
    const ck = key(c.name);
    let sc = similarity(k, ck);
    // every spoken word appears in the product name ("panini" → "Chicken panini")
    const words = k.split(" ").filter((w) => w.length > 2);
    if (words.length && words.every((w) => ck.includes(w))) sc = Math.max(sc, 0.86);
    if (sc > bestScore) { bestScore = sc; best = c; }
  }
  return { item: bestScore >= 0.5 ? best : null, score: bestScore };
}

/* ---------------- rulebook parser ---------------- */

type RawLine = { qty: number | null; words: string[]; price: number | null };

/** "de kafe ek enn panini 380 roupi" → lines + total, without AI. */
export function parseWithRules(text: string): { lines: RawLine[]; total: number | null } {
  const t = removePaymentWords(text);
  const all = cleanText(t).split(" ").filter(Boolean);
  // drop the opening "Sold / Vendu / Mo finn vann …" words
  let start = 0;
  while (start < all.length && SALE_WORDS.has(all[start]!) && !(all[start] === "a" && /^\d/.test(all[start + 1] ?? ""))) start++;
  const raw = all.slice(start);
  // Mark tokens: numbers (digits or number words at the start of an item), money words, joiners, words.
  type Tk = { k: "num" | "money" | "join" | "word"; v: string; n?: number };
  const tks: Tk[] = raw.map((w) => {
    if (/^\d+(\.\d+)?$/.test(w)) return { k: "num", v: w, n: Number(w) };
    if (["rs", "roupi", "rupees", "rupee", "rupi", "mur", "roupies"].includes(w)) return { k: "money", v: w };
    if (["ek", "et", "and", "plus", "&", "+"].includes(w)) return { k: "join", v: w };
    return { k: "word", v: w };
  });
  // number words count as quantities only where an item is expected (start of a line)
  const lines: RawLine[] = [];
  let cur: RawLine = { qty: null, words: [], price: null };
  let total: number | null = null;
  const push = () => { if (cur.words.length) lines.push(cur); cur = { qty: null, words: [], price: null }; };
  for (let i = 0; i < tks.length; i++) {
    const tk = tks[i]!, next = tks[i + 1], prev = tks[i - 1];
    if (tk.k === "join") { push(); continue; }
    if (tk.k === "money") continue;
    const nw = tk.k === "word" && cur.words.length === 0 && cur.qty === null ? numberWord(tk.v) : null;
    if (tk.k === "num" || nw !== null) {
      const n = tk.k === "num" ? tk.n! : nw!;
      const isMoney = next?.k === "money" || prev?.k === "money";
      if (!isMoney && cur.words.length === 0 && cur.qty === null && next && next.k === "word") { cur.qty = n; continue; }
      if (!isMoney && cur.words.length > 0 && next && next.k === "word" && numberWord(next.v) === null) { push(); cur.qty = n; continue; }
      if (cur.words.length > 0 && cur.price === null) { cur.price = n; continue; }
      total = n; // a number after everything else: the total
      continue;
    }
    cur.words.push(tk.v);
  }
  push();
  // With several items, a single price on the LAST item is really the total ("de kafe ek enn panini 380").
  if (lines.length > 1 && total === null) {
    const priced = lines.filter((l) => l.price !== null);
    if (priced.length === 1 && priced[0] === lines[lines.length - 1]) { total = priced[0]!.price; priced[0]!.price = null; }
  }
  return { lines, total };
}

/* ---------------- optional AI parser (only if the rulebook isn't sure) ---------------- */

export type AiParse = (text: string, productNames: string[]) => Promise<{ lines: RawLine[]; total: number | null } | null>;

/* ---------------- build the draft ---------------- */

export async function buildSaleDraft(
  text: string,
  catalogue: CatalogueItem[],
  opts: { aliases?: Record<string, string>; ai?: AiParse | null } = {},
): Promise<SaleDraft> {
  const method = detectPayment(text) ?? "cash";
  let parsed = parseWithRules(text);
  let parsedBy: SaleDraft["parsedBy"] = "rules";

  const unsure = (p: typeof parsed) => !p.lines.length || p.lines.some((l) => !matchProduct(l.words.join(" "), catalogue, opts.aliases).item && l.price === null);
  if (opts.ai && unsure(parsed)) {
    try {
      const ai = await opts.ai(text, catalogue.map((c) => c.name));
      if (ai && ai.lines.length) { parsed = ai; parsedBy = "ai"; }
    } catch { /* keep the rulebook result */ }
  }

  const flags: string[] = [];
  const lines: DraftLine[] = parsed.lines.map((l) => {
    const spoken = l.words.join(" ");
    const qty = l.qty && l.qty > 0 ? l.qty : 1;
    const { item, score } = matchProduct(spoken, catalogue, opts.aliases);
    const unit = item ? item.priceMur : l.price !== null ? l.price / qty : null;
    const lineTotal = l.price !== null ? l.price : unit !== null ? Math.round(unit * qty * 100) / 100 : null;
    const match: DraftLine["match"] = item ? (score >= 0.85 ? "exact" : "close") : "unknown";
    if (match === "unknown") flags.push("unknown_item");
    if (match === "close") flags.push("check_item");
    if (item && l.price !== null && Math.abs(l.price - item.priceMur * qty) > 0.5) flags.push("line_price_differs");
    if (item && item.stock !== null && item.stock - qty < 0) flags.push("not_enough_stock");
    return { spoken, productId: item?.id ?? null, name: item?.name ?? spoken, qty, unitPriceMur: unit, lineTotalMur: lineTotal, match };
  });

  const computed = lines.every((l) => l.lineTotalMur !== null) && lines.length
    ? Math.round(lines.reduce((s, l) => s + (l.lineTotalMur ?? 0), 0) * 100) / 100
    : null;
  const spoken = parsed.total;
  if (spoken !== null && computed !== null && Math.abs(spoken - computed) > 0.5) flags.push("total_mismatch");
  const total = spoken ?? computed;
  if (total === null) flags.push("no_price");
  if (!lines.length) flags.push("no_items");

  return {
    lines,
    spokenTotalMur: spoken,
    computedTotalMur: computed,
    totalMur: total,
    method,
    status: method === "unpaid" ? "unpaid" : "paid",
    flags: Array.from(new Set(flags)),
    parsedBy,
  };
}

/** VAT included in a price at 15% (Mauritius standard rate): price × 15/115. */
export function vatIncluded(totalMur: number, rate = 0.15): number {
  return Math.round((totalMur * rate) / (1 + rate) * 100) / 100;
}
