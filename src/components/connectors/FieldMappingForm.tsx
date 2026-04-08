"use client";

import { useState, useEffect, useCallback } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { PreviewTable } from "./PreviewTable";
import { cn } from "@/lib/utils";

export interface MappingValues {
  source_table: string;
  timestamp_field: string;
  agent_name_field: string;
  decision_field: string;
  input_json_field: string;
  output_json_field: string;
  confidence_field: string;
}

interface ColumnInfo { name: string; type: string }

interface Props {
  connectionId: string;
  onSaved: () => void;
  onBack: () => void;
}

const REQUIRED_FIELDS: { key: keyof MappingValues; label: string; required: boolean; hint: string }[] = [
  { key: "timestamp_field",   label: "Timestamp Field",    required: true,  hint: "Column used as the sync cursor (e.g. created_at)" },
  { key: "agent_name_field",  label: "Agent Name Field",   required: false, hint: "Column containing the AI agent identifier" },
  { key: "decision_field",    label: "Decision Field",     required: false, hint: "Column containing the decision outcome" },
  { key: "input_json_field",  label: "Input JSON Field",   required: false, hint: "Column with input payload (object or JSON string)" },
  { key: "output_json_field", label: "Output JSON Field",  required: false, hint: "Column with output payload (object or JSON string)" },
  { key: "confidence_field",  label: "Confidence Field",   required: false, hint: "Numeric column with model confidence (0–1)" },
];

function FieldSelect({
  label,
  required,
  hint,
  value,
  options,
  onChange,
}: {
  label: string;
  required?: boolean;
  hint: string;
  value: string;
  options: ColumnInfo[];
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-text-secondary mb-1 uppercase tracking-wider">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-background border border-border text-sm text-foreground rounded-lg px-3 py-2 focus:outline-none focus:border-accent transition-colors"
      >
        <option value="">— not mapped —</option>
        {options.map((col) => (
          <option key={col.name} value={col.name}>
            {col.name} ({col.type})
          </option>
        ))}
      </select>
      <p className="text-xs text-text-secondary/60 mt-1">{hint}</p>
    </div>
  );
}

export function FieldMappingForm({ connectionId, onSaved, onBack }: Props) {
  const [tables, setTables] = useState<string[]>([]);
  const [columns, setColumns] = useState<ColumnInfo[]>([]);
  const [previewRows, setPreviewRows] = useState<Record<string, unknown>[]>([]);
  const [loadingTables, setLoadingTables] = useState(true);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [mapping, setMapping] = useState<MappingValues>({
    source_table: "",
    timestamp_field: "",
    agent_name_field: "",
    decision_field: "",
    input_json_field: "",
    output_json_field: "",
    confidence_field: "",
  });

  // Load table list on mount
  useEffect(() => {
    async function loadTables() {
      try {
        const res = await fetch(`/api/connectors/${connectionId}/preview`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setTables(data.tables ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load tables");
      } finally {
        setLoadingTables(false);
      }
    }
    loadTables();
  }, [connectionId]);

  // Load columns + preview when table changes
  const loadPreview = useCallback(async (table: string) => {
    if (!table) { setColumns([]); setPreviewRows([]); return; }
    setLoadingPreview(true);
    try {
      const res = await fetch(
        `/api/connectors/${connectionId}/preview?table=${encodeURIComponent(table)}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setColumns(data.columns ?? []);
      setPreviewRows(data.rows ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Preview failed");
    } finally {
      setLoadingPreview(false);
    }
  }, [connectionId]);

  function handleTableChange(table: string) {
    setMapping((prev) => ({
      ...prev,
      source_table: table,
      timestamp_field: "",
      agent_name_field: "",
      decision_field: "",
      input_json_field: "",
      output_json_field: "",
      confidence_field: "",
    }));
    loadPreview(table);
  }

  function set(k: keyof MappingValues, v: string) {
    setMapping((prev) => ({ ...prev, [k]: v }));
  }

  async function handleSave() {
    if (!mapping.source_table) { setError("Please select a table."); return; }
    if (!mapping.timestamp_field) { setError("Timestamp field is required."); return; }
    setError(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/connectors/${connectionId}/mappings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_table: mapping.source_table,
          timestamp_field: mapping.timestamp_field,
          agent_name_field: mapping.agent_name_field || null,
          decision_field: mapping.decision_field || null,
          input_json_field: mapping.input_json_field || null,
          output_json_field: mapping.output_json_field || null,
          confidence_field: mapping.confidence_field || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (loadingTables) {
    return (
      <div className="flex items-center justify-center py-16 gap-2 text-text-secondary text-sm">
        <Loader2 size={16} className="animate-spin" />
        Loading tables…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Source table */}
      <div>
        <label className="block text-xs font-semibold text-text-secondary mb-1.5 uppercase tracking-wider">
          Source Table / Collection <span className="text-red-400">*</span>
        </label>
        <div className="flex gap-2">
          <select
            value={mapping.source_table}
            onChange={(e) => handleTableChange(e.target.value)}
            className="flex-1 bg-background border border-border text-sm text-foreground rounded-lg px-3 py-2 focus:outline-none focus:border-accent transition-colors"
          >
            <option value="">— select table —</option>
            {tables.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <button
            onClick={() => loadPreview(mapping.source_table)}
            disabled={!mapping.source_table || loadingPreview}
            className="w-9 h-9 flex items-center justify-center rounded-lg border border-border text-text-secondary hover:bg-panel hover:text-foreground disabled:opacity-30 transition-all"
          >
            <RefreshCw size={13} className={cn(loadingPreview && "animate-spin")} />
          </button>
        </div>
      </div>

      {/* Preview */}
      {mapping.source_table && (
        <div>
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">
            Preview (first 5 rows)
          </p>
          {loadingPreview ? (
            <div className="flex items-center gap-2 text-xs text-text-secondary py-4">
              <Loader2 size={13} className="animate-spin" /> Loading preview…
            </div>
          ) : (
            <PreviewTable rows={previewRows} columns={columns} />
          )}
        </div>
      )}

      {/* Field mappings */}
      {columns.length > 0 && (
        <div className="space-y-4">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
            Field Mappings
          </p>
          {REQUIRED_FIELDS.map((f) => (
            <FieldSelect
              key={f.key}
              label={f.label}
              required={f.required}
              hint={f.hint}
              value={mapping[f.key]}
              options={columns}
              onChange={(v) => set(f.key, v)}
            />
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="px-4 py-2.5 rounded-lg border border-border text-sm font-medium text-text-secondary hover:bg-panel hover:text-foreground transition-all"
        >
          ← Back
        </button>
        <button
          onClick={handleSave}
          disabled={saving || !mapping.source_table || !mapping.timestamp_field}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {saving && <Loader2 size={14} className="animate-spin" />}
          {saving ? "Saving…" : "Save Mapping & Finish"}
        </button>
      </div>
    </div>
  );
}
