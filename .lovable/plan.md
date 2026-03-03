

## Plan: Fix Light Mode Theme + Add Privacy-First Data Pipeline

Two parts: (A) fix all hardcoded dark RGBA inline styles so light mode looks clean, and (B) implement client-side PII scanning, tokenization, and statistical summarization so raw user data never reaches the AI.

---

### Part A: Fix Light Mode (7 files)

**Root cause**: Every landing page component uses hardcoded dark-only `rgba(10,20,45,...)` and `rgba(2,4,8,...)` inline styles that appear as dark blobs in light mode.

**Approach**: Import `useTheme` in each component and conditionally apply light-friendly styles. Light mode uses white/transparent glass backgrounds instead of navy.

1. **`src/components/Navbar.tsx`**
   - Import `useTheme`, swap `rgba(2,4,8,0.6)` → light: `rgba(255,255,255,0.8)`, dark: keep current
   - Border: light uses `rgba(0,0,0,0.06)` instead of blue

2. **`src/components/Hero.tsx`**
   - Badge: light bg `rgba(26,111,244,0.06)` with darker text `#1a6ff4`
   - Stat cards: light bg `rgba(255,255,255,0.9)` border `rgba(0,0,0,0.08)`, hover shadow neutral
   - Gradient text stays the same (works on both)

3. **`src/components/Features.tsx`**
   - Feature cards: light bg `rgba(255,255,255,0.9)` border `rgba(0,0,0,0.08)`
   - Icon container: light uses softer `rgba(26,111,244,0.08)` bg
   - Hover shadow: neutral gray in light mode

4. **`src/components/HowItWorks.tsx`**
   - Section overlay: light uses `transparent → rgba(240,244,255,0.3) → transparent`
   - Icon boxes: light uses `rgba(26,111,244,0.08)` bg

5. **`src/components/CTASection.tsx`**
   - CTA card: light bg `rgba(255,255,255,0.95)` border `rgba(0,0,0,0.08)`
   - Background glow: lighter opacity in light mode
   - Top glow line: softer gradient

6. **`src/components/Footer.tsx`**
   - Light bg: `rgba(248,250,252,0.8)`, border `rgba(0,0,0,0.06)`
   - Copyright text: `#6b7280` instead of `#4a5a7a`

7. **`src/components/ui/button.tsx`**
   - `glass` variant: light uses `rgba(255,255,255,0.8)` bg, border `rgba(0,0,0,0.1)`
   - Need to pass theme context or use CSS-variable-based approach
   - Since button uses CVA (no hook access), add a `data-theme` attribute on root and use CSS selectors, OR move glass styles to CSS variables

**Button approach**: Add CSS custom properties `--glass-bg` and `--glass-border` in `:root` (light) and `.dark` (dark) in `index.css`, then reference them in the button component via inline style using `var()`.

---

### Part B: Privacy-First Data Pipeline (3 new files + 2 edits)

**Architecture**:
```text
User Upload → Browser PII Scanner → Tokenizer → Statistical Summarizer
    → Only safe summary sent to AI Gateway
    → AI insights returned with token refs
    → Re-mapped locally to original data
```

1. **New: `src/lib/piiScanner.ts`** — Client-side PII detection
   - Regex patterns for: emails, phone numbers, Aadhaar/PAN/SSN, credit cards, IP addresses, names (heuristic)
   - `scanColumn(values: string[]): PIIResult` — returns detected PII type and confidence
   - `scanDataset(data, columns): DatasetPIIReport` — scans all columns, flags sensitive ones

2. **New: `src/lib/dataTokenizer.ts`** — Tokenization engine
   - `tokenizeDataset(data, piiColumns): { tokenizedData, tokenMap }` — replaces PII values with random tokens (e.g., `PERSON_4821`)
   - `detokenizeInsights(insights, tokenMap): string` — re-maps tokens back to real values
   - Token map stored only in browser memory (never persisted)

3. **New: `src/lib/statisticalSummarizer.ts`** — Statistical summary generator
   - For numeric columns: min, max, mean, median, std dev, percentiles
   - For categorical: unique count, top 5 values (tokenized if PII), distribution
   - For date columns: range, frequency
   - Output: compact JSON summary that replaces raw rows sent to AI

4. **Edit: `src/services/api.ts`** — Integrate privacy pipeline
   - Before calling edge function, run: PII scan → tokenize → summarize
   - Send only statistical summary + 5 anonymized sample rows to AI
   - After receiving insights, detokenize references back to original values
   - Add a `privacyMode` flag (default: `true`) that users can toggle

5. **Edit: `supabase/functions/data-agent/index.ts`** — Update prompts
   - When receiving summarized data, adjust system prompts to work with statistical summaries instead of raw rows
   - Add note in prompt: "Data has been pre-processed for privacy. Work with the statistical summary provided."

### Files to modify/create (10 total)

**Light mode fixes:**
1. `src/index.css` — Add `--glass-bg`, `--glass-border` CSS variables for light/dark
2. `src/components/Navbar.tsx` — Theme-conditional styles
3. `src/components/Hero.tsx` — Theme-conditional styles
4. `src/components/Features.tsx` — Theme-conditional styles
5. `src/components/HowItWorks.tsx` — Theme-conditional styles
6. `src/components/CTASection.tsx` — Theme-conditional styles
7. `src/components/Footer.tsx` — Theme-conditional styles
8. `src/components/ui/button.tsx` — Use CSS variables for glass variant

**Privacy pipeline:**
9. `src/lib/piiScanner.ts` — New
10. `src/lib/dataTokenizer.ts` — New
11. `src/lib/statisticalSummarizer.ts` — New
12. `src/services/api.ts` — Integrate pipeline
13. `supabase/functions/data-agent/index.ts` — Update prompts for summarized data

