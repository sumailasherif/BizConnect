import type { NextRequest } from "next/server";
import { z } from "zod";

import { fail, ok } from "@/lib/api";
import { evaluateTiKonsey } from "@/utils/evaluateTiKonsey";

const schema = z.object({
  lang: z.enum(["en", "fr", "mfe"]).default("en"),
  metrics: z.record(
    z.string().max(60),
    z.union([z.number(), z.string().max(20), z.boolean(), z.null()]),
  ),
});

/** Plain rules on the numbers sent: nothing is stored, logged or passed to an AI provider. */
export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400, "validation");
  return ok({ tips: evaluateTiKonsey(parsed.data.metrics, parsed.data.lang) });
}
