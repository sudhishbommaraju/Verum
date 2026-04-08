"use client";

import React, { useState, useEffect } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

export function ThroughputBar({ activePackets }: { activePackets: number }) {
  const [throughput, setThroughput] = useState(12);
  
  const springValue = useSpring(throughput, { damping: 20, stiffness: 60 });
  const widthPercent = useTransform(springValue, [0, 50], ["0%", "100%"]);

  useEffect(() => {
    // Increment throughput when packets are active
    if (activePackets > 0) {
      setThroughput((prev) => Math.min(prev + (activePackets * 2.5), 45));
    } else {
      const decay = setInterval(() => {
        setThroughput((prev) => Math.max(prev * 0.98, 12));
      }, 100);
      return () => clearInterval(decay);
    }
  }, [activePackets]);

  useEffect(() => {
    springValue.set(throughput);
  }, [throughput, springValue]);

  return (
    <div className="w-[600px] flex flex-col gap-3">
      <div className="flex justify-between items-end">
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-accent uppercase tracking-widest leading-none mb-1">
            Real-Time Decision Throughput
          </span>
          <span className="text-[10px] text-text-secondary font-medium tracking-widest uppercase opacity-70">
            System Load Monitor (v2.0)
          </span>
        </div>
        <div className="text-2xl font-mono font-bold text-foreground tabular-nums">
          {Math.floor(throughput)}<span className="text-xs text-text-secondary ml-1 lowercase font-medium">/sec</span>
        </div>
      </div>
      
      <div className="h-[2px] w-full bg-border/20 rounded-full overflow-hidden relative">
        <motion.div 
          className="h-full bg-accent shadow-[0_0_15px_#2F6BFF] relative z-10"
          style={{ width: widthPercent }}
        />
        {/* Subtle segments */}
        <div className="absolute inset-0 flex justify-between px-0 pointer-events-none opacity-20 z-0">
          {[...Array(12)].map((_, i) => (
             <div key={i} className="w-[1px] h-full bg-border" />
          ))}
        </div>
      </div>
    </div>
  );
}
