-- ============================================================
-- Phase 1 Database Connectors — run in Supabase SQL editor
-- ============================================================

-- 1. db_connections ─────────────────────────────────────────
-- Stores one external database connection per row.
-- Passwords are AES-256-GCM encrypted by the application layer
-- before being written here.  Supabase never sees plaintext.
create table if not exists db_connections (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid references auth.users(id) on delete cascade,
  name               text not null,
  db_type            text not null check (db_type in ('postgresql','mysql','mongodb')),
  host               text not null,
  port               integer not null,
  database_name      text not null,
  username           text not null,
  encrypted_password text not null,       -- AES-256-GCM  iv:tag:ciphertext (hex)
  ssl_enabled        boolean not null default true,
  status             text not null default 'pending'
                       check (status in ('pending','connected','error','syncing')),
  last_tested_at     timestamptz,
  error_message      text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists idx_db_connections_user   on db_connections(user_id);
create index if not exists idx_db_connections_status on db_connections(status);

-- Row-level security
alter table db_connections enable row level security;
create policy "owner can manage their connections"
  on db_connections for all
  using (auth.uid() = user_id);
create policy "service role bypass"
  on db_connections for all
  to service_role using (true) with check (true);

-- 2. field_mappings ─────────────────────────────────────────
-- Maps source table columns → standard audit fields.
-- One mapping per (connection, table) pair.
create table if not exists field_mappings (
  id                  uuid primary key default gen_random_uuid(),
  connection_id       uuid not null references db_connections(id) on delete cascade,
  source_table        text not null,
  agent_name_field    text,               -- optional: source column for agent name
  decision_field      text,               -- optional: source column for decision outcome
  input_json_field    text,               -- optional: source column for input JSON
  output_json_field   text,               -- optional: source column for output JSON
  timestamp_field     text not null,      -- required: column used for incremental sync
  confidence_field    text,               -- optional: numeric confidence score column
  created_at          timestamptz not null default now(),
  unique (connection_id, source_table)
);

alter table field_mappings enable row level security;
create policy "owner can manage mappings"
  on field_mappings for all
  using (
    connection_id in (
      select id from db_connections where user_id = auth.uid()
    )
  );
create policy "service role bypass mappings"
  on field_mappings for all
  to service_role using (true) with check (true);

-- 3. db_sync_jobs ───────────────────────────────────────────
-- Tracks every incremental sync run for a connection.
create table if not exists db_sync_jobs (
  id                    uuid primary key default gen_random_uuid(),
  connection_id         uuid not null references db_connections(id) on delete cascade,
  status                text not null default 'pending'
                          check (status in ('pending','running','completed','failed')),
  last_synced_at        timestamptz,      -- high-water mark — only rows AFTER this are fetched
  rows_ingested         integer not null default 0,
  error_message         text,
  poll_interval_seconds integer not null default 60,
  started_at            timestamptz,
  completed_at          timestamptz,
  created_at            timestamptz not null default now()
);

create index if not exists idx_sync_jobs_connection on db_sync_jobs(connection_id);
create index if not exists idx_sync_jobs_status     on db_sync_jobs(status);

alter table db_sync_jobs enable row level security;
create policy "owner can view sync jobs"
  on db_sync_jobs for all
  using (
    connection_id in (
      select id from db_connections where user_id = auth.uid()
    )
  );
create policy "service role bypass sync"
  on db_sync_jobs for all
  to service_role using (true) with check (true);

-- 4. audit_decisions ────────────────────────────────────────
-- Normalised decision records ingested from external databases.
-- source_id + connection_id is unique to prevent double-ingestion.
create table if not exists audit_decisions (
  id            uuid primary key default gen_random_uuid(),
  connection_id uuid not null references db_connections(id) on delete cascade,
  sync_job_id   uuid references db_sync_jobs(id),
  source_id     text not null,            -- original PK/ID from source DB
  agent_name    text,
  decision      text,
  input_json    jsonb not null default '{}',
  output_json   jsonb not null default '{}',
  timestamp     timestamptz,
  confidence    numeric,
  raw_row       jsonb not null default '{}',  -- full original row for auditability
  ingested_at   timestamptz not null default now(),
  unique (connection_id, source_id)
);

create index if not exists idx_audit_decisions_connection on audit_decisions(connection_id);
create index if not exists idx_audit_decisions_timestamp  on audit_decisions(timestamp desc);
create index if not exists idx_audit_decisions_agent      on audit_decisions(agent_name);

alter table audit_decisions enable row level security;
create policy "owner can view audit decisions"
  on audit_decisions for all
  using (
    connection_id in (
      select id from db_connections where user_id = auth.uid()
    )
  );
create policy "service role bypass audit"
  on audit_decisions for all
  to service_role using (true) with check (true);

-- 5. Helper trigger: keep updated_at current on db_connections ─
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_db_connections_updated_at on db_connections;
create trigger trg_db_connections_updated_at
  before update on db_connections
  for each row execute function update_updated_at();
