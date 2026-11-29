import type { NextRequest } from "next/server";
import { z } from "zod";

import { fail, ok } from "@/lib/api";
import { getServerEnv, type ServerEnv } from "@/lib/env.server";

const requestSchema = z.object({
  title: z.string().trim().min(2).max(120),
  category: z
    .enum(["phones", "laptops", "audio", "watches", "fashion", "vehicles"])
    .default("phones"),
  condition: z
    .enum(["Brand New", "Like New", "Gently Used", "Fair"])
    .default("Like New"),
  askingPrice: z.number().positive().max(50_000_000).optional(),
});

const aiMarketSchema = z.object({
  marketMinMur: z.number().positive().max(50_000_000),
  marketAvgMur: z.number().positive().max(50_000_000),
  marketMaxMur: z.number().positive().max(50_000_000),
  marketNote: z.string().trim().max(180).optional(),
});

type MarketRef = {
  pattern: RegExp;
  min: number;
  avg: number;
  max: number;
  note: string;
};

// Mauritius market reference ranges (MUR) for popular resell items
const MAURITIUS_MARKET_REFS: MarketRef[] = [
  { pattern: /iphone\s*16\s*pro\s*max/i, min: 56000, avg: 64000, max: 72000, note: "Mauritius retail/resale market for iPhone 16 Pro Max" },
  { pattern: /iphone\s*16\s*pro/i, min: 48000, avg: 55000, max: 62000, note: "Mauritius retail/resale market for iPhone 16 Pro" },
  { pattern: /iphone\s*16/i, min: 36000, avg: 42000, max: 48000, note: "Mauritius market range for iPhone 16" },
  { pattern: /iphone\s*15\s*pro\s*max/i, min: 44000, avg: 51000, max: 58000, note: "Mauritius market range for iPhone 15 Pro Max" },
  { pattern: /iphone\s*15\s*pro/i, min: 38000, avg: 44000, max: 50000, note: "Mauritius market range for iPhone 15 Pro" },
  { pattern: /iphone\s*15/i, min: 29000, avg: 34500, max: 39500, note: "Mauritius market range for iPhone 15" },
  { pattern: /iphone\s*14\s*pro\s*max/i, min: 35000, avg: 41000, max: 47000, note: "Mauritius market range for iPhone 14 Pro Max" },
  { pattern: /iphone\s*14\s*pro/i, min: 31000, avg: 36500, max: 42000, note: "Mauritius market range for iPhone 14 Pro" },
  { pattern: /iphone\s*14/i, min: 23000, avg: 27500, max: 32000, note: "Mauritius market range for iPhone 14" },
  { pattern: /iphone\s*13\s*pro\s*max/i, min: 29000, avg: 35000, max: 41000, note: "Mauritius market range for iPhone 13 Pro Max" },
  { pattern: /iphone\s*13\s*pro/i, min: 28000, avg: 35000, max: 40000, note: "Mauritius market range for iPhone 13 Pro" },
  { pattern: /iphone\s*13/i, min: 19500, avg: 24000, max: 28500, note: "Mauritius market range for iPhone 13" },
  { pattern: /iphone\s*12\s*pro/i, min: 20000, avg: 24500, max: 29000, note: "Mauritius market range for iPhone 12 Pro" },
  { pattern: /iphone\s*12/i, min: 14500, avg: 18500, max: 22500, note: "Mauritius market range for iPhone 12" },
  { pattern: /iphone\s*11/i, min: 10500, avg: 13800, max: 17000, note: "Mauritius market range for iPhone 11" },
  { pattern: /galaxy\s*s24\s*ultra/i, min: 42000, avg: 49500, max: 56000, note: "Mauritius market range for Galaxy S24 Ultra" },
  { pattern: /galaxy\s*s24/i, min: 29000, avg: 35000, max: 40000, note: "Mauritius market range for Galaxy S24" },
  { pattern: /galaxy\s*s23/i, min: 22000, avg: 27000, max: 32000, note: "Mauritius market range for Galaxy S23" },
  { pattern: /galaxy\s*s22/i, min: 15500, avg: 19500, max: 24000, note: "Mauritius market range for Galaxy S22" },
  { pattern: /pixel\s*8/i, min: 22000, avg: 26500, max: 31000, note: "Mauritius market range for Google Pixel 8" },
  { pattern: /pixel\s*7/i, min: 15000, avg: 19000, max: 23000, note: "Mauritius market range for Google Pixel 7" },
  { pattern: /macbook\s*pro/i, min: 52000, avg: 68000, max: 88000, note: "Mauritius market range for MacBook Pro" },
  { pattern: /macbook\s*air/i, min: 34000, avg: 44000, max: 56000, note: "Mauritius market range for MacBook Air" },
  { pattern: /ipad\s*pro/i, min: 28000, avg: 36000, max: 45000, note: "Mauritius market range for iPad Pro" },
  { pattern: /ipad/i, min: 14000, avg: 19500, max: 25000, note: "Mauritius market range for iPad" },
  { pattern: /airpods\s*max/i, min: 18500, avg: 23500, max: 28000, note: "Mauritius retail/resale market for AirPods Max" },
  { pattern: /airpods\s*pro/i, min: 8500, avg: 11200, max: 13800, note: "Mauritius market range for AirPods Pro" },
  { pattern: /airpods/i, min: 5200, avg: 7500, max: 9500, note: "Mauritius market range for Apple AirPods" },
  { pattern: /longines|rolex|omega/i, min: 36000, avg: 48000, max: 65000, note: "Mauritius luxury watch market range" },
  { pattern: /jordan|dunk|nike/i, min: 5200, avg: 7200, max: 9800, note: "Mauritius authentic sneaker retail range" },
  { pattern: /yaris|swift|vitz|aqua/i, min: 480000, avg: 585000, max: 680000, note: "Mauritius used vehicle market range" },
];

