

# Chat Text Formatting Fix + Rename to "SpaceForge"

## Overview

Two changes: (1) Make all AI chat responses display as clean, human-readable text without markdown symbols like `*`, `**`, `##`, or LaTeX formatting, and (2) rename the application from "DataSense" / "AIDataForge" to "SpaceForge" everywhere.

---

## Part 1: Clean Chat Text Formatting

### Problem
AI responses from the edge function often contain markdown formatting (`**bold**`, `## headers`, `*italic*`, backticks) which renders as raw symbols in the chat UI since it uses plain `<p>` tags with `whitespace-pre-wrap`.

### Solution
Update the edge function's `chat` system prompt to explicitly instruct the AI to never use markdown. Also add a client-side cleanup utility for any remaining markdown that slips through.

### Files to Change

**`supabase/functions/data-agent/index.ts`** - Update the `chat` case system prompt to include: "Do NOT use any markdown formatting. No asterisks, no hashtags for headers, no backticks, no LaTeX. Use plain text only with line breaks for structure."

Also update `insights`, `eda`, `prediction`, `clustering`, `anomaly`, `answer-query`, and other text-heavy prompts with the same "no markdown" instruction.

**`src/components/data-agent/DataChat.tsx`** - Add a `cleanMarkdown` helper function before rendering `message.content` at line 672 that strips `**`, `*`, `##`, backticks, `__`, and normalizes whitespace.

**`src/components/data-agent/charts/VisualizationAIChat.tsx`** - Same `cleanMarkdown` cleanup at line 241 where message content is rendered.

**`src/components/data-agent/NaturalLanguageEngine.tsx`** - Same cleanup at line 514.

---

## Part 2: Rename to "SpaceForge"

### Files to Change (all occurrences of "AIDataForge" and "DataSense")

| File | Change |
|---|---|
| `index.html` | Title, meta tags, author, OG tags, Twitter tags: AIDataForge -> SpaceForge |
| `frontend/index.html` | Same as above |
| `src/components/Logo.tsx` | "Data" + "Sense" + "AI" -> "Space" + "Forge" + "AI" |
| `frontend/src/components/Logo.tsx` | Same |
| `src/pages/Auth.tsx` | "AIDataForge" -> "SpaceForge" |
| `frontend/src/pages/Auth.tsx` | Same |
| `src/components/CTASection.tsx` | "AIDataForge" -> "SpaceForge" |
| `frontend/src/components/CTASection.tsx` | Same |
| `src/components/DemoModal.tsx` | "DataSense AI" -> "SpaceForge AI" |
| `frontend/src/components/DemoModal.tsx` | Same |
| `src/components/Footer.tsx` | "AIDataForge" -> "SpaceForge" |
| `frontend/src/components/Footer.tsx` | Same |
| `src/components/DonateModal.tsx` | "AIDataForge" -> "SpaceForge" |
| `frontend/src/components/DonateModal.tsx` | Same |
| `src/hooks/usePdfExport.tsx` | All PDF footer references |
| `frontend/src/hooks/usePdfExport.tsx` | Same |
| `src/components/data-agent/charts/VisualizationReportGenerator.tsx` | PDF footer |
| `frontend/src/components/data-agent/charts/VisualizationReportGenerator.tsx` | Same |

---

## Technical Details

### cleanMarkdown utility (added to chat components)
```text
function cleanMarkdown(text: string): string {
  return text
    .replace(/\*\*/g, '')       // bold
    .replace(/\*/g, '')         // italic
    .replace(/#{1,6}\s*/g, '')  // headers
    .replace(/`{1,3}/g, '')     // code
    .replace(/__/g, '')         // underscores
    .replace(/\n{3,}/g, '\n\n') // normalize breaks
    .trim();
}
```

### Logo text change
From: `Data` + `Sense` + `AI` badge
To: `Space` + `Forge` + `AI` badge

### No database changes required.

