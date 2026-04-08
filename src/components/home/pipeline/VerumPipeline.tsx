"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Database, Activity, FileText, Play, Pause, RotateCcw } from 'lucide-react';
import { AgentNode, PipelineStageNode, AGENTS } from './PipelineParts';
import { ThroughputBar } from './ThroughputBar';

// Helper for typewriter text
export const TypewriterOverlay = ({ text, step }: { text: string; step: number }) => {
  const [displayText, setDisplayText] = useState('');
  useEffect(() => {
    let currentText = '';
    let index = 0;
    const interval = setInterval(() => {
      if (index < text.length) {
        currentText += text[index];
        setDisplayText(currentText);
        index++;
      } else {
        clearInterval(interval);
      }
    }, 20);
    return () => clearInterval(interval);
  }, [text]);

  return (
    <div className="absolute top-32 left-12 z-20 w-[400px] pointer-events-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-panel border border-accent/20 backdrop-blur-md p-6 rounded-xl shadow-2xl relative"
        >
          <div className="absolute top-0 left-0 bottom-0 w-1 bg-accent" />
          <div className="flex items-center gap-2 mb-3">
            <div className="text-[10px] font-black text-accent bg-accent/10 px-2 py-0.5 rounded uppercase tracking-widest leading-none">
              Pipeline Step {step}
            </div>
          </div>
          <p className="text-base font-bold text-foreground leading-relaxed font-mono">
            {displayText}
            <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.8 }} className="inline-block w-2 h-4 ml-1 bg-accent" />
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

// Simple Ledger Row type
export interface LedgerRow {
  id: string;
  timestamp: string;
  agent: string;
  decision: string;
  policy: string;
  hash: string;
}

