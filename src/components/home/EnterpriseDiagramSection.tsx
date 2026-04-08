"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Shield, Database, Activity, FileText } from 'lucide-react';

const SectionReveal = ({ children }: { children: React.ReactNode }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
    {children}
  </motion.div>
);

const STAGES = [
  { 
    id: 'agents', 
    label: 'AI Agents', 
    desc: 'U.S. financial decision source',
    tooltip: 'Autonomous decision systems running in U.S. regulated environments',
    icon: Zap 
  },
  { 
    id: 'ingest', 
    label: 'Verum Ingest', 
    desc: 'High-speed capture API',
    tooltip: 'Structured decision capture and normalization',
    icon: Shield 
  },
  { 
    id: 'ledger', 
    label: 'Evidence Ledger', 
    desc: 'WORM compliant storage',
    tooltip: 'Append-only hash chained decision store',
    icon: Database 
  },
  { 
    id: 'observability', 
    label: 'Observability', 
    desc: 'Policy & security monitoring',
    tooltip: 'Real-time monitoring of model behavior',
    icon: Activity 
  },
  { 
    id: 'audit', 
    label: 'Audit Export', 
    desc: 'Automated SR 11-7 reports',
    tooltip: 'Regulator-ready compliance reporting',
    icon: FileText 
  }
];

const THROUGHPUT_SEQUENCE = [12, 24, 31, 18];

export function EnterpriseDiagramSection() {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [throughputIndex, setThroughputIndex] = useState(0);

  // Cycle throughput numbers
  useEffect(() => {
    const interval = setInterval(() => {
      setThroughputIndex((prev) => (prev + 1) % THROUGHPUT_SEQUENCE.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const currentThroughput = THROUGHPUT_SEQUENCE[throughputIndex];
  // Calculate percentage based on max value (31)
  const barWidth = `${(currentThroughput / 35) * 100}%`;

  return (
    <section className="w-full bg-background py-32 border-y border-border overflow-hidden">
      <SectionReveal>
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col items-center">
          
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-32 tracking-tight">
            Built for Enterprise AI Governance
          </h2>

          {/* Infrastructure Pipeline */}
          <div className="relative w-full h-[120px] flex items-center justify-between mb-24">
            
            {/* Background Line */}
            <div className={`absolute left-[50px] right-[50px] top-1/2 -translate-y-1/2 h-[1px] bg-border transition-colors duration-500 z-0 ${hoveredNode ? 'bg-accent/40' : ''}`} />
            
            {/* Animated Packet Loop */}
            <div className="absolute left-[50px] right-[50px] top-1/2 -translate-y-1/2 z-10 pointer-events-none">
               <motion.div
                 className="w-2 h-2 rounded-full bg-accent shadow-[0_0_15px_#2F6BFF] absolute top-1/2 -translate-y-1/2 -ml-1"
                 animate={{ left: ["0%", "100%", "0%"] }}
                 transition={{ duration: 6, ease: "linear", repeat: Infinity }}
               />
            </div>

            {/* Nodes */}
            {STAGES.map((stage, i) => {
              const Icon = stage.icon;
              const isHovered = hoveredNode === stage.id;
              
              return (
                <div 
                  key={stage.id} 
                  className="relative z-20 flex flex-col items-center group w-40 cursor-default"
                  onMouseEnter={() => setHoveredNode(stage.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                >
                  {/* Tooltip */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute bottom-full mb-6 w-56 p-3 bg-panel border border-accent/20 rounded-lg shadow-2xl text-center pointer-events-none"
                      >
                         <p className="text-xs text-text-primary font-medium">{stage.tooltip}</p>
                         {/* Arrow */}
                         <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] border-solid border-t-panel border-t-[6px] border-x-transparent border-x-[6px] border-b-0" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Icon Node */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${isHovered ? 'bg-accent/15 border border-accent shadow-[0_0_20px_rgba(47,107,255,0.3)]' : 'bg-background border border-border group-hover:border-accent/40'}`}>
                    <Icon size={18} className={isHovered ? 'text-accent' : 'text-text-secondary'} />
                  </div>
                  
                  {/* Labels */}
                  <div className="mt-6 text-center">
                    <div className={`text-xs font-bold uppercase tracking-wider mb-2 transition-colors ${isHovered ? 'text-accent' : 'text-foreground'}`}>
                      {stage.label}
                    </div>
                    <div className="text-[10px] text-text-secondary w-full leading-relaxed">
                      {stage.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Throughput Bar */}
          <div className="w-full max-w-[500px] flex flex-col gap-3 mt-12 opacity-80 hover:opacity-100 transition-opacity">
            <div className="flex justify-between items-end">
              <span className="text-[10px] font-black text-text-secondary uppercase tracking-widest leading-none">
                Real-Time Decision Throughput
              </span>
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={currentThroughput}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="text-xl font-mono font-bold text-foreground tabular-nums flex items-baseline"
                >
                  {currentThroughput}<span className="text-[10px] text-text-secondary ml-1 lowercase font-medium">/sec</span>
                </motion.div>
              </AnimatePresence>
            </div>
            
            <div className="h-[1px] w-full bg-border relative">
              <motion.div 
                className="absolute top-0 left-0 h-[2px] -mt-[0.5px] bg-accent shadow-[0_0_10px_#2F6BFF]"
                initial={{ width: 0 }}
                animate={{ width: barWidth }}
                transition={{ duration: 1, ease: "easeInOut" }}
              />
            </div>
          </div>

        </div>
      </SectionReveal>
    </section>
  );
}
