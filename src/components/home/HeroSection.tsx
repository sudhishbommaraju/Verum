"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Terminal } from "lucide-react";

function AnimatedGrid() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1F232B_1px,transparent_1px),linear-gradient(to_bottom,#1F232B_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] opacity-30" />
      <div className="absolute inset-0 flex flex-col justify-end opacity-20">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: "-100vh", opacity: 1 }}
            transition={{
              repeat: Infinity,
              duration: 10 + Math.random() * 10,
              delay: Math.random() * 5,
              ease: "linear",
            }}
            className="flex items-center gap-4 py-2 font-mono text-xs text-accent"
          >
            <span className="w-16 text-right">[{new Date().toISOString().split('T')[1].substring(0,8)}]</span>
            <span className="px-2 py-0.5 bg-accent/10 rounded">EVAL_POLICY</span>
            <span className="text-text-secondary truncate">Decision hash: {Math.random().toString(36).substring(2, 15)}</span>
          </motion.div>
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/80 to-background z-10" />
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center pt-20 pb-32 overflow-hidden">
      <AnimatedGrid />
      
      <div className="relative z-20 max-w-[1200px] mx-auto px-6 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium mb-8"
        >
          <Terminal size={14} />
          <span>Verum SDK v2.0 is now live</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-5xl md:text-7xl font-bold tracking-tight text-text-primary max-w-4xl mb-6 text-balance"
        >
          Monitor AI agents. Capture decisions. Prove compliance.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg md:text-xl text-text-secondary max-w-2xl mb-12 text-balance leading-relaxed"
        >
          Verum records every AI decision into an immutable audit trail built for regulated environments.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center"
        >
          <Link
            href="/demo"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-accent text-white font-semibold hover:bg-accent-hover transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(47,107,255,0.4)] hover:shadow-[0_0_30px_rgba(76,130,255,0.6)]"
          >
            Request Demo
            <ArrowRight size={18} />
          </Link>
          <Link
            href="/architecture"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-panel text-white font-semibold hover:bg-panel/80 border border-border transition-all flex items-center justify-center"
          >
            View Architecture
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
