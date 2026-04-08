-- Verum Phase 1: AI Decision Compliance Dashboard
-- Exact representation of the schema requested for Phase 1.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.decisions (
  id uuid primary key default gen_random_uuid(),
  agent text not null,
  decision text not null,
  risk_score float not null,
  input_json jsonb not null default '{}'::jsonb,
  output_json jsonb not null default '{}'::jsonb,
  created_at timestamp default now()
);

-- Note: No RLS policies are added as requested ("Do not add policies yet.")
