"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";

interface PageHeaderProps {
  title: string;
  description: string;
  icon?: ReactNode;
}

export function PageHeader({ title, description, icon }: PageHeaderProps) {
  return (
    <section className="py-24 border-b border-border bg-card/30 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent/5 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="max-w-[1200px] mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl"
        >
          {icon && <div className="text-accent mb-6">{icon}</div>}
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 tracking-tight">
            {title}
          </h1>
          <p className="text-xl text-text-secondary leading-relaxed">
            {description}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
