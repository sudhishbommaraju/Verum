-- ============================================================
-- Agent Registry — run this in your Supabase SQL editor
-- ============================================================

-- 1. Create the agents table
create table if not exists agents (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  owner       text,
  description text,
  risk_level  text check (risk_level in ('low', 'medium', 'high')),
  created_at  timestamp with time zone default now()
);

-- 2. Add agent_id FK to decisions (skip if column already exists)
alter table decisions
  add column if not exists agent_id uuid references agents(id);

-- 3. Seed the three demo agents
insert into agents (name, owner, description, risk_level) values
  ('FraudDetectionAgent',  'Risk Team',       'Detects fraudulent transactions using ML models',            'high'),
  ('LoanApprovalAgent',    'Credit Team',     'Evaluates loan applications against credit policy',          'medium'),
  ('KYCVerificationAgent', 'Compliance Team', 'Verifies customer identity for regulatory KYC compliance',   'low')
on conflict do nothing;
