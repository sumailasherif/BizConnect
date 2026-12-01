import type { NextRequest } from "next/server";
import { z } from "zod";

import { runBizConnectAgentJson } from "@/lib/ai/bizconnect-agent-runner";
import { fail, ok } from "@/lib/api";

const chatRequestSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  lang: z.enum(["en", "fr", "mfe"]).default("en"),
  location: z.string().max(120).optional(),
  sessionId: z.string().max(80).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(2000),
      }),
    )
    .max(10)
    .optional(),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "badRequest");
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, "validation");
  }

  const result = await runBizConnectAgentJson({
    message: parsed.data.message,
    history: parsed.data.history,
    sessionId: parsed.data.sessionId,
    context: {
      mode: "customer",
      lang: parsed.data.lang,
      location: parsed.data.location || "Mauritius",
    },
  });

  return ok(result);
}
