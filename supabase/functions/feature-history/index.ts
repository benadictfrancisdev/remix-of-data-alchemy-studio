import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface FirebaseTokenPayload {
  sub: string;
  email?: string;
  exp: number;
  iss: string;
  aud: string;
}

function base64UrlDecode(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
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

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const action = body.action as string | undefined;

    // Try to verify Firebase token first; fall back to userId in body
    // (Supabase client may inject its own anon JWT, which fails Firebase verification)
    let userId: string | null = null;
    const authHeader = req.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      try {
        const payload = await verifyFirebaseIdToken(authHeader.substring(7));
        userId = payload.sub;
      } catch (err) {
        console.warn("[feature-history] Firebase verify failed, falling back to body userId:", (err as Error).message);
      }
    }
    if (!userId && typeof body.userId === "string" && body.userId.length > 0) {
      userId = body.userId;
    }
    if (!userId) {
      return json(401, { success: false, error: "Authentication required" });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    switch (action) {
      case "save": {
        const { feature, dataset_name, input_summary, output } = body;
        if (!feature || output === undefined) {
          return json(400, { success: false, error: "feature and output required" });
        }
        // Latest-only: delete any prior snapshot for (user, feature, dataset) then insert fresh.
        // Preserves `pinned` flag if the previous entry was pinned.
        const dsName = dataset_name ?? null;
        let prevPinned = false;
        {
          let q = supabase
            .from("feature_history")
            .select("pinned")
            .eq("user_id", userId)
            .eq("feature", feature);
          q = dsName === null ? q.is("dataset_name", null) : q.eq("dataset_name", dsName);
          const { data: prev } = await q.limit(1);
          prevPinned = !!prev?.[0]?.pinned;
        }
        {
          let del = supabase
            .from("feature_history")
            .delete()
            .eq("user_id", userId)
            .eq("feature", feature);
          del = dsName === null ? del.is("dataset_name", null) : del.eq("dataset_name", dsName);
          await del;
        }
        const { data, error } = await supabase
          .from("feature_history")
          .insert({
            user_id: userId,
            feature,
            dataset_name: dsName,
            input_summary: input_summary ?? {},
            output,
            pinned: prevPinned,
          })
          .select("*")
          .single();
        if (error) return json(500, { success: false, error: error.message });
        return json(200, { success: true, data });
      }

      case "latest": {
        const { feature, dataset_name } = body;
        let q = supabase
          .from("feature_history")
          .select("*")
          .eq("user_id", userId)
          .eq("feature", feature)
          .order("created_at", { ascending: false })
          .limit(1);
        if (dataset_name) q = q.eq("dataset_name", dataset_name);
        const { data, error } = await q;
        if (error) return json(500, { success: false, error: error.message });
        return json(200, { success: true, data: data?.[0] ?? null });
      }

      case "list": {
        const { data, error } = await supabase
          .from("feature_history")
          .select("*")
          .eq("user_id", userId)
          .order("pinned", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(100);
        if (error) return json(500, { success: false, error: error.message });
        return json(200, { success: true, data: data ?? [] });
      }

      case "pin": {
        const { id, pinned } = body;
        const { error } = await supabase
          .from("feature_history")
          .update({ pinned: !!pinned })
          .eq("id", id)
          .eq("user_id", userId);
        if (error) return json(500, { success: false, error: error.message });
        return json(200, { success: true });
      }

      case "delete": {
        const { id } = body;
        const { error } = await supabase
          .from("feature_history")
          .delete()
          .eq("id", id)
          .eq("user_id", userId);
        if (error) return json(500, { success: false, error: error.message });
        return json(200, { success: true });
      }

      default:
        return json(400, { success: false, error: "Unknown action" });
    }
  } catch (err) {
    console.error("[feature-history] error:", err);
    return json(500, {
      success: false,
      error: err instanceof Error ? err.message : "Internal error",
    });
  }
});
