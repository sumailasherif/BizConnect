import type { NextRequest } from "next/server";
import { z } from "zod";

import {
  createBizConnectAgentStream,
  runBizConnectAgentJson,
} from "@/lib/ai/bizconnect-agent-runner";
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
          type: z.string().max(40).optional(),
        })
        .passthrough()
        .optional(),
      metrics: z.record(z.string(), z.coerce.number().catch(0)).optional(),
      /** Enabled by default; only withheld if owner explicitly sets shareNumbers: false. */
      shareNumbers: z.boolean().optional(),
      playbookId: z.string().max(60).optional(),
      overdueInvoices: z
        .array(
          z.object({
            ref: z.string().catch(""),
            party: z.string().catch("Client"),
            amount: z.coerce.number().catch(0),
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
            name: z.string().catch("Item"),
            price: z.coerce.number().catch(0),
            stock: z.coerce.number().optional(),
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
            title: z.string().catch("Listing"),
            price: z.coerce.number().catch(0),
            orig: z.coerce.number().optional(),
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
  // Only withhold business numbers when the owner explicitly opted out (`shareNumbers === false`).
  if (data.context?.mode === "business" && data.context.shareNumbers === false) {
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
    context: data.context as Parameters<typeof runBizConnectAgentJson>[0]["context"],
  };

  if (data.stream) {
    const stream = createBizConnectAgentStream(normalizedOptions);
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  }

  const result = await runBizConnectAgentJson(normalizedOptions);
  return ok(result);
}