export const LedgerOverlay = ({ rows }: { rows: LedgerRow[] }) => (
  <div className="absolute top-32 right-12 z-20 w-[380px] bg-panel/80 backdrop-blur-md border border-border rounded-xl shadow-3xl overflow-hidden">
     <div className="px-5 py-3 border-b border-border bg-card/50 flex justify-between items-center">
        <h3 className="text-[10px] font-black text-foreground uppercase tracking-widest">Evidence Ledger</h3>
        <span className="flex items-center gap-1.5 text-[9px] text-text-secondary uppercase tracking-tight">
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" /> Live Audit Trail
        </span>
     </div>
     <div className="p-2 space-y-1 overflow-hidden h-[300px]">
        <AnimatePresence initial={false}>
          {rows.slice(0, 5).map((row) => (
            <motion.div
              key={row.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-background border border-border/50 rounded-lg flex flex-col gap-1"
            >
              <div className="flex justify-between text-[8px] text-text-secondary font-mono uppercase">
                <span>{row.timestamp}</span>
                <span className="text-accent">{row.policy}</span>
              </div>
              <div className="text-[11px] font-bold text-foreground">{row.agent} : {row.decision}</div>
              <div className="text-[9px] text-text-secondary font-mono opacity-60 truncate">SHA3: {row.hash}</div>
            </motion.div>
          ))}
        </AnimatePresence>
     </div>
  </div>
);

const STEPS = [
  { text: "AI agent evaluates U.S. transaction (BSA/AML Compliance Check).", activeStage: 'agents' },
  { text: "Decision metadata sent to Verum ingest endpoint via low-latency SDK.", activeStage: 'ingest' },
  { text: "Immutable record generated with cryptographic hash chaining.", activeStage: 'ingest' },
  { text: "Evidence stored in append-only ledger for regulatory audit readiness.", activeStage: 'ledger' },
  { text: "Real-time observability dashboard updated with decision confidence.", activeStage: 'metrics' },
  { text: "Audit-ready compliance trail (SR 11-7) created instantly.", activeStage: 'audit' },
];

interface PacketData {
  id: number;
  agentId: string;
}

export default function VerumPipeline() {
  const [packets, setPackets] = useState<PacketData[]>([]);
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [ledgerRows, setLedgerRows] = useState<LedgerRow[]>([]);
  
  const packetIdRef = useRef(0);

  const emitPacket = useCallback((agentId: string) => {
    const id = packetIdRef.current++;
    setPackets((prev) => [...prev, { id, agentId }]);
    
    // Auto-progress step sequence on manual trigger
    setStep(1);

    // Finalize packet lifecycle
    setTimeout(() => {
      setPackets((prev) => prev.filter(p => p.id !== id));
      
      setLedgerRows(prev => [{
        id: Math.random().toString(),
        timestamp: new Date().toLocaleTimeString(),
        agent: AGENTS.find(a => a.id === agentId)?.name || 'AI Agent',
        decision: 'Decision_Captured',
        policy: 'AML-BSA-v4',
        hash: Math.random().toString(16).substring(2, 14).toUpperCase()
      }, ...prev]);
    }, 3000);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      const randomAgent = AGENTS[Math.floor(Math.random() * AGENTS.length)];
      emitPacket(randomAgent.id);
      setStep((s) => (s + 1) % STEPS.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPlaying, emitPacket]);

  return (
    <section className="relative w-full h-[90vh] bg-background border-y border-border overflow-hidden flex flex-col items-center justify-center py-20">
      {/* Subtle animated background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1F232B_0.5px,transparent_0.5px),linear-gradient(to_bottom,#1F232B_0.5px,transparent_0.5px)] bg-[size:50px_50px] opacity-[0.1] -z-10" />

      {/* Main Container */}
      <div className="max-w-[1200px] w-full flex flex-col items-center gap-24 relative px-6">
        
        <div className="text-center">
           <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">Infrastructure Pipeline</h2>
           <p className="text-xs text-text-secondary uppercase tracking-[0.4em] font-black opacity-60">
             End-to-End Decision Observability Protocol
           </p>
        </div>

        <div className="w-full flex items-center justify-between h-[1px] bg-border/20 relative my-12">
          {/* Main Conduit Line */}
          <div className="absolute inset-x-0 h-[1px] bg-accent/20" />
          
          {/* Vertical Agent Stack (Left) */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 flex flex-col w-[260px] z-20">
            {AGENTS.map((agent) => (
              <AgentNode key={agent.id} agent={agent} onEmit={emitPacket} />
            ))}
          </div>

          {/* Pipeline Stage Nodes (Along the conduit) */}
          <div className="absolute left-[350px] right-[50px] top-1/2 -translate-y-1/2 flex items-center justify-between px-10 z-10">
             <PipelineStageNode label="Verum Ingest" icon={Shield} active={step >= 1} />
             <PipelineStageNode label="Evidence Store" icon={Database} active={step >= 3} />
             <PipelineStageNode label="Observability" icon={Activity} active={step >= 4} />
             <PipelineStageNode label="Audit-Package" icon={FileText} active={step >= 5} />
          </div>

          {/* SVG Canvas for Packets */}
          <svg className="absolute inset-0 w-full h-[400px] -top-[200px] pointer-events-none z-0">
             <AnimatePresence>
                {packets.map((packet) => (
                   <motion.circle
                     key={packet.id}
                     r="3.5"
                     fill="#2F6BFF"
                     initial={{ cx: 280, cy: 200, opacity: 0 }}
                     animate={{ cx: 950, cy: 200, opacity: 1 }}
                     exit={{ opacity: 0, scale: 0 }}
                     transition={{ duration: 3, ease: "linear" }}
                     className="shadow-[0_0_10px_#2F6BFF]"
                   />
                ))}
             </AnimatePresence>
          </svg>
        </div>

        {/* Real-Time Load Monitor */}
        <ThroughputBar activePackets={packets.length} />
      </div>

      {/* Logic Overlays */}
      <TypewriterOverlay text={STEPS[step].text} step={step + 1} />
      <LedgerOverlay rows={ledgerRows} />

      {/* Global Controls */}
      <div className="absolute top-12 right-12 flex items-center gap-3 bg-panel/80 backdrop-blur-md border border-border p-2 rounded-full shadow-2xl z-50 scale-90">
        <button 
          onClick={() => setIsPlaying(!isPlaying)}
          className="w-10 h-10 rounded-full flex items-center justify-center bg-accent text-white hover:bg-accent-hover transition-colors shadow-lg"
        >
          {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
        </button>
        <button 
          onClick={() => { setStep(0); setPackets([]); setLedgerRows([]); }}
          className="w-10 h-10 rounded-full flex items-center justify-center bg-panel border border-border text-text-secondary hover:text-foreground transition-colors"
        >
          <RotateCcw size={18} />
        </button>
      </div>
    </section>
  );
}
