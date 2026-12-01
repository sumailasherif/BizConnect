import type { NextRequest } from "next/server";
import { z } from "zod";

import { runBizConnectAgentJson } from "@/lib/ai/bizconnect-agent-runner";
import { fail, ok } from "@/lib/api";

const requestSchema = z.object({
  question: z.string().trim().min(1).max(800),
  lang: z.enum(["en", "fr", "mfe"]).default("en"),
  sessionId: z.string().max(80).optional(),
  business: z
    .object({
      name: z.string().max(120).default("My Shop"),
      place: z.string().max(120).default("Mauritius"),
    })
    .default({ name: "My Shop", place: "Mauritius" }),
  metrics: z
    .object({
      revenueMur: z.number().default(0),
      expensesMur: z.number().default(0),
      netProfitMur: z.number().default(0),
      marginPct: z.number().default(0),
      vatDueMur: z.number().default(0),
      invoiceCount: z.number().default(0),
      pendingOrders: z.number().default(0),
      awaitingPickup: z.number().default(0),
      goalPct: z.number().default(0),
    })
    .optional(),
  overdueInvoices: z
    .array(
      z.object({
        ref: z.string(),
        party: z.string(),
        amount: z.number(),
        date: z.string().optional(),
      }),
    )
    .max(20)
    .default([]),
  products: z
    .array(
      z.object({
        id: z.union([z.string(), z.number()]).optional(),
        name: z.string(),
        price: z.number(),
        stock: z.number().optional(),
        category: z.string().optional(),
      }),
    )
    .max(50)
    .optional(),
  bookingsCount: z.number().default(0),
});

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

  const input = parsed.data;
  const result = await runBizConnectAgentJson({
    message: input.question,
    sessionId: input.sessionId,
    context: {
      mode: "business",
      lang: input.lang,
      shareNumbers: true,
      location: input.business.place,
      business: input.business,
      metrics: input.metrics,
      overdueInvoices: input.overdueInvoices,
      products: input.products,
    },
  });

  return ok({
    reply: result.reply,
    whatsappDraft: result.whatsappDraft,
    toolsUsed: result.toolsUsed,
    shopLinks: result.shopLinks,
    model: result.model,
    source: result.source,
  });
}
