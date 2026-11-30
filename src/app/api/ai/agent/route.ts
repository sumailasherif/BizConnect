import type { NextRequest } from "next/server";
import { z } from "zod";

import {
  createBazarAgentStream,
  runBazarAgentJson,
} from "@/lib/ai/bazar-agent-runner";
import { fail, ok } from "@/lib/api";

const agentRequestSchema = z.object({
  message: z.string().trim().min(1).max(1200),
  stream: z.boolean().default(true),
  sessionId: z.string().max(80).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(2500),
      }),
    )
    .max(12)
    .optional(),
  context: z
    .object({
      mode: z.enum(["customer", "business"]).optional(),
      lang: z.enum(["en", "fr", "mfe"]).optional(),
      location: z.string().max(120).optional(),
      business: z
        .object({
          name: z.string().max(120).optional(),
          place: z.string().max(120).optional(),
          openNow: z.boolean().optional(),
        })
        .optional(),
      metrics: z.record(z.string(), z.number()).optional(),
      /** Owner switched on "let Koudeme read my shop numbers" (off by default). */
      shareNumbers: z.boolean().optional(),
      playbookId: z.string().max(60).optional(),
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
        .optional(),
      ledgerEntries: z.array(z.record(z.string(), z.unknown())).max(30).optional(),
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
      orders: z.array(z.record(z.string(), z.unknown())).max(25).optional(),
      bookings: z.array(z.record(z.string(), z.unknown())).max(25).optional(),
      resellAds: z
        .array(
          z.object({
            title: z.string(),
            price: z.number(),
            orig: z.number().optional(),
            cat: z.string().optional(),
            town: z.string().optional(),
            cond: z.string().optional(),
          }),
        )
        .max(30)
        .optional(),
    })
    .optional(),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "badRequest");
  }

  const parsed = agentRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "validation");
  }

  const data = parsed.data;
  // Business numbers only reach the AI when the owner opted in, whatever the browser sent.
  if (data.context?.mode === "business" && data.context.shareNumbers !== true) {
    delete data.context.metrics;
    delete data.context.overdueInvoices;
    delete data.context.ledgerEntries;
    delete data.context.products;
    delete data.context.orders;
    delete data.context.bookings;
  }
  const normalizedOptions = {
    message: data.message,
    history: data.history,
    sessionId: data.sessionId,
    context: data.context as Parameters<typeof runBazarAgentJson>[0]["context"],
  };

  if (data.stream) {
    const stream = createBazarAgentStream(normalizedOptions);
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  }

  const result = await runBazarAgentJson(normalizedOptions);
  return ok(result);
}
