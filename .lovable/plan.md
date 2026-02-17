

# Add Custom Google Gemini API Key to Replace Lovable AI

## Overview

Replace all Lovable AI Gateway calls with direct Google Gemini API calls using your own API key, giving you full control over usage, billing, and rate limits.

## Steps

### 1. Store Your API Key Securely

We'll securely store your Google Gemini API key as a backend secret called `GOOGLE_GEMINI_API_KEY`. You'll need to get this from [Google AI Studio](https://aistudio.google.com/apikey).

### 2. Update the `data-agent` Edge Function

Modify `supabase/functions/data-agent/index.ts` to:
- Replace the Lovable AI Gateway URL (`https://ai.gateway.lovable.dev/v1/chat/completions`) with Google's Gemini API endpoint (`https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`)
- Use `GOOGLE_GEMINI_API_KEY` instead of `LOVABLE_API_KEY`
- Update model names from `google/gemini-2.5-pro` to `gemini-2.5-pro` (Google's native format)

### 3. Update the `analyze` Edge Function

Same changes in `supabase/functions/analyze/index.ts` (if used) and `frontend/supabase/functions/analyze/index.ts`.

### 4. Model Name Mapping

| Current (Lovable AI)            | New (Direct Google API)      |
|---------------------------------|------------------------------|
| `google/gemini-2.5-pro`        | `gemini-2.5-pro`            |
| `google/gemini-2.5-flash`      | `gemini-2.5-flash`          |
| `google/gemini-2.5-flash-lite` | `gemini-2.5-flash-lite`     |
| `openai/gpt-5-mini`            | `gemini-2.5-flash` (equivalent) |

### 5. What Changes for You

- **Billing**: Goes through your own Google Cloud billing instead of Lovable credits
- **Rate limits**: Subject to your Google API quota (not Lovable's)
- **No dependency**: Works independently of Lovable AI availability

## Technical Details

### Files to modify:
- **`supabase/functions/data-agent/index.ts`** -- Update `callAI()` function URL, auth header, and model names
- **`frontend/supabase/functions/analyze/index.ts`** -- Same changes to the analyze function's `callAI()`

### Key code change (in `callAI` utility):

```text
Before:
  URL: https://ai.gateway.lovable.dev/v1/chat/completions
  Header: Bearer ${LOVABLE_API_KEY}
  Model: google/gemini-2.5-pro

After:
  URL: https://generativelanguage.googleapis.com/v1beta/openai/chat/completions
  Header: Bearer ${GOOGLE_GEMINI_API_KEY}
  Model: gemini-2.5-pro
```

### Prerequisites:
- You'll need a Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)
- Free tier includes generous usage; paid tier scales with your needs

