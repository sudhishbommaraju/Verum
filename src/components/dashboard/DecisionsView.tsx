"use client";

import { useState } from "react";
import { DecisionsTable } from "./DecisionsTable";
import { DecisionPanel } from "./DecisionPanel";
import type { Decision } from "@/lib/types";

interface Props {
  decisions: Decision[];
}

export function DecisionsView({ decisions }: Props) {
  const [selected, setSelected] = useState<Decision | null>(null);
  const [aiDecision, setAiDecision] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generateAiDecision() {
    setLoading(true);
    setError(null);
    setAiDecision(null);
    try {
      const res = await fetch("/api/demo-agent", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Unknown error");
      setAiDecision(data.ai_response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex items-start gap-4">
        <button
          onClick={generateAiDecision}
          disabled={loading}
          className="shrink-0 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {loading ? "Generating…" : "Generate AI Decision"}
        </button>
        {error && (
          <p className="text-sm text-red-500 pt-2">{error}</p>
        )}
        {aiDecision && (
          <div className="flex-1 rounded-lg border border-accent/20 bg-accent/5 px-4 py-2 text-sm text-foreground">
            <span className="font-semibold text-accent mr-2">FraudDetectionAgent:</span>
            {aiDecision}
          </div>
        )}
      </div>
      <DecisionsTable
        decisions={decisions}
        onSelectDecision={setSelected}
        selectedId={selected?.id ?? null}
      />
      <DecisionPanel decision={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
