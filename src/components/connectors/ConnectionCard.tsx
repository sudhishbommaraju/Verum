"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Database,
  CheckCircle2,
  AlertCircle,
  Clock,
  RefreshCw,
  Trash2,
  ChevronRight,
} from "lucide-react";
import type { DbConnection, ConnectionStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

// ─── DB type icon / label ─────────────────────────────────────────────────────
const DB_LABELS: Record<DbConnection["db_type"], string> = {
  postgresql: "PostgreSQL",
  mysql: "MySQL",
  mongodb: "MongoDB",
};

// ─── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: ConnectionStatus }) {
  const config: Record<ConnectionStatus, { icon: React.ReactNode; label: string; className: string }> = {
    connected: {
      icon: <CheckCircle2 size={12} />,
      label: "Connected",
      className: "bg-green-500/10 text-green-400 border-green-500/20",
    },
    error: {
      icon: <AlertCircle size={12} />,
      label: "Error",
      className: "bg-red-500/10 text-red-400 border-red-500/20",
    },
    pending: {
      icon: <Clock size={12} />,
      label: "Pending",
      className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
    },
    syncing: {
      icon: <RefreshCw size={12} className="animate-spin" />,
      label: "Syncing",
      className: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    },
  };

  const { icon, label, className } = config[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-semibold border",
        className
      )}
    >
      {icon}
      {label}
    </span>
  );
}

// ─── ConnectionCard ───────────────────────────────────────────────────────────
interface Props {
  connection: DbConnection;
  index: number;
  onDelete: (id: string) => void;
}

export function ConnectionCard({ connection, index, onDelete }: Props) {
  const [deleting, setDeleting] = useState(false);

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    if (!confirm(`Delete "${connection.name}"? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await fetch(`/api/connectors/${connection.id}`, { method: "DELETE" });
      onDelete(connection.id);
    } catch {
      setDeleting(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.05 }}
    >
      <Link
        href={`/dashboard/connectors/${connection.id}`}
        className="group flex items-center gap-4 p-4 bg-card border border-border rounded-xl hover:border-accent/40 hover:bg-panel/40 transition-all"
      >
        {/* Icon */}
        <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
          <Database size={18} className="text-accent" />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-sm font-semibold text-foreground truncate">
              {connection.name}
            </span>
            <StatusBadge status={connection.status} />
          </div>
          <p className="text-xs text-text-secondary truncate">
            {DB_LABELS[connection.db_type]} · {connection.host}:{connection.port} ·{" "}
            <span className="font-mono">{connection.database_name}</span>
          </p>
          {connection.error_message && (
            <p className="text-xs text-red-400 mt-0.5 truncate">
              {connection.error_message}
            </p>
          )}
          {connection.last_tested_at && (
            <p className="text-xs text-text-secondary/60 mt-0.5">
              Last tested{" "}
              {new Date(connection.last_tested_at).toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-text-secondary hover:bg-red-500/10 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100"
          >
            <Trash2 size={13} />
          </button>
          <ChevronRight
            size={15}
            className="text-text-secondary group-hover:text-accent transition-colors"
          />
        </div>
      </Link>
    </motion.div>
  );
}
