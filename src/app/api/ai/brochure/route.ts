import type { NextRequest } from "next/server";
import { z } from "zod";

import {
  buildDeepSeekHeaders,
  buildReasoningParams,
  getDeepSeekConfig,
} from "@/lib/ai/deepseek-client";
import { fail, ok } from "@/lib/api";

const requestSchema = z.object({
  image: z
    .string()
    .startsWith("data:image/")
    .max(4_500_000)
    .optional(),
  ocrText: z.string().max(12_000).optional(),
  fileName: z.string().max(200).optional(),
  shopCategory: z.string().max(120).optional(),
  lang: z.enum(["en", "fr", "mfe"]).default("en"),
});

const extractedItemSchema = z.object({
  name: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(60).catch("Products"),
  priceMur: z.number().nonnegative().max(50_000_000).catch(0),
  stock: z.number().int().nonnegative().max(99_999).catch(10),
});

const brochureResponseSchema = z.object({
  items: z.array(extractedItemSchema).max(60),
});

const LANG_NAMES: Record<"en" | "fr" | "mfe", string> = {
  en: "English",
  fr: "French",
  mfe: "Mauritian Kreol (Kreol Morisien)",
};

function extractJsonObject(raw: string): unknown {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start > -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("invalid_json");
  }
}

/**
 * Fallback parser for OCR/PDF brochure lines when AI is unavailable:
 * matches lines like "Chocolate Fudge Cake - Rs 950" or "Croissant box (6) 480"
 */