const CATEGORY_FALLBACK: Record<string, { min: number; avg: number; max: number; note: string }> = {
  phones: { min: 14000, avg: 22000, max: 32000, note: "Typical Mauritius smartphone market range" },
  laptops: { min: 24000, avg: 38000, max: 55000, note: "Typical Mauritius laptop/tablet market range" },
  audio: { min: 4500, avg: 9500, max: 16500, note: "Typical Mauritius audio gear market range" },
  watches: { min: 8000, avg: 18000, max: 34000, note: "Typical Mauritius watch market range" },
  fashion: { min: 2500, avg: 5200, max: 8500, note: "Typical Mauritius branded fashion market range" },
  vehicles: { min: 350000, avg: 520000, max: 720000, note: "Typical Mauritius used vehicle market range" },
};

function heuristicMarketEstimate(title: string, category: string, condition: string) {
  const matched = MAURITIUS_MARKET_REFS.find((r) => r.pattern.test(title));
  const base = matched ?? CATEGORY_FALLBACK[category] ?? CATEGORY_FALLBACK.phones;
  const factor =
    condition === "Brand New"
      ? 1.08
      : condition === "Like New"
        ? 1
        : condition === "Gently Used"
          ? 0.9
          : 0.78;
  const round100 = (n: number) => Math.max(200, Math.round((n * factor) / 100) * 100);
  return {
    marketMinMur: round100(base.min),
    marketAvgMur: round100(base.avg),
    marketMaxMur: round100(base.max),
    marketNote: base.note,
  };
}

function extractJsonObject(raw: string): unknown {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start > -1 && end > start) {
    return JSON.parse(cleaned.slice(start, end + 1));
  }
  return JSON.parse(cleaned);
}

function buildComparison(
  title: string,
  est: { marketMinMur: number; marketAvgMur: number; marketMaxMur: number; marketNote?: string },
  askingPrice: number | undefined,
  source: "ai" | "reference",
) {
  const min = Math.min(est.marketMinMur, est.marketAvgMur, est.marketMaxMur);
  const max = Math.max(est.marketMinMur, est.marketAvgMur, est.marketMaxMur);
  const avg = Math.min(max, Math.max(min, est.marketAvgMur));
  const hasPrice = typeof askingPrice === "number" && Number.isFinite(askingPrice) && askingPrice > 0;
  const savingsMur = hasPrice ? Math.round(avg - askingPrice) : 0;
  const savingsPct = hasPrice && avg > 0 ? Math.round(((avg - askingPrice) / avg) * 100) : 0;
  const isCheaper = hasPrice && askingPrice < avg;

  let verdict = "Enter your asking price to compare against the real Mauritius market.";
  if (hasPrice) {
    if (askingPrice < min) {
      verdict = `${Math.abs(savingsPct)}% cheaper than the market average (below the Rs ${min.toLocaleString()}–Rs ${max.toLocaleString()} range)`;
    } else if (isCheaper) {
      verdict = `${savingsPct}% cheaper than the real market price (saves buyers Rs ${savingsMur.toLocaleString()})`;
    } else if (askingPrice <= max) {
      verdict = `Within the market range (Rs ${min.toLocaleString()}–Rs ${max.toLocaleString()}); drop under Rs ${avg.toLocaleString()} to show a deal badge`;
    } else {
      verdict = `Above the typical market range (Rs ${min.toLocaleString()}–Rs ${max.toLocaleString()})`;
    }
  }

  return {
    itemName: title,
    marketMinMur: min,
    marketAvgMur: avg,
    marketMaxMur: max,
    askingPrice: hasPrice ? askingPrice : null,
    savingsMur,
    savingsPct,
    isCheaper,
    verdict,
    marketNote: est.marketNote || "Mauritius real market estimate (MUR)",
    source,
  };
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "badRequest");
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "validation");
  }

  const { title, category, condition, askingPrice } = parsed.data;
  const fallback = heuristicMarketEstimate(title, category, condition);

  let env: ServerEnv | null = null;
  try {
    env = getServerEnv();
  } catch {
    env = null;
  }

  if (!env?.AI_API_KEY) {
    return ok({ market: buildComparison(title, fallback, askingPrice, "reference") });
  }

  const apiKey = env.AI_API_KEY;
  const baseUrl = env.AI_BASE_URL.replace(/\/$/, "");
  const model = env.AI_MODEL || "gpt-4o-mini";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        max_tokens: 220,
        messages: [
          {
            role: "system",
            content:
              "You estimate real-world Mauritian Rupee (MUR) market prices for retail/resale items. Return ONLY JSON with numeric keys marketMinMur, marketAvgMur, marketMaxMur (in MUR) and short string marketNote.",
          },
          {
            role: "user",
            content: `Item: "${title}" | Category: ${category} | Condition: ${condition}. Give the real Mauritius market value range in MUR.`,
          },
        ],
      }),
      signal: controller.signal,
    });

    if (res.ok) {
      const payload = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const raw = payload.choices?.[0]?.message?.content ?? "";
      const validated = aiMarketSchema.safeParse(extractJsonObject(raw));
      if (validated.success) {
        return ok({ market: buildComparison(title, validated.data, askingPrice, "ai") });
      }
    }
  } catch {
    // Fall back cleanly to reference market table
  } finally {
    clearTimeout(timeout);
  }

  return ok({ market: buildComparison(title, fallback, askingPrice, "reference") });
}
