import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const AI_GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const { action, data, columns, query, datasetName, focusAreas, analysisType, analysisResults, dataContext, businessContext, conversationHistory } = await req.json();

    let systemPrompt = "";
    let userPrompt = "";

    // Prepare a data summary (limit rows to avoid token overflow)
    const sampleData = Array.isArray(data) ? data.slice(0, 100) : [];
    const dataSummary = sampleData.length > 0
      ? `Dataset "${datasetName || "Dataset"}" with ${Array.isArray(data) ? data.length : 0} rows and columns: ${(columns || Object.keys(sampleData[0] || {})).join(", ")}.\n\nSample data (first ${sampleData.length} rows):\n${JSON.stringify(sampleData.slice(0, 20), null, 2)}`
      : "No data provided.";

    switch (action) {
      case "insights": {
        systemPrompt = `You are an expert data analyst. Analyze the provided dataset and return actionable insights. You MUST respond with a JSON object using this exact structure:
{
  "key_findings": ["finding1", "finding2", ...],
  "trends": ["trend1", "trend2", ...],
  "anomalies": "description of any anomalies found",
  "recommendations": ["rec1", "rec2", ...],
  "data_quality_issues": ["issue1", "issue2", ...],
  "next_steps": ["step1", "step2", ...]
}
Focus on: ${focusAreas?.join(", ") || "general analysis"}. Be specific with numbers and column references.`;
        userPrompt = dataSummary;
        break;
      }

      case "query": {
        systemPrompt = `You are a data analysis assistant. Answer questions about the provided dataset accurately. Include specific numbers and references to columns. If you can suggest a chart type to visualize the answer, include it. Respond with JSON:
{
  "answer": "your detailed answer",
  "suggested_charts": [{"type": "bar|line|pie|scatter|area", "suggested": true}],
  "confidence": 0.0-1.0
}`;
        const history = conversationHistory?.map((m: { role: string; content: string }) => `${m.role}: ${m.content}`).join("\n") || "";
        userPrompt = `${dataSummary}\n\n${history ? "Conversation history:\n" + history + "\n\n" : ""}User question: ${query}`;
        break;
      }

      case "explain": {
        systemPrompt = `You are a data science educator. Explain analysis results in plain language that business stakeholders can understand. Respond with JSON:
{
  "explanation": "clear explanation of the analysis results and what they mean for the business"
}`;
        userPrompt = `Analysis type: ${analysisType}\nResults: ${JSON.stringify(analysisResults)}\nContext: ${dataContext || "General data analysis"}`;
        break;
      }

      case "recommendations": {
        systemPrompt = `You are a business strategy consultant with deep data expertise. Based on the data and analysis results, provide actionable recommendations. Respond with JSON:
{
  "immediate_actions": ["action1", "action2", ...],
  "short_term": ["recommendation1", ...],
  "long_term": ["recommendation1", ...],
  "metrics_to_track": ["metric1", "metric2", ...]
}`;
        userPrompt = `${dataSummary}\n\nAnalysis results: ${JSON.stringify(analysisResults)}\nBusiness context: ${businessContext || "General business optimization"}`;
        break;
      }

      case "eda": {
        systemPrompt = `You are a statistical data analyst. Perform exploratory data analysis on the provided dataset. Respond with JSON:
{
  "basic_info": {
    "total_rows": number,
    "total_columns": number,
    "columns": ["col1", ...],
    "duplicate_rows": number
  },
  "column_info": [{"name": "col", "type": "numeric|categorical|date|text", "missing_count": 0, "missing_pct": 0, "unique_count": 0}],
  "numeric_stats": [{"column": "col", "mean": 0, "median": 0, "std": 0, "min": 0, "max": 0, "q1": 0, "q3": 0, "skewness": 0}],
  "categorical_stats": [{"column": "col", "top_values": [{"value": "x", "count": 0, "pct": 0}]}],
  "numeric_columns": ["col1"],
  "categorical_columns": ["col2"],
  "data_quality_score": 0-100
}
Compute real statistics from the data provided.`;
        userPrompt = dataSummary;
        break;
      }

      case "correlations": {
        systemPrompt = `You are a statistical analyst. Analyze correlations between numeric columns. Respond with JSON:
{
  "columns": ["col1", "col2", ...],
  "top_correlations": [{"column1": "a", "column2": "b", "correlation": 0.95, "strength": "strong|moderate|weak", "direction": "positive|negative"}],
  "summary": "brief summary of key correlations"
}
Compute approximate correlation values from the data.`;
        userPrompt = dataSummary;
        break;
      }

      case "forecast": {
        systemPrompt = `You are a time-series forecasting expert. Analyze the data trends and provide forecasts. Respond with JSON:
{
  "column": "the column analyzed",
  "current_value": number,
  "forecasted_values": [{"period": 1, "value": number, "ci_lower": number, "ci_upper": number}],
  "trend_direction": "increasing|decreasing|stable",
  "seasonality_detected": boolean,
  "summary": "brief forecast summary with key insights",
  "forecast_change_pct": number
}`;
        userPrompt = `${dataSummary}\n\nForecast the column: ${query || columns?.[0] || "first numeric column"} for the next 10 periods.`;
        break;
      }

      case "anomaly": {
        systemPrompt = `You are an anomaly detection expert. Identify unusual patterns or outliers in the dataset. Respond with JSON:
{
  "anomaly_count": number,
  "anomaly_rate": number,
  "severity_summary": {"critical": 0, "high": 0, "medium": 0, "low": 0},
  "anomalies": [{"description": "what's anomalous", "severity": "critical|high|medium|low", "affected_columns": ["col1"], "recommendation": "what to do"}],
  "summary": "overall anomaly analysis summary"
}`;
        userPrompt = dataSummary;
        break;
      }

      case "clustering": {
        systemPrompt = `You are a machine learning expert specializing in clustering. Analyze the data and identify natural groupings. Respond with JSON:
{
  "n_clusters": number,
  "cluster_stats": [{"cluster_id": 0, "size": 0, "percentage": 0, "description": "what characterizes this cluster", "key_features": {"feature": "avg_value"}}],
  "summary": "description of the clusters found and their business meaning"
}`;
        userPrompt = dataSummary;
        break;
      }

      default:
        return new Response(
          JSON.stringify({ error: `Unknown action: ${action}` }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }

    // Call Lovable AI Gateway
    const aiResponse = await fetch(AI_GATEWAY, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResponse.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits in Settings > Workspace > Usage." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errText = await aiResponse.text();
      console.error("AI gateway error:", aiResponse.status, errText);
      return new Response(JSON.stringify({ error: "AI analysis failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "";

    // Parse the AI response - extract JSON from markdown code blocks if needed
    let parsed;
    try {
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonStr = jsonMatch ? jsonMatch[1].trim() : content.trim();
      parsed = JSON.parse(jsonStr);
    } catch {
      // If JSON parsing fails, return raw content
      parsed = { raw_response: content };
    }

    // Wrap response based on action
    const result = {
      success: true,
      action,
      ...(action === "insights" ? { dataset_name: datasetName, insights: parsed, summary: parsed.key_findings?.[0] || "Analysis complete" } : {}),
      ...(action === "query" ? { query, answer: parsed.answer || parsed.raw_response, suggested_charts: parsed.suggested_charts || [], confidence: parsed.confidence || 0.8 } : {}),
      ...(action === "explain" ? { analysis_type: analysisType, explanation: parsed.explanation || parsed.raw_response } : {}),
      ...(action === "recommendations" ? { recommendations: parsed } : {}),
      ...(action === "eda" ? parsed : {}),
      ...(action === "correlations" ? parsed : {}),
      ...(action === "forecast" ? parsed : {}),
      ...(action === "anomaly" ? parsed : {}),
      ...(action === "clustering" ? parsed : {}),
    };

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("data-agent error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
