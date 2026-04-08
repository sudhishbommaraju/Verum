-- Verum Phase 1 — Decision Logging Schema
-- Run this in your Supabase SQL Editor after creating a project.

create table if not exists public.decisions (
  id          uuid primary key default gen_random_uuid(),
  timestamp   timestamptz not null default now(),
  agent       text not null,
  action      text not null,
  input_json  jsonb not null default '{}'::jsonb,
  output_json jsonb not null default '{}'::jsonb,
  risk_score  numeric(4, 3) not null check (risk_score >= 0 and risk_score <= 1),
  status      text not null check (status in ('approved', 'denied', 'flagged', 'pending')),
  created_at  timestamptz not null default now()
);

-- Index for fast agent queries and time-sorted listing
create index if not exists idx_decisions_agent on public.decisions (agent);
create index if not exists idx_decisions_created_at on public.decisions (created_at desc);
create index if not exists idx_decisions_risk_score on public.decisions (risk_score desc);

-- Row Level Security
alter table public.decisions enable row level security;

-- Allow authenticated users to read all decisions
create policy "Authenticated users can read decisions"
  on public.decisions for select
  to authenticated
  using (true);

-- Allow authenticated users to insert decisions
create policy "Authenticated users can insert decisions"
  on public.decisions for insert
  to authenticated
  with check (true);

-- Allow service_role (used by server-side API) full access
create policy "Service role has full access"
  on public.decisions for all
  to service_role
  using (true);

-- Seed 20 mock decisions for initial demo
insert into public.decisions (id, timestamp, agent, action, input_json, output_json, risk_score, status, created_at)
values
  (gen_random_uuid(), now() - interval '2 hours', 'LoanApprovalAI', 'approve_loan',
   '{"applicant_id":"A-4891","credit_score":720,"annual_income":85000,"loan_amount":25000}',
   '{"decision":"approved","interest_rate":6.5,"approval_code":"LA-2026-4891"}',
   0.220, 'approved', now() - interval '2 hours'),

  (gen_random_uuid(), now() - interval '3 hours', 'LoanApprovalAI', 'deny_loan',
   '{"applicant_id":"A-5034","credit_score":512,"annual_income":32000,"loan_amount":40000}',
   '{"decision":"denied","denial_reason":"high_dti_ratio"}',
   0.780, 'denied', now() - interval '3 hours'),

  (gen_random_uuid(), now() - interval '5 hours', 'FraudDetectorAI', 'flag_transaction',
   '{"transaction_id":"TXN-88234","amount":4850.00,"location":"Lagos, NG","usual_location":"San Francisco, US"}',
   '{"decision":"flagged","fraud_score":0.91,"flags":["geo_anomaly","high_velocity"]}',
   0.910, 'flagged', now() - interval '5 hours'),

  (gen_random_uuid(), now() - interval '6 hours', 'FraudDetectorAI', 'clear_transaction',
   '{"transaction_id":"TXN-88190","amount":120.50,"location":"Austin, US"}',
   '{"decision":"cleared","fraud_score":0.04}',
   0.040, 'approved', now() - interval '6 hours'),

  (gen_random_uuid(), now() - interval '8 hours', 'OnboardingAI', 'approve_onboarding',
   '{"user_id":"USR-7721","kyc_score":0.95,"id_verified":true,"watchlist_hit":false}',
   '{"decision":"approved","tier":"standard","daily_limit":10000}',
   0.080, 'approved', now() - interval '8 hours'),

  (gen_random_uuid(), now() - interval '10 hours', 'OnboardingAI', 'reject_onboarding',
   '{"user_id":"USR-7840","kyc_score":0.31,"watchlist_hit":true,"country":"IR"}',
   '{"decision":"rejected","rejection_reason":"watchlist_hit","escalated_to":"compliance_team"}',
   0.950, 'denied', now() - interval '10 hours'),

  (gen_random_uuid(), now() - interval '12 hours', 'CreditScoringAI', 'score_applicant',
   '{"applicant_id":"A-6001","payment_history":0.98,"credit_utilization":0.12}',
   '{"internal_score":812,"risk_band":"A","recommended_apr_range":[4.5,6.0]}',
   0.090, 'approved', now() - interval '12 hours'),

  (gen_random_uuid(), now() - interval '14 hours', 'CreditScoringAI', 'score_applicant',
   '{"applicant_id":"A-6102","payment_history":0.74,"credit_utilization":0.68,"derogatory_marks":2}',
   '{"internal_score":531,"risk_band":"D","recommended_apr_range":[18.0,24.0]}',
   0.760, 'flagged', now() - interval '14 hours'),

  (gen_random_uuid(), now() - interval '18 hours', 'FraudDetectorAI', 'flag_transaction',
   '{"transaction_id":"TXN-87901","amount":9999.99,"location":"Bucharest, RO","velocity_1h":7}',
   '{"decision":"flagged","fraud_score":0.97,"action_taken":"account_suspended"}',
   0.970, 'flagged', now() - interval '18 hours'),

  (gen_random_uuid(), now() - interval '20 hours', 'LoanApprovalAI', 'approve_loan',
   '{"applicant_id":"A-5120","credit_score":690,"annual_income":110000,"loan_amount":50000}',
   '{"decision":"approved","interest_rate":7.1,"approval_code":"LA-2026-5120"}',
   0.310, 'approved', now() - interval '20 hours');
