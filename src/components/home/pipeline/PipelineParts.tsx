"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Shield, Database, Activity, FileText } from 'lucide-react';

export interface Agent {
  id: string;
  name: string;
  desc: string;
}

export const AGENTS: Agent[] = [
  { id: 'aml', name: 'U.S. AML Agent', desc: 'Financial crime surveillance (BSA compliant)' },
  { id: 'fraud', name: 'Fraud Detection Agent', desc: 'Real-time transaction risk scoring' },
  { id: 'loan', name: 'Loan Approval Agent', desc: 'Automated credit decisioning infrastructure' },
  { id: 'trading', name: 'Trading Surveillance Agent', desc: 'SEC/CFTC market monitoring' },
];

export function AgentNode({ agent, onEmit }: { agent: Agent; onEmit: (id: string) => void }) {
  return (
    <div className="relative group w-full mb-6 last:mb-0">
      <motion.button
        whileHover={{ x: 5 }}
        onClick={() => onEmit(agent.id)}
        className="flex items-center gap-4 w-full p-4 rounded-xl border border-border bg-card/40 hover:border-accent/40 hover:bg-accent/5 transition-all text-left"
      >
        <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent/20 transition-colors">
          <Zap size={18} fill="currentColor" fillOpacity={0.2} />
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-black text-text-secondary uppercase tracking-widest mb-1 opacity-60">Source</span>
          <span className="text-sm font-bold text-foreground">{agent.name}</span>
        </div>
      </motion.button>

      {/* Tooltip */}
      <div className="absolute left-[105%] top-1/2 -translate-y-1/2 px-3 py-2 bg-panel border border-border shadow-2xl rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 min-w-[200px]">
        <div className="text-[10px] font-bold text-accent uppercase tracking-widest mb-1 px-1.5 py-0.5 border border-accent/20 bg-accent/5 rounded-sm inline-block">
          Pipeline Source
        </div>
        <p className="text-xs text-text-secondary font-medium leading-relaxed">
          {agent.desc}
        </p>
      </div>
    </div>
  );
}

export function PipelineStageNode({ label, icon: Icon, active }: { label: string; icon: any; active?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-4 group">
      <div className={`
        w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500
        ${active ? 'bg-accent/10 border-2 border-accent shadow-[0_0_25px_rgba(47,107,255,0.4)]' : 'bg-panel border border-border hover:border-accent/30'}
      `}>
        <Icon size={24} className={active ? 'text-accent' : 'text-text-secondary'} />
      </div>
      <div className="text-center">
        <span className={`text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${active ? 'text-accent' : 'text-text-secondary'}`}>
          {label}
        </span>
      </div>
    </div>
  );
}
