

# ADA Autonomous Agent Pipeline — Implementation Plan

## Overview

Build the full 10-step autonomous agent pipeline: a backend edge function (`ada-agent-run`) triggered by pg_cron, which fetches due jobs, loads data, runs AI analysis, generates reports, stores results, delivers via Realtime, and deducts credits — all with robust error handling.

## What Exists Today

- `scheduled_jobs` and `job_history` tables exist (from frontend Supabase, but NOT in the main Cloud project)
- `AutonomousInsightEngine` component exists but is client-side only — no server-side autonomous loop
- `data-agent` edge function handles individual AI analysis actions
- `predictive-forecast` edge function handles forecasting with credit deduction
- Credit system (`user_credits`, `credit_transactions`) is in place
- No `agent_jobs`, `agent_reports`, or `agent_run_logs` tables exist yet

## Database Changes (Migration)

Create three new tables:

### `agent_jobs` — the job definitions users configure
- `id` UUID PK
- `user_id` TEXT NOT NULL
- `name` TEXT
- `dataset_source` TEXT (storage | connector | webhook)
- `dataset_config` JSONB (bucket/path, connector type+config, or webhook_id)
- `analysis_config` JSONB (which analyses to run: insights, anomalies, forecasts, etc.)
- `schedule_interval_hours` INTEGER DEFAULT 24
- `is_active` BOOLEAN DEFAULT true
- `next_run_at` TIMESTAMPTZ
- `last_run_at` TIMESTAMPTZ
- `last_status` TEXT DEFAULT 'pending'
- `last_error` TEXT
- `retry_count` INTEGER DEFAULT 0
- `created_at`, `updated_at` TIMESTAMPTZ
- RLS: users CRUD own rows only

### `agent_reports` — generated report output per run
- `id` UUID PK
- `job_id` UUID FK → agent_jobs
- `user_id` TEXT NOT NULL
- `insights` JSONB
- `anomalies` JSONB
- `forecasts` JSONB
- `visualisation_config` JSONB
- `ai_narrative` TEXT
- `confidence_score` INTEGER
- `tokens_used` INTEGER
- `cost_inr` NUMERIC
- `created_at` TIMESTAMPTZ
- RLS: users SELECT own rows
- Enable Realtime on this table

### `agent_run_logs` — step-by-step execution log
- `id` UUID PK
- `job_id` UUID FK → agent_jobs
- `step` TEXT (fetch_data, preprocess, analyse, generate_report, store, deliver, deduct_credits)
- `status` TEXT (running, success, failed)
- `message` TEXT
- `duration_ms` INTEGER
- `created_at` TIMESTAMPTZ
- RLS: users SELECT via join to agent_jobs

## Edge Function: `ada-agent-run`

Single edge function handling the full pipeline. Called by pg_cron or manually.

**Flow:**
1. Accept `{ action: "run_due" | "run_single", jobId? }` 
2. Use service role client to query `agent_jobs WHERE is_active = true AND next_run_at <= NOW()`
3. For each job:
   - Log step "fetch_data" → load data from `datasets` table (by dataset_config) or live connector
   - Log step "preprocess" → sample to 500 rows, detect column types, calculate token budget
   - Log step "analyse" → call Lovable AI Gateway (gemini-2.5-pro) with structured tool calling for JSON output containing: key_findings, anomalies, forecasts, recommendations, confidence_score
   - Log step "generate_report" → compile into report JSON
   - Log step "store" → insert into `agent_reports`, update `agent_jobs.last_run_at` and `next_run_at`
   - Log step "deliver" → insert a Realtime-enabled row (frontend subscribes to `agent_reports` inserts)
   - Log step "deduct_credits" → calculate cost (dataset KB / 10 × 5 for heavy), deduct from `user_credits`, log to `credit_transactions`
   - On ANY step failure: mark job `last_status = 'failed'`, log error, increment `retry_count`, do NOT auto-retry if `retry_count >= 1`

**Credit formula:** `credits = Math.max(2, Math.ceil((dataSize / 1024 / 10) * 5))`

**AI Prompt:** Uses tool calling to enforce structured JSON with `confidence_score`, `anomalies_detected`, `key_findings`, `forecast_summary`, `recommendations`.

## pg_cron Setup

Use the insert tool (not migration) to schedule:
```sql
SELECT cron.schedule('ada-agent-run-hourly', '0 * * * *', $$
  SELECT net.http_post(
    url:='https://vebczmpouzpzzfalwsdm.supabase.co/functions/v1/ada-agent-run',
    headers:='{"Content-Type":"application/json","Authorization":"Bearer <anon_key>"}'::jsonb,
    body:='{"action":"run_due"}'::jsonb
  ) as request_id;
$$);
```

## Frontend: ADA Management Panel

New component `src/components/data-agent/ADAAgentManager.tsx`:
- List user's agent jobs with status badges (active/paused/failed)
- Create new job: pick dataset, configure schedule (1h/6h/12h/24h/weekly), select analyses
- View run history from `agent_reports` with expandable insights
- Real-time updates via Supabase Realtime subscription on `agent_reports`
- Pause/resume/delete jobs
- Credit cost estimate before enabling

Add as a new sidebar tab in `DataAgent.tsx` with a `Bot` icon.

## Config Changes

Add to `supabase/config.toml`:
```toml
[functions.ada-agent-run]
verify_jwt = false
```

## Error Handling

- Empty dataset → skip job, log warning, don't deduct credits
- Insufficient credits → pause job, log "insufficient_credits", notify via Realtime
- AI gateway 429/402 → log rate limit error, mark failed, don't retry
- Any step failure → stop pipeline for that job, log which step failed, move to next job

## Integration Points

- Reads from: `datasets`, `user_credits`, connector configs
- Writes to: `agent_reports`, `agent_run_logs`, `agent_jobs`, `credit_transactions`, `user_credits`
- Triggers: Supabase Realtime on `agent_reports` for live frontend updates

## Implementation Order

1. Database migration (3 tables + RLS + Realtime)
2. Edge function `ada-agent-run`
3. pg_cron schedule
4. Frontend `ADAAgentManager` component
5. Wire into DataAgent sidebar

