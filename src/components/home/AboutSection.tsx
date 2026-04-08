"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Cpu, Code2, Database, LayoutDashboard, FileCheck } from "lucide-react";
import { useState, useEffect } from "react";

const SectionReveal = ({ children }: { children: React.ReactNode }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
    {children}
  </motion.div>
);

const STAGES = [
  { id: 'agent', label: 'AI Agent', tooltip: 'Autonomous decision source', icon: Cpu },
  { id: 'sdk', label: 'Verum SDK', tooltip: 'Two-line integration for capture', icon: Code2 },
  { id: 'ledger', label: 'Evidence Ledger', tooltip: 'Append-only immutable record', icon: Database },
  { id: 'inventory', label: 'Model Inventory', tooltip: 'Automatic SR 11-7 model documentation', icon: LayoutDashboard },
  { id: 'audit', label: 'Audit Export', tooltip: 'Regulator-ready evidence', icon: FileCheck },
];

export function AboutSection() {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [typewriterText, setTypewriterText] = useState("");
  const targetText = "Decision captured → hashed → stored → observable → audit-ready";

  useEffect(() => {
    let currentText = "";
    let index = 0;
    const interval = setInterval(() => {
      if (index < targetText.length) {
        currentText += targetText[index];
        setTypewriterText(currentText);
        index++;
      } else {
        // Reset after a long pause to loop the typing effect
        setTimeout(() => {
           setTypewriterText("");
           index = 0;
        }, 5000);
      }
    }, 40);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="w-full bg-background py-32 border-b border-border overflow-hidden relative">
      <div className="max-w-[1200px] mx-auto px-6 relative z-10 flex flex-col items-center">
        
        {/* Top Prose */}
        <SectionReveal>
          <div className="flex flex-col items-center text-center max-w-[800px] mb-24">
            <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6 tracking-tight">What is Verum?</h2>
            <p className="text-text-secondary text-lg leading-relaxed">
              Verum is an enterprise-grade compliance primitive. We provide the infrastructure necessary to capture, cryptographically hash, and store AI decisions without impacting the latency of your mission-critical models.
            </p>
          </div>
        </SectionReveal>

        {/* Full-width Architecture Diagram */}
        <SectionReveal>
          <div className="w-full relative h-[300px] flex flex-col items-center justify-center bg-transparent">
            {/* Floating background grid */}
            <div className="absolute inset-x-0 top-0 bottom-0 bg-[linear-gradient(to_right,#1F232B_1px,transparent_1px),linear-gradient(to_bottom,#1F232B_1px,transparent_1px)] bg-[size:40px_40px] opacity-[0.1]" />

            {/* Typewriter Text */}
            <div className="absolute top-0 flex items-center justify-center w-full">
               <p className="text-[11px] font-mono font-bold text-accent tracking-widest uppercase bg-background px-4 py-1 rounded shadow-[0_0_15px_rgba(47,107,255,0.15)]">
                 {typewriterText}
                 <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.8 }} className="inline-block w-1.5 h-3 ml-1 bg-accent align-middle" />
               </p>
            </div>

            {/* Horizontal Pathway container */}
            <div className="relative w-full max-w-[1000px] mt-8 flex items-center justify-between">
               
               {/* Main Line */}
               <div className="absolute left-[40px] right-[40px] top-1/2 -translate-y-1/2 h-[1px] bg-[#1F232B] z-0" />
               
               {/* Packet Animation */}
               <div className="absolute left-[40px] right-[40px] top-1/2 -translate-y-1/2 z-10 pointer-events-none">
                 {/* Trail Effect */}
                 <motion.div
                   className="absolute h-[1px] bg-gradient-to-r from-transparent via-accent to-accent top-1/2 -translate-y-1/2 w-32 -ml-32"
                   animate={{ left: ["0%", "100%", "0%"] }}
                   transition={{ duration: 4, ease: "linear", repeat: Infinity }}
                 />
                 {/* Packet Head */}
                 <motion.div
                   className="w-2 h-2 rounded-full border border-white bg-accent shadow-[0_0_15px_#2F6BFF] absolute top-1/2 -translate-y-1/2 -ml-1"
                   animate={{ left: ["0%", "100%", "0%"] }}
                   transition={{ duration: 4, ease: "linear", repeat: Infinity }}
                 />
               </div>

               {/* Diagram Nodes */}
               {STAGES.map((stage) => {
                 const Icon = stage.icon;
                 const isHovered = hoveredNode === stage.id;

                 return (
                   <div 
                     key={stage.id} 
                     className="relative z-20 flex flex-col items-center group w-32 cursor-default"
                     onMouseEnter={() => setHoveredNode(stage.id)}
                     onMouseLeave={() => setHoveredNode(null)}
                   >
                     {/* Static Glow underneath node */}
                     <div className="absolute top-[18px] left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-background rounded-full z-0" />

                     {/* Custom Tooltip */}
                     <AnimatePresence>
                       {isHovered && (
                         <motion.div
                           initial={{ opacity: 0, y: 15 }}
                           animate={{ opacity: 1, y: 0 }}
                           exit={{ opacity: 0, y: 10 }}
                           transition={{ duration: 0.15 }}
                           className="absolute bottom-[60px] w-48 p-2.5 bg-background border border-[#1F232B] shadow-[0_4px_30px_rgba(47,107,255,0.15)] text-center pointer-events-none z-50 text-[10px] text-text-primary tracking-wide leading-relaxed"
                         >
                            {stage.tooltip}
                            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] border-solid border-t-background border-t-[5px] border-x-transparent border-x-[5px] border-b-0" />
                            <div className="absolute top-full left-1/2 -translate-x-1/2 border-solid border-t-[#1F232B] border-t-[6px] border-x-transparent border-x-[6px] border-b-0 -z-10" />
                         </motion.div>
                       )}
                     </AnimatePresence>

                     {/* The Node Icon */}
                     <div className={`relative z-10 w-9 h-9 flex items-center justify-center transition-all duration-300 rounded-full ${isHovered ? 'bg-[#0B0C0F] border border-accent shadow-[0_0_15px_rgba(47,107,255,0.3)]' : 'bg-[#0B0C0F] border border-[#1F232B]'}`}>
                        <Icon size={16} className={`transition-colors duration-300 ${isHovered ? 'text-accent' : 'text-[#A1A7B3]'}`} />
                     </div>

                     {/* The Label */}
                     <span className={`mt-4 text-[10px] uppercase font-bold tracking-widest transition-colors duration-300 ${isHovered ? 'text-accent' : 'text-[#A1A7B3]'}`}>
                       {stage.label}
                     </span>
                   </div>
                 );
               })}
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
