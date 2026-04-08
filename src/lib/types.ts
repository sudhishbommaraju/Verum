export type RiskLevel = "low" | "medium" | "high";
export type DecisionStatus = "approved" | "denied" | "flagged" | "pending";

export interface Agent {
  id: string;
  name: string;
  owner: string | null;
  description: string | null;
  risk_level: RiskLevel | null;
  created_at: string;
}

export interface Decision {
  id: string;
  timestamp: string;
  agent: string;
  agent_id?: string | null;
  action: string;
  input_json: Record<string, unknown>;
  output_json: Record<string, unknown>;
  risk_score: number;
  status: DecisionStatus;
  created_at: string;
}

export function getRiskLevel(score: number): RiskLevel {
  if (score < 0.4) return "low";
  if (score < 0.7) return "medium";
  return "high";
}

// ─── Database Connectors ──────────────────────────────────────────────────────

export type DbType = "postgresql" | "mysql" | "mongodb";
export type ConnectionStatus = "pending" | "connected" | "error" | "syncing";
export type SyncJobStatus = "pending" | "running" | "completed" | "failed";

export interface DbConnection {
  id: string;
  name: string;
  db_type: DbType;
  host: string;
  port: number;
  database_name: string;
  username: string;
  ssl_enabled: boolean;
  status: ConnectionStatus;
  last_tested_at: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface FieldMapping {
  id: string;
  connection_id: string;
  source_table: string;
  agent_name_field: string | null;
  decision_field: string | null;
  input_json_field: string | null;
  output_json_field: string | null;
  timestamp_field: string;
  confidence_field: string | null;
  created_at: string;
}

export interface DbSyncJob {
  id: string;
  connection_id: string;
  status: SyncJobStatus;
  last_synced_at: string | null;
  rows_ingested: number;
  error_message: string | null;
  poll_interval_seconds: number;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface AuditDecision {
  id: string;
  connection_id: string;
  sync_job_id: string | null;
  source_id: string;
  agent_name: string | null;
  decision: string | null;
  input_json: Record<string, unknown>;
  output_json: Record<string, unknown>;
  timestamp: string | null;
  confidence: number | null;
  raw_row: Record<string, unknown>;
  ingested_at: string;
}
