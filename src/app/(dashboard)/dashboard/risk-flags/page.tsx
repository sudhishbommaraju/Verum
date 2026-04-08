import { TopNav } from "@/components/dashboard/TopNav";
import { MOCK_DECISIONS } from "@/lib/mock-data";
import { getRiskLevel } from "@/lib/types";
import { ShieldAlert } from "lucide-react";

export default function RiskFlagsPage() {
  const highRisk = MOCK_DECISIONS.filter(
    (d) => getRiskLevel(d.risk_score) === "high"
  );

  return (
    <>
      <TopNav title="Risk Flags" subtitle={`${highRisk.length} high-risk decisions`} />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="space-y-3">
          {highRisk.map((d) => (
            <div
              key={d.id}
              className="flex items-start gap-4 p-4 bg-card border border-red-500/20 rounded-xl"
            >
              <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0">
                <ShieldAlert size={15} className="text-red-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs text-accent font-semibold">{d.id}</span>
                  <span className="text-xs text-red-400 font-semibold">
                    Risk {(d.risk_score * 100).toFixed(0)}%
                  </span>
                </div>
                <p className="text-sm text-foreground font-medium capitalize">
                  {d.action.replace(/_/g, " ")}
                </p>
                <p className="text-xs text-text-secondary mt-0.5">
                  {d.agent} · {new Date(d.timestamp).toLocaleString()}
                </p>
              </div>
              <span className="text-xs bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-1 rounded-md font-semibold shrink-0">
                High Risk
              </span>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