function parseBrochureTextFallback(
  rawText: string,
  defaultCategory = "Products",
): Array<z.infer<typeof extractedItemSchema>> {
  const results: Array<z.infer<typeof extractedItemSchema>> = [];
  const seen = new Set<string>();
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length >= 3);

  const ignoreRe =
    /^(invoice|subtotal|sub-total|grand total|total|vat|tva|tel|phone|whatsapp|address|date|thank you|www\.|http|brn\b)/i;

  for (const line of lines) {
    if (ignoreRe.test(line)) continue;

    // Match price in Rs / MUR or trailing price number
    const priceMatch =
      line.match(/(?:rs\.?|mur)\s*(\d[\d, ]*(?:\.\d{1,2})?)/i) ||
      line.match(/[-–—:·.]+\s*(\d{2,6}(?:[.,]\d{2})?)\s*(?:rs|mur)?$/i) ||
      line.match(/^(.+?)\s+(\d{2,6}(?:\.\d{2})?)$/);

    if (!priceMatch) continue;
    const rawNum = priceMatch[priceMatch.length - 1]
      .replace(/[, ]/g, "")
      .trim();
    const price = Math.round(Number.parseFloat(rawNum));
    if (!Number.isFinite(price) || price <= 0 || price > 5_000_000) continue;

    let name = line
      .slice(0, priceMatch.index ?? line.length)
      .replace(/^[\d#•*.\-–—)\s]+/, "")
      .replace(/[-–—:·.\s]+$/, "")
      .trim();

    if (priceMatch.length === 3 && priceMatch[1] && name.length < 2) {
      name = priceMatch[1].replace(/^[\d#•*.\-–—)\s]+/, "").trim();
    }

    if (name.length < 2 || ignoreRe.test(name)) continue;

    // Optional stock hint like "x12" or "qty 15"
    const qtyMatch = line.match(/\b(?:qty|stock|pcs|x)\s*:?\s*(\d{1,4})\b/i);
    const stock = qtyMatch ? Math.max(1, Number.parseInt(qtyMatch[1], 10)) : 10;

    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    results.push({
      name: name.slice(0, 100),
      category: defaultCategory,
      priceMur: price,
      stock,
    });
    if (results.length >= 40) break;
  }

  return results;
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

  const { image, ocrText, fileName, shopCategory, lang } = parsed.data;
  if (!image && !ocrText) {
    return fail(400, "missingInput");
  }

  const fallbackCat = shopCategory?.trim() || "Products";
  const cfg = getDeepSeekConfig();
  if (!cfg) {
    if (ocrText) {
      return ok({
        items: parseBrochureTextFallback(ocrText, fallbackCat),
        source: "ocr_fallback",
      });
    }
    return fail(422, "needsOcrFallback");
  }

  const { apiKey, baseUrl, model } = cfg;
  const langLabel = LANG_NAMES[lang];

  const systemPrompt = [
    "You are BizConnect Mauritius's AI catalog extractor for local Mauritian shops.",
    `Keep product names natural (preserve English/French/Kreol names from the brochure or menu, or use ${langLabel} if translating generic labels).`,
    "Extract EVERY distinct sellable product or menu item visible in the brochure, flyer, catalogue page, or handwritten/printed hardcopy price list.",
    "Ignore headers, phone numbers, addresses, totals, or decorative text.",
    "Return ONLY a valid JSON object with this exact shape:",
    '{ "items": [ { "name": "Product Name", "category": "Short Category", "priceMur": 450, "stock": 10 } ] }',
    "Rules:",
    '- "name": clean product title (include size/pack if listed, e.g. "Cupcakes (Box of 6)").',
    `- "category": short category label (e.g. "Cakes", "Drinks", "Clothing", "Electronics", "Groceries", or "${fallbackCat}").`,
    '- "priceMur": unit price in Mauritian Rupees (MUR / Rs) as a number (use 0 if no price is shown for that item).',
    '- "stock": integer stock quantity if written on the sheet (e.g. stock sheet / inventory list), otherwise default to 10.',
  ].join("\n");

  const contextHints = [
    fileName ? `Document filename: ${fileName}` : "",
    shopCategory ? `Shop category: ${shopCategory}` : "",
    ocrText ? `Extracted text from brochure / hardcopy:\n${ocrText}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  async function callAi(useVision: boolean) {
    const userContent =
      useVision && image
        ? [
            {
              type: "text",
              text:
                "Extract all products, categories, prices in MUR, and stock quantities from this brochure or hardcopy image into JSON." +
                (contextHints ? `\n\n${contextHints}` : ""),
            },
            {
              type: "image_url",
              image_url: { url: image },
            },
          ]
        : `Extract all products, categories, prices in MUR, and stock quantities from this brochure / hardcopy text into JSON:\n\n${contextHints}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 24_000);
    try {
      return await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: buildDeepSeekHeaders(apiKey),
        body: JSON.stringify({
          model,
          temperature: 0.15,
          max_tokens: 1800,
          ...buildReasoningParams(model, "low"),
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userContent },
          ],
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }
  }

  try {
    let response = await callAi(Boolean(image));

    if (!response.ok && image && !ocrText) {
      const errText = await response.text().catch(() => "");
      if (
        response.status === 400 ||
        response.status === 415 ||
        response.status === 422 ||
        /image|vision|multimodal|content/i.test(errText)
      ) {
        return fail(422, "needsOcrFallback");
      }
      return fail(502, "aiUpstreamError");
    }

    if (!response.ok && ocrText) {
      response = await callAi(false);
    }

    if (!response.ok) {
      if (ocrText) {
        return ok({
          items: parseBrochureTextFallback(ocrText, fallbackCat),
          source: "ocr_fallback",
        });
      }
      return fail(502, "aiUpstreamError");
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = payload.choices?.[0]?.message?.content ?? "";
    const jsonObj = extractJsonObject(rawContent);
    const validated = brochureResponseSchema.safeParse(jsonObj);
    if (!validated.success) {
      if (ocrText) {
        return ok({
          items: parseBrochureTextFallback(ocrText, fallbackCat),
          source: "ocr_fallback",
        });
      }
      return fail(502, "aiInvalidOutput");
    }

    return ok({ items: validated.data.items, source: "ai" });
  } catch {
    if (ocrText) {
      return ok({
        items: parseBrochureTextFallback(ocrText, fallbackCat),
        source: "ocr_fallback",
      });
    }
    return fail(502, "aiUpstreamError");
  }
}
