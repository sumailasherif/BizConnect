import "server-only";

/**
 * Speech-to-text for voice notes. Any OpenAI-compatible /audio/transcriptions endpoint works:
 *   Groq (fast, cheap):  STT_BASE_URL=https://api.groq.com/openai/v1   STT_MODEL=whisper-large-v3
 *   OpenAI:              STT_BASE_URL=https://api.openai.com/v1        STT_MODEL=gpt-4o-mini-transcribe
 * With no STT_API_KEY, returns null and the bot asks the merchant to type the sale instead.
 */
export function sttConfigured(): boolean {
  return Boolean(process.env.STT_API_KEY?.trim());
}

// The prompt nudges Whisper towards Mauritian words and how prices are said.
const VOCAB_HINT =
  "Vente dans une boutique à Maurice. Kreol Morisien, français, English. Exemples: enn gato pima, de kafe, trwa dholl puri, samoussa, farata, Rs 380, roupi, MCB Juice, Blink, kas, kredi, pa ankor peye.";

export async function transcribe(audio: ArrayBuffer, mime: string): Promise<string | null> {
  const key = process.env.STT_API_KEY?.trim();
  if (!key) return null;
  const base = (process.env.STT_BASE_URL?.trim() || "https://api.groq.com/openai/v1").replace(/\/$/, "");
  const model = process.env.STT_MODEL?.trim() || "whisper-large-v3";
  const ext = mime.includes("ogg") ? "ogg" : mime.includes("mpeg") ? "mp3" : mime.includes("mp4") || mime.includes("m4a") ? "m4a" : mime.includes("webm") ? "webm" : "ogg";
  const form = new FormData();
  form.append("file", new Blob([audio], { type: mime.split(";")[0] }), `note.${ext}`);
  form.append("model", model);
  form.append("prompt", VOCAB_HINT);
  form.append("temperature", "0");
  form.append("response_format", "json");
  try {
    const res = await fetch(`${base}/audio/transcriptions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}` },
      body: form,
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok) {
      console.error("[stt] failed", res.status, (await res.text()).slice(0, 200));
      return null;
    }
    const data = (await res.json()) as { text?: string };
    return data.text?.trim() || null;
  } catch (err) {
    console.error("[stt] crashed", err instanceof Error ? err.message : err);
    return null;
  }
}
