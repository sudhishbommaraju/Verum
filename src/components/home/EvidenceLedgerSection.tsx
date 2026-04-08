"use client";

import { SectionReveal } from "@/components/SectionReveal";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

// Fake ledger data
const LEDGER_ROWS = Array.from({ length: 20 }).map((_, i) => {
  const isWarning = Math.random() > 0.8;
  const isError = Math.random() > 0.95;
  const status = isError ? "Block" : isWarning ? "Flag" : "Pass";
  
  return {
    id: `row-${i}`,
    timestamp: new Date(Date.now() - i * 14000).toISOString().split('T')[1].substring(0,8) + "." + Math.floor(Math.random()*999),
    agent: ["CustomerSupport", "TradingBot", "DocParser", "FraudDetect"][Math.floor(Math.random() * 4)],
    decision: ["Refund_Approved", "Trade_Execute", "Extract_Entities", "Flag_Account", "Generate_Response"][Math.floor(Math.random() * 5)],
    confidence: (80 + Math.random() * 19).toFixed(1) + "%",
    hash: Math.random().toString(16).substring(2, 10).toUpperCase() + "..." + Math.random().toString(16).substring(2, 6).toUpperCase(),
    policy: ["P-102", "P-304", "P-991", "Global_1"][Math.floor(Math.random()*4)],
    status,
  };
});

export function EvidenceLedgerSection() {
  return (
    <section className="py-24 bg-card/50 border-y border-border overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-6">
        <SectionReveal className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">Cryptographic Evidence Ledger</h2>
          <p className="text-text-secondary max-w-2xl mx-auto text-lg leading-relaxed">
            Every agent action is hashed and chained into an immutable ledger. 
            When regulators ask "<span className="italic text-text-primary text-opacity-80">Why did the model do this?</span>", you have the exact cryptographically verifiable answer.
          </p>
        </SectionReveal>

        <SectionReveal delay={0.2}>
          <div className="relative rounded-xl border border-border bg-panel overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="grid grid-cols-6 md:grid-cols-7 gap-4 px-6 py-4 border-b border-border bg-card/80 text-xs font-semibold text-text-secondary uppercase tracking-wider backdrop-blur-sm relative z-10">
              <div className="col-span-1">Timestamp</div>
              <div className="col-span-1 hidden md:block">Agent</div>
              <div className="col-span-2">Decision</div>
              <div className="col-span-1 text-right">Confidence</div>
              <div className="col-span-1 text-center font-mono">Hash</div>
              <div className="col-span-1 text-right">Policy</div>
            </div>

            {/* Scrolling Body */}
            <div className="relative h-[400px] overflow-hidden bg-background/50 flex flex-col justify-end">
              {/* Fade top */}
              <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-panel to-transparent z-10 pointer-events-none" />
              
              <div className="animate-[scrollUp_30s_linear_infinite] flex flex-col-reverse">
                {[...LEDGER_ROWS, ...LEDGER_ROWS].map((row, i) => (
                  <div 
                    key={`${row.id}-${i}`} 
                    className={`
                      grid grid-cols-6 md:grid-cols-7 gap-4 px-6 py-4 border-b border-border/50 text-sm items-center
                      hover:bg-card/50 transition-colors
                      ${i === 0 ? "bg-accent/5 ring-1 ring-inset ring-accent/30 shadow-[inset_0_0_20px_rgba(47,107,255,0.1)] relative" : ""}
                    `}
                  >
                    {/* Glow for newest */}
                    {i === 0 && <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent shadow-[0_0_10px_#2F6BFF]" />}
                    
                    <div className="col-span-1 text-text-secondary font-mono text-xs">{row.timestamp}</div>
                    <div className="col-span-1 hidden md:block text-text-primary">{row.agent}</div>
                    <div className="col-span-2 text-foreground font-medium flex items-center gap-2">
                       {row.status === "Pass" && <CheckCircle2 size={14} className="text-green-500" />}
                       {row.status === "Flag" && <AlertTriangle size={14} className="text-yellow-500" />}
                       {row.status === "Block" && <XCircle size={14} className="text-red-500" />}
                       <span className="truncate">{row.decision}</span>
                    </div>
                    <div className="col-span-1 text-right font-mono text-xs text-text-secondary">{row.confidence}</div>
                    <div className="col-span-1 text-center font-mono text-xs text-text-secondary bg-black/20 py-1 rounded border border-border/50 overflow-hidden text-ellipsis whitespace-nowrap px-1">
                      {row.hash}
                    </div>
                    <div className="col-span-1 text-right text-accent font-mono text-xs">{row.policy}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
