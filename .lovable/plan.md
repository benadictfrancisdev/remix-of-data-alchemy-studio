

## Plan: SQL Query Builder — Natural Language to SQL

### What Exists
- `SQLInjector.tsx`: Static schema display (CREATE TABLE, INSERT, column mapping). No query generation.
- No NL-to-SQL functionality exists anywhere in the codebase.

### What to Build

A new `SQLQueryBuilder.tsx` component where the user types a plain English question (e.g., "Top 10 products by revenue last quarter excluding returns") and gets:
1. Generated SQL query with syntax highlighting
2. Plain English explanation of what the query does
3. Simulated results from the in-memory dataset
4. Query history with re-run capability
5. Copy-to-clipboard for the SQL

### Implementation

#### 1. New Component: `src/components/data-agent/SQLQueryBuilder.tsx`
- Input: Textarea for natural language question + example prompts as chips
- Calls the `data-agent` edge function with action `nl_to_sql`
- Displays: generated SQL (in `<pre>` with copy button), plain English explanation, and result preview table
- Runs the query logic client-side against the in-memory dataset (filter/sort/aggregate using JS) to show approximate results
- Maintains a query history list (session-local state)

#### 2. Edge Function Update: `supabase/functions/data-agent/index.ts`
- New action `nl_to_sql` (Flash tier, 2cr)
- Prompt: receives schema (column names, types, sample rows, table name) + natural language question
- Returns JSON: `{ sql: string, explanation: string, query_type: "SELECT"|"AGGREGATE"|"JOIN", optimisation_notes: string[] }`

#### 3. Wire into DataAgent sidebar
- Add to the `TOOLS` group: `{ value: "sql_query", label: "SQL Query", icon: Terminal, requiresData: true }`
- Lazy load the component
- Wrap with `FeatureGate` (standard tier)

### Files
- **Create**: `src/components/data-agent/SQLQueryBuilder.tsx`
- **Edit**: `supabase/functions/data-agent/index.ts` (add `nl_to_sql` action + prompt)
- **Edit**: `src/pages/DataAgent.tsx` (add nav item, lazy import, render block)

