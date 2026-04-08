"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { type Decision, type RiskLevel, getRiskLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;

const AGENTS = ["All agents", "LoanApprovalAI", "FraudDetectorAI", "OnboardingAI", "CreditScoringAI"];
const RISK_OPTIONS = ["All risks", "low", "medium", "high"] as const;

function RiskBadge({ score }: { score: number }) {
  const level = getRiskLevel(score);
  const config: Record<RiskLevel, { label: string; className: string }> = {
    low: { label: "Low", className: "bg-risk-low/10 text-risk-low border-risk-low/20" },
    medium: { label: "Med", className: "bg-risk-medium/10 text-risk-medium border-risk-medium/20" },
    high: { label: "High", className: "bg-risk-high/10 text-risk-high border-risk-high/20" },
  };
  const { label, className } = config[level];
  return (
    <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border", className)}>
      <span className={cn(
        "w-1.5 h-1.5 rounded-full",
        level === "low" ? "bg-risk-low" : level === "medium" ? "bg-risk-medium" : "bg-risk-high"
      )} />
      {label}
    </span>
  );
}

function StatusBadge({ status }: { status: Decision["status"] }) {
  const config: Record<Decision["status"], { label: string; className: string }> = {
    approved: { label: "Approved", className: "bg-green-500/10 text-green-400 border-green-500/20" },
    denied: { label: "Denied", className: "bg-red-500/10 text-red-400 border-red-500/20" },
    flagged: { label: "Flagged", className: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
    pending: { label: "Pending", className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
  };
  const { label, className } = config[status];
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border", className)}>
      {label}
    </span>
  );
}

function formatTimestamp(ts: string): string {
  const date = new Date(ts);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatAction(action: string): string {
  return action.replace(/_/g, " ");
}

interface SelectProps {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  className?: string;
}

function Select({ value, onChange, options, className }: SelectProps) {
  return (
    <div className={cn("relative", className)}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-card border border-border text-sm text-foreground rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:border-accent transition-colors cursor-pointer w-full capitalize"
      >
        {options.map((o) => (
          <option key={o} value={o} className="bg-card capitalize">
            {o}
          </option>
        ))}
      </select>
      <ChevronDown
        size={13}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
      />
    </div>
  );
}

interface Props {
  decisions: Decision[];
  onSelectDecision: (d: Decision) => void;
  selectedId: string | null;
}

export function DecisionsTable({ decisions, onSelectDecision, selectedId }: Props) {
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("All risks");
  const [agentFilter, setAgentFilter] = useState("All agents");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return decisions.filter((d) => {
      const matchSearch =
        !search ||
        d.id.toLowerCase().includes(search.toLowerCase()) ||
        d.agent.toLowerCase().includes(search.toLowerCase()) ||
        d.action.toLowerCase().includes(search.toLowerCase());

      const matchRisk =
        riskFilter === "All risks" ||
        getRiskLevel(d.risk_score) === riskFilter;

      const matchAgent =
        agentFilter === "All agents" || d.agent === agentFilter;

      return matchSearch && matchRisk && matchAgent;
    });
  }, [decisions, search, riskFilter, agentFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function handleFilterChange(fn: (v: string) => void) {
    return (v: string) => {
      setPage(1);
      fn(v);
    };
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search by ID, agent, or action…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full bg-card border border-border text-sm text-foreground placeholder:text-text-secondary/50 rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:border-accent transition-colors"
          />
        </div>

        <Select
          value={riskFilter}
          onChange={handleFilterChange(setRiskFilter)}
          options={RISK_OPTIONS as unknown as string[]}
          className="w-36"
        />

        <Select
          value={agentFilter}
          onChange={handleFilterChange(setAgentFilter)}
          options={AGENTS}
          className="w-44"
        />
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto rounded-xl border border-border min-h-0">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-border bg-panel/50">
              {["Decision ID", "Timestamp", "Agent", "Action", "Risk", "Status"].map((h) => (
                <th
                  key={h}
                  className="text-left px-4 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-16 text-text-secondary text-sm">
                  No decisions match the current filters.
                </td>
              </tr>
            ) : (
              paginated.map((decision, i) => (
                <motion.tr
                  key={decision.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.15, delay: i * 0.03 }}
                  onClick={() => onSelectDecision(decision)}
                  className={cn(
                    "border-b border-border cursor-pointer transition-colors",
                    selectedId === decision.id
                      ? "bg-accent/5 border-l-2 border-l-accent"
                      : "hover:bg-panel/50"
                  )}
                >
                  <td className="px-4 py-3.5">
                    <span className="font-mono text-xs text-accent font-semibold">
                      {decision.id}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-text-secondary whitespace-nowrap">
                    {formatTimestamp(decision.timestamp)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-foreground font-medium">{decision.agent}</span>
                  </td>
                  <td className="px-4 py-3.5 text-text-secondary capitalize">
                    {formatAction(decision.action)}
                  </td>
                  <td className="px-4 py-3.5">
                    <RiskBadge score={decision.risk_score} />
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={decision.status} />
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4 text-xs text-text-secondary">
        <span>
          {filtered.length === 0
            ? "No results"
            : `Showing ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, filtered.length)} of ${filtered.length}`}
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-1.5 rounded-md hover:bg-panel disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={14} />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
            .reduce<(number | "…")[]>((acc, p, idx, arr) => {
              if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("…");
              acc.push(p);
              return acc;
            }, [])
            .map((p, idx) =>
              p === "…" ? (
                <span key={`ellipsis-${idx}`} className="px-1">…</span>
              ) : (
                <button
                  key={p}
                  onClick={() => setPage(p as number)}
                  className={cn(
                    "w-7 h-7 rounded-md text-xs font-medium transition-colors",
                    currentPage === p
                      ? "bg-accent text-white"
                      : "hover:bg-panel text-text-secondary"
                  )}
                >
                  {p}
                </button>
              )
            )}

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-md hover:bg-panel disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
