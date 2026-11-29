import type { NextRequest } from "next/server";
import { z } from "zod";

import { fail, ok } from "@/lib/api";
import { getServerEnv, type ServerEnv } from "@/lib/env.server";

const requestSchema = z.object({
  image: z
    .string()
    .startsWith("data:image/")
    .max(4_500_000)
    .optional(),
  ocrText: z.string().max(2500).optional(),
  fileName: z.string().max(200).optional(),
  lang: z.enum(["en", "fr", "mfe"]).default("en"),
  town: z.string().max(80).default("Port Louis"),
});

const aiListingSchema = z.object({
  title: z.string().trim().min(2).max(120),
  modelOptions: z.array(z.string().trim().min(2).max(80)).max(5).default([]),
  looksIdenticalNote: z.string().trim().max(180).optional(),
  category: z
    .enum(["phones", "laptops", "audio", "watches", "fashion", "vehicles"])
    .catch("phones"),
  condition: z
    .enum(["Brand New", "Like New", "Gently Used", "Fair"])
    .catch("Like New"),
  marketMinMur: z.number().positive().max(50_000_000).nullable().optional(),
  marketAvgMur: z.number().positive().max(50_000_000).nullable().optional(),
  marketMaxMur: z.number().positive().max(50_000_000).nullable().optional(),
  priceMur: z.number().positive().max(50_000_000).nullable().optional(),
  detectedSummary: z.string().trim().max(200).optional(),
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

  const { image, ocrText, fileName, lang, town } = parsed.data;
  if (!image && !ocrText) {
    return fail(400, "missingImage");
  }

  let env: ServerEnv;
  try {
    env = getServerEnv();
  } catch {
    return fail(503, "aiNotConfigured");
  }

  if (!env.AI_API_KEY) {
    return fail(503, "aiNotConfigured");
  }

  const apiKey = env.AI_API_KEY;
  const baseUrl = env.AI_BASE_URL.replace(/\/$/, "");
  const model = env.AI_MODEL || "gpt-4o-mini";
  const langLabel = LANG_NAMES[lang];

  const systemPrompt = [
    "You are Bazar Mauritius's AI product & phone identifier for local resellers.",
    `Respond in ${langLabel}.`,
    "Your ONLY job when scanning the photo is to identify the exact item/phone model name (plus lookalike options if phones look identical, and the real Mauritian market value range in MUR). Do NOT write a long sales description.",
    "Return ONLY a JSON object with these exact keys:",
    '- "title": the most likely exact model name ONLY (e.g. "iPhone 13 Pro", "Samsung Galaxy S23", "MacBook Air M2", max 65 chars).',
    '- "modelOptions": array of 2 to 4 identical-looking model names if the item is a phone or device whose visual design is shared across generations (e.g. ["iPhone 13 Pro", "iPhone 14 Pro", "iPhone 15 Pro", "iPhone 12 Pro"] or ["iPhone 13", "iPhone 14", "iPhone 15"]). Include "title" as the first option. Return [] only if there is zero ambiguity.',
    '- "looksIdenticalNote": short 1-sentence note explaining why options are shown (e.g. "Triple-camera iPhone Pro models look nearly identical — tick the exact one you have.").',
    '- "category": one of ["phones", "laptops", "audio", "watches", "fashion", "vehicles"].',
    '- "condition": one of ["Brand New", "Like New", "Gently Used", "Fair"] based on visible wear/packaging.',
    '- "marketMinMur": realistic minimum Mauritius market price in MUR (number or null).',
    '- "marketAvgMur": realistic typical Mauritius retail/market value in MUR (number or null).',
    '- "marketMaxMur": realistic maximum Mauritius market price in MUR (number or null).',
    '- "priceMur": number in Mauritian Rupees ONLY if a price tag/text is explicitly visible in the photo, otherwise null.',
    '- "detectedSummary": short 1-sentence note of what you saw in the photo.',
  ].join("\n");

  const contextHints = [
    fileName ? `Filename hint: ${fileName}` : "",
    ocrText ? `Text detected on item/packaging: ${ocrText}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  async function callChatCompletion(useVision: boolean) {
    const userContent =
      useVision && image
        ? [
            {
              type: "text",
              text:
                "Read this item photo and generate the JSON listing draft." +
                (contextHints ? `\n${contextHints}` : ""),
            },
            {
              type: "image_url",
              image_url: { url: image },
            },
          ]
        : `Generate the JSON listing draft from these item clues:\n${contextHints || "Pre-loved item listed in Mauritius"}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 22_000);
    try {
      return await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          max_tokens: 550,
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
    let response = await callChatCompletion(Boolean(image));

    // If the configured model is text-only and rejects image_url, either ask client for OCR or use provided OCR/filename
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
      response = await callChatCompletion(false);
    }

    if (!response.ok) {
      return fail(502, "aiUpstreamError");
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = payload.choices?.[0]?.message?.content ?? "";
    const jsonObj = extractJsonObject(rawContent);
    const validated = aiListingSchema.safeParse(jsonObj);
    if (!validated.success) {
      return fail(502, "aiInvalidOutput");
    }

    return ok({ listing: validated.data });
  } catch {
    return fail(502, "aiUpstreamError");
  }
}
