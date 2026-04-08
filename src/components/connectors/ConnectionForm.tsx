"use client";

import { useState } from "react";
import { CheckCircle2, AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";
import type { DbType } from "@/lib/types";
import { cn } from "@/lib/utils";

const DB_TYPES: { value: DbType; label: string; defaultPort: number }[] = [
  { value: "postgresql", label: "PostgreSQL", defaultPort: 5432 },
  { value: "mysql",      label: "MySQL",      defaultPort: 3306 },
  { value: "mongodb",    label: "MongoDB",    defaultPort: 27017 },
];

export interface ConnectionFormValues {
  name: string;
  db_type: DbType;
  host: string;
  port: number;
  database_name: string;
  username: string;
  password: string;
  ssl_enabled: boolean;
}

interface Props {
  onSuccess: (connectionId: string, values: ConnectionFormValues) => void;
}

function Field({
  label,
  required,
  children,
  hint,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-text-secondary mb-1.5 uppercase tracking-wider">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
      {hint && <p className="text-xs text-text-secondary/60 mt-1">{hint}</p>}
    </div>
  );
}

function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "w-full bg-background border border-border text-sm text-foreground placeholder:text-text-secondary/40 rounded-lg px-3 py-2 focus:outline-none focus:border-accent transition-colors",
        className
      )}
    />
  );
}

export function ConnectionForm({ onSuccess }: Props) {
  const [values, setValues] = useState<ConnectionFormValues>({
    name: "",
    db_type: "postgresql",
    host: "",
    port: 5432,
    database_name: "",
    username: "",
    password: "",
    ssl_enabled: true,
  });
  const [showPw, setShowPw] = useState(false);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof ConnectionFormValues>(k: K, v: ConnectionFormValues[K]) {
    setValues((prev) => ({ ...prev, [k]: v }));
    setTestResult(null);
  }

  function handleDbTypeChange(dbType: DbType) {
    const meta = DB_TYPES.find((d) => d.value === dbType)!;
    setValues((prev) => ({ ...prev, db_type: dbType, port: meta.defaultPort }));
    setTestResult(null);
  }

  async function handleTest() {
    setError(null);
    setTestResult(null);
    setTesting(true);

    // Create connection first (to get an id for the test endpoint)
    try {
      const saveRes = await fetch("/api/connectors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok) { setError(saveData.error); setTesting(false); return; }

      const connId: string = saveData.id;

      const testRes = await fetch(`/api/connectors/${connId}/test`, { method: "POST" });
      const testData = await testRes.json();

      if (testData.success) {
        setTestResult({ ok: true, msg: "Connection successful!" });
        // Auto-advance after short delay
        setTimeout(() => onSuccess(connId, values), 800);
      } else {
        setTestResult({ ok: false, msg: testData.error ?? "Connection failed" });
      }
    } catch {
      setTestResult({ ok: false, msg: "Network error — check host and port." });
    } finally {
      setTesting(false);
    }
  }

  async function handleSaveWithoutTest() {
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/connectors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      onSuccess(data.id, values);
    } catch {
      setError("Request failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Connection name */}
      <Field label="Connection Name" required>
        <Input
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="e.g. Production Decisions DB"
        />
      </Field>

      {/* DB Type */}
      <Field label="Database Type" required>
        <div className="flex gap-2">
          {DB_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => handleDbTypeChange(t.value)}
              className={cn(
                "flex-1 py-2 rounded-lg border text-sm font-medium transition-all",
                values.db_type === t.value
                  ? "bg-accent/10 text-accent border-accent/50"
                  : "border-border text-text-secondary hover:border-accent/30"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </Field>

      {/* Host + Port */}
      <div className="grid grid-cols-3 gap-3">
        <Field label="Host" required>
          <Input
            value={values.host}
            onChange={(e) => set("host", e.target.value)}
            placeholder="db.example.com"
            className="col-span-2"
          />
        </Field>
        <Field label="Port" required>
          <Input
            type="number"
            value={values.port}
            onChange={(e) => set("port", parseInt(e.target.value) || 0)}
          />
        </Field>
      </div>

      {/* Database name */}
      <Field label="Database Name" required>
        <Input
          value={values.database_name}
          onChange={(e) => set("database_name", e.target.value)}
          placeholder="my_database"
        />
      </Field>

      {/* Username */}
      <Field
        label="Username"
        required
        hint="Use a read-only database user — Verum never writes to your database."
      >
        <Input
          value={values.username}
          onChange={(e) => set("username", e.target.value)}
          placeholder="readonly_user"
          autoComplete="off"
        />
      </Field>

      {/* Password */}
      <Field label="Password" required>
        <div className="relative">
          <Input
            type={showPw ? "text" : "password"}
            value={values.password}
            onChange={(e) => set("password", e.target.value)}
            placeholder="••••••••"
            autoComplete="new-password"
          />
          <button
            type="button"
            onClick={() => setShowPw((p) => !p)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-foreground transition-colors"
          >
            {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
      </Field>

      {/* SSL */}
      <label className="flex items-center gap-3 cursor-pointer">
        <div
          onClick={() => set("ssl_enabled", !values.ssl_enabled)}
          className={cn(
            "w-9 h-5 rounded-full transition-colors relative",
            values.ssl_enabled ? "bg-accent" : "bg-border"
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform",
              values.ssl_enabled ? "translate-x-4" : "translate-x-0.5"
            )}
          />
        </div>
        <span className="text-sm text-text-secondary">Enable SSL/TLS</span>
      </label>

      {/* Error */}
      {error && (
        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Test result */}
      {testResult && (
        <div
          className={cn(
            "flex items-center gap-2 text-sm rounded-lg px-3 py-2 border",
            testResult.ok
              ? "bg-green-500/10 text-green-400 border-green-500/20"
              : "bg-red-500/10 text-red-400 border-red-500/20"
          )}
        >
          {testResult.ok ? (
            <CheckCircle2 size={14} />
          ) : (
            <AlertCircle size={14} />
          )}
          {testResult.msg}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={handleTest}
          disabled={testing || saving}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {testing && <Loader2 size={14} className="animate-spin" />}
          {testing ? "Testing…" : "Test Connection"}
        </button>
        <button
          type="button"
          onClick={handleSaveWithoutTest}
          disabled={testing || saving}
          className="px-4 py-2.5 rounded-lg border border-border text-sm font-medium text-text-secondary hover:bg-panel hover:text-foreground disabled:opacity-50 transition-all"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
}
