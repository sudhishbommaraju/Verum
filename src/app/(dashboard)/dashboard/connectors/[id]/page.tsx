"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  Database,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Loader2,
  Map,
  BarChart3,
} from "lucide-react";
import { FieldMappingForm } from "@/components/connectors/FieldMappingForm";
import type { DbConnection, DbSyncJob, FieldMapping, ConnectionStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

// ─── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: ConnectionStatus }) {
  const map: Record<ConnectionStatus, { icon: React.ReactNode; label: string; cls: string }> = {
    connected: { icon: <CheckCircle2 size={12} />, label: "Connected", cls: "bg-green-500/10 text-green-400 border-green-500/20" },
    error:     { icon: <AlertCircle  size={12} />, label: "Error",     cls: "bg-red-500/10 text-red-400 border-red-500/20" },
    pending:   { icon: <Clock        size={12} />, label: "Pending",   cls: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
    syncing:   { icon: <RefreshCw    size={12} className="animate-spin" />, label: "Syncing", cls: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  };
  const { icon, label, cls } = map[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-semibold border", cls)}>
      {icon}{label}
    </span>
  );
}

// ─── Sync job row ─────────────────────────────────────────────────────────────
function SyncJobRow({ job }: { job: DbSyncJob }) {
  const statusCls: Record<DbSyncJob["status"], string> = {
    completed: "text-green-400",
    failed:    "text-red-400",
    running:   "text-blue-400",
    pending:   "text-zinc-400",
  };
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-border last:border-0 text-xs">
      <span className={cn("font-semibold capitalize w-20 shrink-0", statusCls[job.status])}>
        {job.status}
      </span>
      <span className="text-text-secondary w-20 shrink-0 font-semibold">
        +{job.rows_ingested} rows
      </span>
      <span className="text-text-secondary flex-1 truncate">
        {job.last_synced_at
          ? `Synced to ${new Date(job.last_synced_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}`
          : "No data synced"}
      </span>
      {job.error_message && (
        <span className="text-red-400 truncate max-w-[180px]">{job.error_message}</span>
      )}
      <span className="text-text-secondary/50 whitespace-nowrap">
        {new Date(job.created_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
      </span>
    </div>
  );
}

// ─── Meta row ─────────────────────────────────────────────────────────────────
function MetaRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border last:border-0">
      <span className="text-xs text-text-secondary">{label}</span>
      <span className="text-xs font-medium text-foreground font-mono">{value}</span>
    </div>
  );
}

const DB_LABELS: Record<DbConnection["db_type"], string> = {
  postgresql: "PostgreSQL",
  mysql: "MySQL",
  mongodb: "MongoDB",
};

// ─── Main page ────────────────────────────────────────────────────────────────
export default function ConnectorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [conn, setConn] = useState<DbConnection | null>(null);
  const [mapping, setMapping] = useState<FieldMapping | null>(null);
  const [jobs, setJobs] = useState<DbSyncJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "mapping" | "history">("overview");
  const [actionMsg, setActionMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/connectors/${id}`);
      const data = await res.json();
      if (!res.ok) { router.push("/dashboard/connectors"); return; }
      setConn(data.connection ?? data);
      setMapping(data.mapping ?? null);
      setJobs(data.jobs ?? []);
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => { load(); }, [load]);

  async function handleTest() {
    setTesting(true);
    setActionMsg(null);
    const res = await fetch(`/api/connectors/${id}/test`, { method: "POST" });
    const data = await res.json();
    setActionMsg({ ok: data.success, text: data.success ? "Connection verified!" : (data.error ?? "Test failed") });
    setTesting(false);
    await load();
  }

  async function handleSync() {
    setSyncing(true);
    setActionMsg(null);
    const res = await fetch(`/api/connectors/${id}/sync`, { method: "POST" });
    const data = await res.json();
    if (data.success) {
      setActionMsg({ ok: true, text: `Sync complete — ${data.rowsIngested} rows ingested.` });
    } else {
      setActionMsg({ ok: false, text: data.error ?? "Sync failed" });
    }
    setSyncing(false);
    await load();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full gap-2 text-text-secondary text-sm">
        <Loader2 size={16} className="animate-spin" /> Loading…
      </div>
    );
  }

  if (!conn) return null;

  const tabs = [
    { key: "overview", label: "Overview", icon: Database },
    { key: "mapping",  label: "Field Mapping", icon: Map },
    { key: "history",  label: "Sync History", icon: BarChart3 },
  ] as const;

  return (
    <>
      {/* Header */}
      <header className="h-14 border-b border-border flex items-center gap-3 px-6 bg-background/60 backdrop-blur-sm shrink-0">
        <Link
          href="/dashboard/connectors"
          className="w-7 h-7 flex items-center justify-center rounded-lg text-text-secondary hover:bg-panel hover:text-foreground transition-all"
        >
          <ChevronLeft size={15} />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold text-foreground truncate">{conn.name}</h1>
            <StatusBadge status={conn.status} />
          </div>
          <p className="text-xs text-text-secondary">
            {DB_LABELS[conn.db_type]} · {conn.host}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleTest}
            disabled={testing || syncing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-text-secondary hover:bg-panel hover:text-foreground disabled:opacity-50 transition-all"
          >
            {testing && <Loader2 size={12} className="animate-spin" />}
            {testing ? "Testing…" : "Test"}
          </button>
          <button
            onClick={handleSync}
            disabled={testing || syncing || !mapping}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            title={!mapping ? "Configure field mapping first" : undefined}
          >
            {syncing ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
            {syncing ? "Syncing…" : "Sync Now"}
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto space-y-5">
          {/* Action message */}
          {actionMsg && (
            <div
              className={cn(
                "flex items-center gap-2 text-sm rounded-lg px-4 py-2.5 border",
                actionMsg.ok
                  ? "bg-green-500/10 text-green-400 border-green-500/20"
                  : "bg-red-500/10 text-red-400 border-red-500/20"
              )}
            >
              {actionMsg.ok ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
              {actionMsg.text}
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-1 bg-panel/50 rounded-lg p-1 border border-border">
            {tabs.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-all",
                  activeTab === key
                    ? "bg-card text-foreground shadow-sm"
                    : "text-text-secondary hover:text-foreground"
                )}
              >
                <Icon size={12} />
                {label}
              </button>
            ))}
          </div>

          {/* ── Overview tab ── */}
          {activeTab === "overview" && (
            <div className="bg-card border border-border rounded-xl px-4 py-1">
              <MetaRow label="Type"          value={DB_LABELS[conn.db_type]} />
              <MetaRow label="Host"          value={conn.host} />
              <MetaRow label="Port"          value={conn.port} />
              <MetaRow label="Database"      value={conn.database_name} />
              <MetaRow label="Username"      value={conn.username} />
              <MetaRow label="SSL"           value={conn.ssl_enabled ? "Enabled" : "Disabled"} />
              <MetaRow label="Status"        value={<StatusBadge status={conn.status} />} />
              <MetaRow label="Mapped table"  value={mapping ? <span className="text-accent">{mapping.source_table}</span> : <span className="text-text-secondary/50">Not configured</span>} />
              <MetaRow
                label="Last tested"
                value={
                  conn.last_tested_at
                    ? new Date(conn.last_tested_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
                    : "—"
                }
              />
              {conn.error_message && (
                <div className="py-3">
                  <p className="text-xs text-red-400">{conn.error_message}</p>
                </div>
              )}
            </div>
          )}

          {/* ── Mapping tab ── */}
          {activeTab === "mapping" && (
            <div className="bg-card border border-border rounded-xl p-5">
              {mapping ? (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {mapping.source_table}
                      </p>
                      <p className="text-xs text-text-secondary">Current field mapping</p>
                    </div>
                    <button
                      onClick={() => setMapping(null)}
                      className="text-xs text-accent hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="space-y-1">
                    {[
                      ["Timestamp",   mapping.timestamp_field],
                      ["Agent Name",  mapping.agent_name_field],
                      ["Decision",    mapping.decision_field],
                      ["Input JSON",  mapping.input_json_field],
                      ["Output JSON", mapping.output_json_field],
                      ["Confidence",  mapping.confidence_field],
                    ].map(([label, val]) => (
                      <div key={label} className="flex items-center justify-between py-1.5 border-b border-border last:border-0 text-xs">
                        <span className="text-text-secondary">{label}</span>
                        {val ? (
                          <span className="font-mono text-accent">{val}</span>
                        ) : (
                          <span className="text-text-secondary/40">—</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-semibold text-foreground mb-1">
                    Configure Field Mapping
                  </p>
                  <p className="text-xs text-text-secondary mb-5">
                    Select which source columns map to Verum's audit fields.
                  </p>
                  <FieldMappingForm
                    connectionId={id}
                    onSaved={load}
                    onBack={() => setActiveTab("overview")}
                  />
                </div>
              )}
            </div>
          )}

          {/* ── History tab ── */}
          {activeTab === "history" && (
            <div className="bg-card border border-border rounded-xl p-4">
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">
                Last 10 sync jobs
              </p>
              {jobs.length === 0 ? (
                <p className="text-xs text-text-secondary/60 py-6 text-center">
                  No syncs yet. Click "Sync Now" to run the first ingestion.
                </p>
              ) : (
                jobs.map((job) => <SyncJobRow key={job.id} job={job} />)
              )}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
