import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface FirebaseTokenPayload {
  sub: string;
  email?: string;
  exp: number;
  iss: string;
  aud: string;
}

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

function base64UrlDecode(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function verifyFirebaseIdToken(idToken: string): Promise<FirebaseTokenPayload> {
  const parts = idToken.split(".");
  if (parts.length !== 3) throw new Error("Invalid token format");

  const payload: FirebaseTokenPayload = JSON.parse(
    new TextDecoder().decode(base64UrlDecode(parts[1])),
  );

  if (payload.exp * 1000 < Date.now()) throw new Error("Token expired");
  if (!payload.iss?.startsWith("https://securetoken.google.com/")) throw new Error("Invalid issuer");
  if (payload.aud !== "spaceforge-69fc6") throw new Error("Invalid audience");

  return payload;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ success: false, error: "Authentication required", step: "auth" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.substring(7);
    const firebasePayload = await verifyFirebaseIdToken(token);
    const body = (await req.json()) as SaveDatasetRequest;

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

    // COST OPTIMIZATION: do NOT persist raw_data to the cloud.
    // Raw rows live in the browser (localStorage dataset library) — we only
    // store lightweight metadata here so the dataset can be listed/restored.
    const payload = {
      name: body.name,
      original_filename: body.original_filename,
      columns: body.columns,
      row_count: body.row_count,
      column_count: body.column_count,
      file_size: body.file_size,
      status: body.status ?? "uploaded",
      user_id: firebasePayload.sub,
    };

    const { data, error } = await supabase
      .from("datasets")
      .insert(payload)
      .select("id, name, status")
      .single();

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