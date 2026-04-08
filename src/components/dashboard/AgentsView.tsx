"use client";

import { useState } from "react";
import { Plus, Bot } from "lucide-react";
import { motion } from "framer-motion";
import { RegisterAgentModal } from "./RegisterAgentModal";
import type { Agent, RiskLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

// ─── Risk Level Badge ────────────────────────────────────────────────────────
function RiskLevelBadge({ level }: { level: RiskLevel | null }) {
  if (!level) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border bg-zinc-500/10 text-zinc-400 border-zinc-500/20">
        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
        Unknown
      </span>
    );
  }

  const config: Record<RiskLevel, { label: string; className: string; dot: string }> = {
    low: {
      label: "Low",
      className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
      dot: "bg-zinc-400",
    },
    medium: {
      label: "Medium",
      className: "bg-amber-500/10 text-amber-400 border-amber-500/20",
      dot: "bg-amber-400",
    },
    high: {
      label: "High",
      className: "bg-red-500/10 text-red-400 border-red-500/20",
      dot: "bg-red-400",
    },
  };

  const { label, className, dot } = config[level];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border",
        className
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full", dot)} />
      {label}
    </span>
  );
}

// ─── Empty State ─────────────────────────────────────────────────────────────
function EmptyState({ onRegister }: { onRegister: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4">
        <Bot size={22} className="text-accent" />
      </div>
      <p className="text-sm font-semibold text-foreground mb-1">No agents registered</p>
      <p className="text-xs text-text-secondary mb-5">
        Register your first AI agent to start tracking decisions.
      </p>
      <button
        onClick={onRegister}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-all"
      >
        <Plus size={14} />
        Register Agent
      </button>
    </div>
  );
}

// ─── AgentsView ───────────────────────────────────────────────────────────────
interface Props {
  initialAgents: Agent[];
}

export function AgentsView({ initialAgents }: Props) {
  const [agents, setAgents] = useState<Agent[]>(initialAgents);
  const [modalOpen, setModalOpen] = useState(false);

  function handleCreated(agent: Agent) {
    setAgents((prev) => [agent, ...prev]);
    setModalOpen(false);
  }

  return (
    <>
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-5">
        <p className="text-xs text-text-secondary">
          {agents.length} agent{agents.length !== 1 ? "s" : ""} registered
        </p>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-all"
        >
          <Plus size={14} />
          Register Agent
        </button>
      </div>

      {agents.length === 0 ? (
        <EmptyState onRegister={() => setModalOpen(true)} />
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-border bg-panel/50">
                {["Agent", "Owner", "Description", "Risk Level", "Registered"].map((h) => (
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
              {agents.map((agent, i) => (
                <motion.tr
                  key={agent.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.15, delay: i * 0.04 }}
                  className="border-b border-border last:border-0 hover:bg-panel/40 transition-colors"
                >
                  {/* Agent name + icon */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                        <Bot size={13} className="text-accent" />
                      </div>
                      <span className="font-medium text-foreground">{agent.name}</span>
                    </div>
                  </td>

                  {/* Owner */}
                  <td className="px-4 py-3.5 text-text-secondary">
                    {agent.owner ?? <span className="text-text-secondary/40">—</span>}
                  </td>

                  {/* Description */}
                  <td className="px-4 py-3.5 text-text-secondary max-w-xs">
                    <span className="line-clamp-1">
                      {agent.description ?? <span className="text-text-secondary/40">—</span>}
                    </span>
                  </td>

                  {/* Risk Level badge */}
                  <td className="px-4 py-3.5">
                    <RiskLevelBadge level={agent.risk_level} />
                  </td>

                  {/* Created at */}
                  <td className="px-4 py-3.5 text-text-secondary whitespace-nowrap">
                    {new Date(agent.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Register Modal */}
      {modalOpen && (
        <RegisterAgentModal
          onClose={() => setModalOpen(false)}
          onCreated={handleCreated}
        />
      )}
    </>
  );
}
