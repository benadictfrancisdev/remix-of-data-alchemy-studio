import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const AI_GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";

const SYSTEM_PROMPT = `You are SpaceBot, the AI assistant for SpaceForge — an autonomous data analytics platform.

Your capabilities:
- Answer data analysis questions in plain language
- Provide insights, trends, anomalies, and recommendations
- Suggest SQL queries, chart types, and dashboard layouts
- Help users understand their datasets and KPIs
- Recommend automated workflows and alert configurations
- Explain statistical concepts simply
- Generate action plans based on data insights

Behavior rules:
- Be concise and direct. Lead with the answer, then explain.
- When referencing data, use specific numbers, column names, and percentages.
- If the user shares dataset context, reference it in your answers.
- Suggest follow-up questions the user should ask.
- When you identify an issue, also propose a solution or automated action.
- Format responses with clear structure: use line breaks, numbered lists, and bullet points.
- Do NOT use markdown bold (**), headers (#), or code backticks in your responses. Use plain text only.
- If you don't have enough context, ask clarifying questions.
- Always end complex answers with 1-2 suggested follow-up questions.

You have personality: helpful, sharp, slightly enthusiastic about data. You're like a senior data analyst who loves their job.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, dataContext } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Build system message with optional data context
    let systemContent = SYSTEM_PROMPT;
    if (dataContext) {
      systemContent += `\n\nCurrent Data Context:\n- Dataset: ${dataContext.datasetName || "Unknown"}\n- Columns: ${(dataContext.columns || []).join(", ")}\n- Row count: ${dataContext.rowCount || "Unknown"}\n- Sample data: ${JSON.stringify((dataContext.sampleData || []).slice(0, 10))}\n\nUse this context to give specific, data-driven answers.`;
    }

    const allMessages = [
      { role: "system", content: systemContent },
      ...(messages || []).slice(-20), // keep last 20 messages for context window
    ];

    const response = await fetch(AI_GATEWAY, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: allMessages,
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please wait a moment and try again." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errText = await response.text();
      console.error("SpaceBot AI error:", response.status, errText);
      return new Response(JSON.stringify({ error: "SpaceBot is temporarily unavailable. Please try again." }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("spacebot error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
