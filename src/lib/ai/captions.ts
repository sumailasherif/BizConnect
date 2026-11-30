import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * The agent's caption-writing skill. It is read from disk at runtime, so
 * next.config.ts lists it in outputFileTracingIncludes for the deployed build.
 */
let skill: Promise<string> | null = null;

export function loadCaptionSkill(): Promise<string> {
  skill ??= readFile(
    path.join(process.cwd(), "src/lib/ai/skills/social-captions/SKILL.md"),
    "utf8",
  )
    .then((text) => text.replace(/^---[\s\S]*?\n---\s*/, "").trim())
    .catch((error) => {
      skill = null;
      console.error("Caption skill could not be read", error);
      return "";
    });
  return skill;
}

/** True when a chat message asks for something to post or advertise. */
export function wantsCaption(message: string): boolean {
  return /caption|\bpost\b|facebook|whats\s?app status|advert|\bpromo|publication|légende|annonce|publicit|poste\b|piblisite/i.test(
    message,
  );
}
