import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { planLimitBody } from "../_shared/planCredits.ts";
import { getVerifiedUserId } from "../_shared/firebaseAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version, x-request-id",
};

interface SaveDatasetRequest {
  name: string;
  original_filename: string;
  raw_data: Record<string, unknown>[];
  columns: string[];
  row_count: number;
  column_count: number;
  file_size: number;
  status?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const verified = await getVerifiedUserId(req);
    if (!verified) {
      return new Response(JSON.stringify({ success: false, error: "Authentication required", step: "auth" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = (await req.json().catch(() => null)) as SaveDatasetRequest | null;
    if (!body || typeof body !== "object") {
      return new Response(JSON.stringify({ success: false, error: "Malformed JSON body", step: "validation" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!body.name || !body.original_filename) {
      return new Response(JSON.stringify({ success: false, error: "Dataset name and filename are required", step: "validation" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!Array.isArray(body.raw_data) || !Array.isArray(body.columns)) {
      return new Response(JSON.stringify({ success: false, error: "Dataset content is invalid", step: "validation" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const payload = {
      name: body.name,
      original_filename: body.original_filename,
      raw_data: body.raw_data,
      columns: body.columns,
      row_count: body.row_count,
      column_count: body.column_count,
      file_size: body.file_size,
      status: body.status ?? "uploaded",
      user_id: verified.userId,
    };

    const { data, error } = await supabase
      .from("datasets")
      .insert(payload)
      .select("id, name, status")
      .single();

    // The database refuses inserts past the account's plan limits; name the limit for the upgrade dialog.
    const planLimit = error ? planLimitBody(error.message) : null;
    if (planLimit) {
      return new Response(JSON.stringify({ ...planLimit, step: "plan_limit" }), {
        status: 402,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (error) {
      console.error("[save-dataset] Insert failed:", error);
      return new Response(JSON.stringify({ success: false, error: error.message, step: "database_insert" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true, data, message: "Dataset saved successfully" }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("EDGE FUNCTION ERROR [save-dataset]:", error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : "Failed to save dataset", step: "processing" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});