"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { Agent } from "@/lib/types";

interface Props {
  onClose: () => void;
  onCreated: (agent: Agent) => void;
}

const RISK_LEVELS = ["low", "medium", "high"] as const;

export function RegisterAgentModal({ onClose, onCreated }: Props) {
  const [name, setName] = useState("");
  const [owner, setOwner] = useState("");
  const [description, setDescription] = useState("");
  const [riskLevel, setRiskLevel] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Agent name is required.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          owner: owner.trim() || undefined,
          description: description.trim() || undefined,
          risk_level: riskLevel || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create agent");

      onCreated(data as Agent);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md pointer-events-auto">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div>
              <h2 className="text-sm font-bold text-foreground">Register Agent</h2>
              <p className="text-xs text-text-secondary mt-0.5">Add a new AI agent to the registry</p>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-text-secondary hover:bg-panel hover:text-foreground transition-all"
            >
              <X size={15} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
            {/* Agent Name */}
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1.5 uppercase tracking-wider">
                Agent Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. FraudDetectionAgent"
                className="w-full bg-background border border-border text-sm text-foreground placeholder:text-text-secondary/50 rounded-lg px-3 py-2 focus:outline-none focus:border-accent transition-colors"
              />
            </div>

            {/* Owner */}
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1.5 uppercase tracking-wider">
                Owner
              </label>
              <input
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="e.g. Risk Team"
                className="w-full bg-background border border-border text-sm text-foreground placeholder:text-text-secondary/50 rounded-lg px-3 py-2 focus:outline-none focus:border-accent transition-colors"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1.5 uppercase tracking-wider">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What does this agent do?"
                rows={3}
                className="w-full bg-background border border-border text-sm text-foreground placeholder:text-text-secondary/50 rounded-lg px-3 py-2 focus:outline-none focus:border-accent transition-colors resize-none"
              />
            </div>

            {/* Risk Level */}
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1.5 uppercase tracking-wider">
                Risk Level
              </label>
              <div className="flex gap-2">
                {RISK_LEVELS.map((level) => {
                  const selected = riskLevel === level;
                  const color =
                    level === "high"
                      ? selected
                        ? "bg-red-500/20 text-red-400 border-red-500/50"
                        : "border-border text-text-secondary hover:border-red-500/30 hover:text-red-400"
                      : level === "medium"
                      ? selected
                        ? "bg-amber-500/20 text-amber-400 border-amber-500/50"
                        : "border-border text-text-secondary hover:border-amber-500/30 hover:text-amber-400"
                      : selected
                      ? "bg-zinc-500/20 text-zinc-300 border-zinc-500/50"
                      : "border-border text-text-secondary hover:border-zinc-500/30 hover:text-zinc-300";

                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setRiskLevel(selected ? "" : level)}
                      className={`flex-1 py-2 rounded-lg border text-xs font-semibold capitalize transition-all ${color}`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Error */}
            {error && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2 rounded-lg border border-border text-sm font-medium text-text-secondary hover:bg-panel hover:text-foreground transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {submitting ? "Registering…" : "Register Agent"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
