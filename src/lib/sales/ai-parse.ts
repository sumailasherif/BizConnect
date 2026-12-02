import "server-only";

import { callDeepSeekCompletion, getDeepSeekConfig } from "@/lib/ai/deepseek-client";
import type { AiParse } from "@/lib/sales/draft";

/**
 * Optional second opinion from the AI, used only when the rulebook couldn't match an item.
 * The AI only EXTRACTS (items, quantities, prices). Matching, totals, stock and VAT are still
 * done by our own code, so the AI can never invent a price or write to the ledger.
 */
export function getAiParser(): AiParse | null {
  if (!getDeepSeekConfig()) return null;
  return async (text, productNames) => {
    const res = await callDeepSeekCompletion({
      temperature: 0,
      maxTokens: 600,
      timeoutMs: 12_000,
      reasoningEffort: "none",
      messages: [
        {
          role: "system",
          content:
            "You extract a shop sale from a short message in Kreol Morisien, French or English. " +
            "Reply with JSON only: {\"lines\":[{\"qty\":number,\"item\":string,\"price\":number|null}],\"total\":number|null}. " +
            "Use the shop's product names when one clearly fits. 'price' is the price said for that line (not unit price), else null. " +
            "'total' is the overall amount said, else null. Ignore payment words (cash, kas, MCB Juice, Blink, card, kredi). " +
            "Kreol numbers: enn=1 de=2 trwa=3 kat=4 sink=5 sis=6 set=7 wit=8 nef=9 dis=10. 'ek' means 'and'. Never invent items.",
        },
        { role: "user", content: `Products: ${productNames.slice(0, 200).join(" | ")}\nMessage: ${text.slice(0, 600)}` },
      ],
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const raw = data.choices?.[0]?.message?.content ?? "";
    const json = raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1);
    if (!json) return null;
    const out = JSON.parse(json) as { lines?: Array<{ qty?: unknown; item?: unknown; price?: unknown }>; total?: unknown };
    const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 10_000_000 ? v : null);
    const lines = (out.lines ?? [])
      .filter((l) => typeof l.item === "string" && l.item.trim())
      .slice(0, 30)
      .map((l) => ({ qty: num(l.qty), words: String(l.item).trim().slice(0, 80).split(/\s+/), price: num(l.price) }));
    return { lines, total: num(out.total) };
  };
}
