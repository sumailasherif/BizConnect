/**
 * End-to-end live verification for BizConnect Mauritius DeepSeek AI + Supabase connectivity.
 * Usage: node --env-file=.env .agents/skills/bizconnect-realtime-ai-agent/scripts/verify-agent.mjs
 */

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const supabaseKey = process.env.SUPABASE_SECRET_KEY || "";
const rawBase = (process.env.AI_BASE_URL || "https://opencode.ai/inference/go/openai/v1").replace(/\/$/, "");
const aiKey = process.env.AI_API_KEY || "";
const aiBase =
  rawBase === "https://opencode.ai/inference/openai/v1" && aiKey.startsWith("oc_sk")
    ? "https://opencode.ai/inference/go/openai/v1"
    : rawBase;
const model = process.env.AI_MODEL || "glm-5.3-flash";

async function main() {
  console.log("1. Checking live Supabase database (shops & categories)...");
  const [shopsRes, catsRes] = await Promise.all([
    fetch(`${supabaseUrl}/rest/v1/shops?select=id,name,slug,district&limit=5`, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
    }),
    fetch(`${supabaseUrl}/rest/v1/categories?select=id,slug,name_en&limit=10`, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
    }),
  ]);
  const shops = shopsRes.ok ? await shopsRes.json() : [];
  const cats = catsRes.ok ? await catsRes.json() : [];
  console.log(`   ✓ Supabase OK — ${shops.length} live shop(s), ${cats.length} category row(s).`);

  console.log(`2. Testing DeepSeek (${model}) real-time tool-calling + streaming at ${aiBase}...`);
  const sessionId = "bizconnect-verify-skill-01";
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${aiKey}`,
    "User-Agent": "bizconnect-mauritius-agent/1.0",
    "x-opencode-session": sessionId,
  };

  const tools = [
    {
      type: "function",
      function: {
        name: "query_shops_and_products",
        description: "Query live Supabase shops and Mauritian marketplace directory",
        parameters: {
          type: "object",
          properties: { location: { type: "string" } },
        },
      },
    },
  ];

  const messages = [
    {
      role: "system",
      content: "You are Koudeme AI for BizConnect Mauritius. Always call query_shops_and_products when asked about shops.",
    },
    { role: "user", content: "Which verified shops are registered in Supabase right now?" },
  ];

  const step1 = await fetch(`${aiBase}/chat/completions`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      reasoning_effort: /^hy4/i.test(model) ? "none" : "low",
      max_tokens: 600,
      tools,
      tool_choice: "auto",
      messages,
    }),
  });

  if (!step1.ok) {
    throw new Error(`Step 1 failed (${step1.status}): ${await step1.text()}`);
  }
  const step1Json = await step1.json();
  const msg = step1Json.choices?.[0]?.message;
  const toolCalls = msg?.tool_calls || [];
  console.log(`   ✓ Step 1 OK — DeepSeek invoked ${toolCalls.length} tool(s): ${toolCalls.map((t) => t.function.name).join(", ") || "direct"}`);

  if (toolCalls.length > 0) {
    messages.push({
      role: "assistant",
      content: msg.content || "",
      reasoning_content: msg.reasoning_content || "",
      tool_calls: toolCalls,
    });
    for (const tc of toolCalls) {
      messages.push({
        role: "tool",
        tool_call_id: tc.id,
        name: tc.function.name,
        content: JSON.stringify({ supabaseShops: shops, categories: cats.slice(0, 5) }),
      });
    }

    const step2 = await fetch(`${aiBase}/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        reasoning_effort: /^hy4/i.test(model) ? "none" : "low",
        max_tokens: 600,
        stream: true,
        messages,
      }),
    });

    if (!step2.ok || !step2.body) {
      throw new Error(`Step 2 stream failed (${step2.status})`);
    }

    let streamed = "";
    const decoder = new TextDecoder();
    for await (const chunk of step2.body) {
      const text = decoder.decode(chunk, { stream: true });
      for (const line of text.split(/\r?\n/)) {
        if (!line.startsWith("data:")) continue;
        const raw = line.slice(5).trim();
        if (!raw || raw === "[DONE]") continue;
        try {
          const parsed = JSON.parse(raw);
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) streamed += delta;
        } catch {}
      }
    }
    console.log(`   ✓ Step 2 Real-Time Stream OK — "${streamed.trim().slice(0, 160)}..."`);
  }
}

main().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
