import type { FieldMapping } from "@/lib/types";

export interface AuditDecisionInsert {
  connection_id: string;
  sync_job_id: string;
  source_id: string;
  agent_name: string | null;
  decision: string | null;
  input_json: Record<string, unknown>;
  output_json: Record<string, unknown>;
  timestamp: Date | null;
  confidence: number | null;
  raw_row: Record<string, unknown>;
}

/**
 * Derive a stable source_id from a raw row.
 * Prefers "id", "_id", "uuid", "pk" fields; falls back to a hash of the row.
 */
function extractSourceId(row: Record<string, unknown>): string {
  const candidates = ["id", "_id", "uuid", "pk", "record_id", "decision_id"];
  for (const key of candidates) {
    if (row[key] != null) return String(row[key]);
  }
  // Fallback: stable digest of the serialised row
  const json = JSON.stringify(row, Object.keys(row).sort());
  let h = 0;
  for (let i = 0; i < json.length; i++) {
    h = (Math.imul(31, h) + json.charCodeAt(i)) | 0;
  }
  return `hash-${Math.abs(h).toString(16)}`;
}

/**
 * Safely extract a JSON object from a row field.
 * Handles already-parsed objects, JSON strings, or falls back to {}.
 */
function extractJson(
  row: Record<string, unknown>,
  field: string | null
): Record<string, unknown> {
  if (!field || row[field] == null) return {};
  const v = row[field];
  if (typeof v === "object" && !Array.isArray(v)) {
    return v as Record<string, unknown>;
  }
  if (typeof v === "string") {
    try {
      const parsed = JSON.parse(v);
      if (typeof parsed === "object" && parsed !== null) return parsed;
    } catch {
      return { raw: v };
    }
  }
  return { value: v };
}

/**
 * Transform a single raw source row into an AuditDecisionInsert.
 */
export function transformRow(
  row: Record<string, unknown>,
  mapping: FieldMapping,
  connectionId: string,
  syncJobId: string
): AuditDecisionInsert {
  const tsRaw = mapping.timestamp_field ? row[mapping.timestamp_field] : null;
  let timestamp: Date | null = null;
  if (tsRaw != null) {
    const d = new Date(tsRaw as string | number);
    if (!isNaN(d.getTime())) timestamp = d;
  }

  const confidenceRaw = mapping.confidence_field
    ? row[mapping.confidence_field]
    : null;
  const confidence =
    confidenceRaw != null ? parseFloat(String(confidenceRaw)) : null;

  return {
    connection_id: connectionId,
    sync_job_id: syncJobId,
    source_id: extractSourceId(row),
    agent_name: mapping.agent_name_field
      ? (row[mapping.agent_name_field] as string | null) ?? null
      : null,
    decision: mapping.decision_field
      ? (row[mapping.decision_field] as string | null) ?? null
      : null,
    input_json: extractJson(row, mapping.input_json_field),
    output_json: extractJson(row, mapping.output_json_field),
    timestamp,
    confidence: isNaN(confidence as number) ? null : confidence,
    raw_row: row,
  };
}
