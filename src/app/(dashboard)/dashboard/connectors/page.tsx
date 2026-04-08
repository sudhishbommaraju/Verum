"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Database, AlertCircle } from "lucide-react";
import { ConnectionCard } from "@/components/connectors/ConnectionCard";
import type { DbConnection } from "@/lib/types";

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-28 text-center">
      <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mb-4">
        <Database size={24} className="text-accent" />
      </div>
      <p className="text-sm font-semibold text-foreground mb-1">No connections yet</p>
      <p className="text-xs text-text-secondary mb-6 max-w-xs">
        Connect an external database to start ingesting AI decision records into Verum.
      </p>
      <Link
        href="/dashboard/connectors/new"
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-all"
      >
        <Plus size={14} />
        Add Connection
      </Link>
    </div>
  );
}

export default function ConnectorsPage() {
  const [connections, setConnections] = useState<DbConnection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/connectors")
      .then((r) => r.json())
      .then((data) => {
        setConnections(Array.isArray(data) ? data : []);
      })
      .catch(() => setError("Failed to load connections"))
      .finally(() => setLoading(false));
  }, []);

  function handleDelete(id: string) {
    setConnections((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <>
      {/* Header */}
      <header className="h-14 border-b border-border flex items-center justify-between px-6 bg-background/60 backdrop-blur-sm shrink-0">
        <div>
          <h1 className="text-sm font-semibold text-foreground">DB Connectors</h1>
          {!loading && (
            <p className="text-xs text-text-secondary">
              {connections.length} connection{connections.length !== 1 ? "s" : ""}
            </p>
          )}
        </div>
        <Link
          href="/dashboard/connectors/new"
          className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-all"
        >
          <Plus size={14} />
          Add Connection
        </Link>
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        {/* Read-only notice */}
        <div className="flex items-start gap-3 p-3 mb-5 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs text-amber-400">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          <span>
            Verum connects in <strong>read-only mode</strong>. Your source database is never
            modified — only SELECT queries are issued.
          </span>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 rounded-xl bg-card border border-border animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <p className="text-sm text-red-400 text-center py-12">{error}</p>
        ) : connections.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-3">
            {connections.map((conn, i) => (
              <ConnectionCard
                key={conn.id}
                connection={conn}
                index={i}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
