// CORS headers for functions the browser calls. The app's shared invoke wrapper adds an
// `x-request-id` tracing header to every call, so the preflight must allow it; without
// it the browser blocks the request before it reaches the function.
import { corsHeaders as base } from "npm:@supabase/supabase-js@2/cors";

export const corsHeaders: Record<string, string> = {
  ...base,
  "Access-Control-Allow-Headers": `${base["Access-Control-Allow-Headers"]}, x-request-id`,
};
