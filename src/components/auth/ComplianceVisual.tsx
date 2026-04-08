"use client";

import React from "react";
import { motion } from "framer-motion";
import { 
  Shield, 
  Scale, 
  FileCheck, 
  Database, 
  Network, 
  AlertTriangle, 
  CheckCircle 
} from "lucide-react";

const icons = [
  { Icon: Shield, color: "#4FD1C5", delay: 0, radius: 120, speed: 20 },
  { Icon: Scale, color: "#1F3A5F", delay: 2, radius: 160, speed: 25 },
  { Icon: FileCheck, color: "#4FD1C5", delay: 4, radius: 200, speed: 30 },
  { Icon: Database, color: "#1F3A5F", delay: 1, radius: 240, speed: 35 },
  { Icon: Network, color: "#4FD1C5", delay: 3, radius: 280, speed: 40 },
  { Icon: AlertTriangle, color: "#EF4444", delay: 5, radius: 140, speed: 22 },
  { Icon: CheckCircle, color: "#22C55E", delay: 0.5, radius: 180, speed: 28 },
];

export default function ComplianceVisual() {
  return (
    <div className="relative flex flex-col items-center justify-center h-full w-full bg-[#0B0F17] overflow-hidden">
      {/* Background Gradient */}
      <div 
        className="absolute inset-0 opacity-50" 
        style={{ background: "radial-gradient(circle at center, #1F3A5F33 0%, transparent 70%)" }}
      />
      
      {/* Orbital Container */}
      <div className="relative w-full h-full flex items-center justify-center">
        {icons.map((item, index) => (
          <motion.div
            key={index}
            className="absolute flex items-center justify-center"
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: item.speed,
              repeat: Infinity,
              ease: "linear",
              delay: item.delay,
            }}
            style={{
              width: item.radius * 2,
              height: item.radius * 2,
            }}
          >
            <motion.div
              className="absolute"
              style={{
                top: 0,
                left: "50%",
                transform: "translateX(-50%)",
              }}
              animate={{
                rotate: -360,
              }}
              transition={{
                duration: item.speed,
                repeat: Infinity,
                ease: "linear",
                delay: item.delay,
              }}
            >
              <div 
                className="p-3 rounded-xl bg-[#111318] border border-[#1F3A5F]/30 shadow-[0_0_15px_rgba(31,58,95,0.2)]"
                style={{ color: item.color }}
              >
                <item.Icon size={24} strokeWidth={1.5} />
              </div>
            </motion.div>
          </motion.div>
        ))}

        {/* Central Title */}
        <div className="z-10 text-center max-w-md px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent mb-4">
              AI Decision <br /> Compliance
            </h1>
            <p className="text-[#A1A7B3] text-lg font-medium leading-relaxed">
              Audit every AI decision <br /> in real time
            </p>
          </motion.div>
        </div>
      </div>

      {/* Subtle Grid Pattern Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]" 
           style={{ backgroundImage: 'radial-gradient(#4FD1C5 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
    </div>
  );
}
