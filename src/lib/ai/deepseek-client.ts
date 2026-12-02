import "server-only";

import { randomUUID } from "node:crypto";

import { getServerEnv } from "@/lib/env.server";

export type ChatRole = "system" | "user" | "assistant" | "tool";

export interface ToolCall {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
}

export interface ChatMessage {
  role: ChatRole;
  content: string | Array<Record<string, unknown>> | null;
  reasoning_content?: string;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  name?: string;
}

export interface DeepSeekConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
  proModel: string;
}

/**
 * Resolves the configured DeepSeek / OpenAI-compatible endpoint.
 * Automatically upgrades legacy `opencode.ai/inference/openai/v1` to
 * `opencode.ai/inference/go/openai/v1` when an OpenCode Go key (`oc_sk...`) is configured.
 */
export function getDeepSeekConfig(): DeepSeekConfig | null {
  try {
    const env = getServerEnv();
    if (!env.AI_API_KEY) return null;

    let baseUrl = env.AI_BASE_URL.replace(/\/$/, "");
    if (
      baseUrl === "https://opencode.ai/inference/openai/v1" &&
      env.AI_API_KEY.startsWith("oc_sk")
    ) {
      baseUrl = "https://opencode.ai/inference/go/openai/v1";
    }

    const model = env.AI_MODEL || "glm-5.3-flash";
    const proModel = env.AI_PRO_MODEL || "kimi-k3.1-pro";

    return {
      baseUrl,
      apiKey: env.AI_API_KEY,
      model,
      proModel,
    };
  } catch {
    return null;
  }
}

/**
 * Builds documented headers for DeepSeek / OpenCode Go requests.
 * Per https://opencode.ai/v2/docs/console/go/#where-can-i-use-it:
 * - Self-identifies honestly as `bizconnect-mauritius-agent/1.0`
 * - Passes a stable per-conversation `x-opencode-session` ID for routing & prompt caching
 */
export function buildDeepSeekHeaders(
  apiKey: string,
  sessionId?: string,
): Record<string, string> {
  const cleanSession =
    sessionId && /^[a-zA-Z0-9_-]{6,80}$/.test(sessionId)
      ? sessionId
      : `bizconnect-${randomUUID()}`;

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
    "User-Agent": "bizconnect-mauritius-agent/1.0",
    "x-opencode-session": cleanSession,
  };
}

export type ReasoningEffort = "none" | "low" | "medium" | "high";

export function buildReasoningParams(
  model: string,
  effort: ReasoningEffort = "none",
): Record<string, unknown> {
  // Tencent Hy4 family natively supports ["none", "high"]
  if (/^hy4/i.test(model)) {
    return { reasoning_effort: effort === "none" || effort === "low" ? "none" : "high" };
  }
  // Hy3 supports ["none", "low", "high"]
  if (/^hy3/i.test(model)) {
    return { reasoning_effort: effort === "medium" ? "low" : effort };
  }
  // GLM-5.3 Flash & DeepSeek V4.1 Flash support "none" for instant real-time responses
  if (/glm-5\.3|deepseek-v4\.1-flash/i.test(model)) {
    return { reasoning_effort: effort === "medium" ? "low" : effort };
  }
  // Kimi K3.1 Pro supports ["low", "high", "max"]
  if (/kimi-k3\.1-pro/i.test(model)) {
    return { reasoning_effort: effort === "none" ? "low" : effort === "medium" ? "low" : effort };
  }
  if (/deepseek-v4-pro|kimi-k3$/i.test(model)) {
    return { reasoning_effort: "high" };
  }
  return {};
}

export async function callDeepSeekCompletion(options: {
  messages: ChatMessage[];
  tools?: Array<Record<string, unknown>>;
  toolChoice?: "auto" | "none" | "required";
  temperature?: number;
  maxTokens?: number;
  sessionId?: string;
  timeoutMs?: number;
  useProModel?: boolean;
  reasoningEffort?: ReasoningEffort;
  stream?: boolean;
}): Promise<Response> {
  const cfg = getDeepSeekConfig();
  if (!cfg) {
    throw new Error("ai_not_configured");
  }

  const chosenModel = options.useProModel ? cfg.proModel : cfg.model;
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? (options.stream ? 20_000 : 15_000),
  );

  // Default to `none` on deepseek-v4.1-flash (~1.2s TTFT vs ~15s with hidden CoT).
  // When hidden reasoning IS enabled, keep >= 4096 max_tokens so reasoning_content never truncates content to "".
  const effort: ReasoningEffort =
    options.reasoningEffort ?? (options.useProModel ? "medium" : "none");
  // Some models cannot switch reasoning off (glm-5.3 / kimi-k3.1 turn "none" into "low"),
  // so decide the token floor from the effort actually SENT, not the one asked for.
  // Otherwise hidden reasoning eats the whole budget, `content` comes back empty
  // and every question falls through to the same fixed fallback reply.
  const reasoningParams = buildReasoningParams(chosenModel, effort);
  const sentEffort = reasoningParams.reasoning_effort;
  const reasoningOn = sentEffort !== undefined && sentEffort !== "none";
  const safeMaxTokens = reasoningOn
    ? Math.max(4096, options.maxTokens ?? 4096)
    : (options.maxTokens ?? 1800);
  const body: Record<string, unknown> = {
    model: chosenModel,
    temperature: options.temperature ?? 0.55,
    max_tokens: safeMaxTokens,
    ...reasoningParams,
    messages: options.messages,
    stream: Boolean(options.stream),
  };

  if (options.tools && options.tools.length > 0) {
    body.tools = options.tools;
    body.tool_choice = options.toolChoice ?? "auto";
  }

  try {
    const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
      method: "POST",
      headers: buildDeepSeekHeaders(cfg.apiKey, options.sessionId),
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (options.stream) {
      clearTimeout(timeout);
    }
    return res;
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  } finally {
    if (!options.stream) {
      clearTimeout(timeout);
    }
  }
}
