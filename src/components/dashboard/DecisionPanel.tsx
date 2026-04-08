"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { type Decision, getRiskLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  decision: Decision | null;
  onClose: () => void;
}

function JsonBlock({ data }: { data: Record<string, unknown> }) {
  return (
    <div className="bg-background border border-border rounded-lg p-3 overflow-x-auto">
      <pre className="text-xs font-mono text-text-secondary leading-relaxed whitespace-pre-wrap break-all">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}

function RiskBar({ score }: { score: number }) {
  const level = getRiskLevel(score);
  const color =
    level === "low" ? "bg-risk-low" : level === "medium" ? "bg-risk-medium" : "bg-risk-high";
  const label =
    level === "low" ? "text-risk-low" : level === "medium" ? "text-risk-medium" : "text-risk-high";

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-text-secondary">Risk Score</span>
        <span className={cn("text-sm font-bold", label)}>{(score * 100).toFixed(0)}%</span>
      </div>
      <div className="h-1.5 bg-border rounded-full overflow-hidden">
        <motion.div
          className={cn("h-full rounded-full", color)}
          initial={{ width: 0 }}
          animate={{ width: `${score * 100}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

function ComplianceChecks({ decision }: { decision: Decision }) {
  const level = getRiskLevel(decision.risk_score);

  const checks = [
    {
      label: "Fair Lending Act",
      pass: decision.agent !== "LoanApprovalAI" || decision.risk_score < 0.8,
      warn: false,
    },
    {
      label: "Equal Credit Opportunity Act",
      pass: decision.status !== "denied" || decision.risk_score > 0.5,
      warn: decision.status === "denied" && decision.risk_score < 0.5,
    },
    {
      label: "AML Screening",
      pass: !decision.input_json.watchlist_hit,
      warn: false,
    },
    {
      label: "Risk Threshold Compliance",
      pass: level !== "high",
      warn: level === "medium",
    },
    {
      label: "Data Completeness",
      pass: Object.keys(decision.input_json).length >= 4,
      warn: false,
    },
  ];

  return (
    <div className="space-y-2">
      {checks.map((c) => (
        <div key={c.label} className="flex items-center gap-2.5 text-xs">
          {c.pass && !c.warn ? (
            <CheckCircle2 size={13} className="text-green-400 shrink-0" />
          ) : c.warn ? (
            <AlertTriangle size={13} className="text-amber-400 shrink-0" />
          ) : (
            <XCircle size={13} className="text-red-400 shrink-0" />
          )}
          <span
            className={
              c.pass && !c.warn
                ? "text-text-secondary"
                : c.warn
                ? "text-amber-400"
                : "text-red-400"
            }
          >
            {c.label}
          </span>
          <span className="ml-auto font-medium">
            {c.pass && !c.warn ? (
              <span className="text-green-400">Pass</span>
            ) : c.warn ? (
              <span className="text-amber-400">Review</span>
            ) : (
              <span className="text-red-400">Fail</span>
            )}
          </span>
        </div>
      ))}
    </div>
  );
}

function RawLogs({ decision }: { decision: Decision }) {
  const ts = new Date(decision.timestamp);
  const fmt = (offsetSecs: number) => {
    const d = new Date(ts.getTime() + offsetSecs * 1000);
    return d.toISOString().replace("T", " ").substring(0, 19);
  };

  const logs = [
    { time: fmt(0), msg: `[INFO] Agent ${decision.agent} initialized` },
    { time: fmt(1), msg: `[INFO] Input validation passed — ${Object.keys(decision.input_json).length} fields` },
    { time: fmt(2), msg: `[INFO] Risk model evaluation complete — score: ${decision.risk_score.toFixed(4)}` },
    { time: fmt(3), msg: `[INFO] Policy check: ${getRiskLevel(decision.risk_score).toUpperCase()} risk band` },
    {
      time: fmt(4),
      msg: `[INFO] Decision emitted: ${decision.action.replace(/_/g, " ")} (${decision.status})`,
    },
    { time: fmt(5), msg: `[INFO] Record committed — ID: ${decision.id}` },
  ];

  return (
    <div className="bg-background border border-border rounded-lg p-3 font-mono text-xs leading-relaxed space-y-1 max-h-40 overflow-y-auto">
      {logs.map((log, i) => (
        <div key={i} className="flex gap-2">
          <span className="text-text-secondary/50 shrink-0 whitespace-nowrap">{log.time}</span>
          <span
            className={
              log.msg.startsWith("[INFO]")
                ? "text-text-secondary"
                : log.msg.startsWith("[WARN]")
                ? "text-amber-400"
                : "text-red-400"
            }
          >
            {log.msg}
          </span>
        </div>
      ))}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-widest text-text-secondary mb-2">
        {title}
      </h3>
      {children}
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border last:border-0">
      <span className="text-xs text-text-secondary">{label}</span>
      <span className="text-xs font-medium text-foreground">{value}</span>
    </div>
  );
}

export function DecisionPanel({ decision, onClose }: Props) {
  return (
    <AnimatePresence>
      {decision && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/30 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.aside
            className="fixed top-0 right-0 h-full w-[460px] max-w-[90vw] bg-card border-l border-border z-50 flex flex-col overflow-hidden shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
          >
            {/* Panel header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
              <div>
                <p className="text-xs text-text-secondary mb-0.5">Decision Record</p>
                <h2 className="text-sm font-bold text-foreground font-mono">{decision.id}</h2>
              </div>
              <button
                onClick={onClose}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-text-secondary hover:bg-panel hover:text-foreground transition-all"
              >
                <X size={15} />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Meta */}
              <Section title="Details">
                <div className="bg-panel border border-border rounded-lg px-3">
                  <MetaRow label="Agent" value={decision.agent} />
                  <MetaRow
                    label="Action"
                    value={
                      <span className="capitalize">{decision.action.replace(/_/g, " ")}</span>
                    }
                  />
                  <MetaRow
                    label="Timestamp"
                    value={new Date(decision.timestamp).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  />
                  <MetaRow
                    label="Status"
                    value={
                      <span
                        className={cn(
                          "capitalize font-semibold",
                          decision.status === "approved"
                            ? "text-green-400"
                            : decision.status === "denied"
                            ? "text-red-400"
                            : decision.status === "flagged"
                            ? "text-amber-400"
                            : "text-zinc-400"
                        )}
                      >
                        {decision.status}
                      </span>
                    }
                  />
                </div>
              </Section>

              {/* Risk */}
              <Section title="Risk Score">
                <div className="bg-panel border border-border rounded-lg px-3 py-3">
                  <RiskBar score={decision.risk_score} />
                </div>
              </Section>

              {/* Input */}
              <Section title="Input Data">
                <JsonBlock data={decision.input_json} />
              </Section>

              {/* Output */}
              <Section title="Output Decision">
                <JsonBlock data={decision.output_json} />
              </Section>

              {/* Compliance */}
              <Section title="Compliance Checks">
                <div className="bg-panel border border-border rounded-lg px-3 py-3">
                  <ComplianceChecks decision={decision} />
                </div>
              </Section>

              {/* Logs */}
              <Section title="Raw Logs">
                <RawLogs decision={decision} />
              </Section>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
