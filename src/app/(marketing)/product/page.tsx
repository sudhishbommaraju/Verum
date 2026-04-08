"use client";

import { PageHeader } from "@/components/ui/PageHeader";
import { Box, Layers, Shield, Search } from "lucide-react";
import { SectionReveal } from "@/components/SectionReveal";

export default function ProductPage() {
  return (
    <div className="flex flex-col w-full pb-24">
      <PageHeader 
        title="Verum Product Suite" 
        description="A comprehensive toolkit to observe, record, and audit decision-making systems at scale without impacting latency."
        icon={<Box size={48} strokeWidth={1.5} />}
      />

      <div className="max-w-[1200px] mx-auto px-6 mt-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          <SectionReveal>
            <div className="w-16 h-16 rounded-2xl bg-accent/10 flex-center mb-6 text-accent">
              <Layers size={32} />
            </div>
            <h3 className="text-3xl font-bold text-foreground mb-4">Model Registry</h3>
            <p className="text-text-secondary leading-relaxed mb-6">
              Verum maintains a secure inventory of every model deployed in your organization. Track version histories, parameter changes, fine-tuning datasets, and acceptable use boundaries. Never lose track of what's running in production again.
            </p>
          </SectionReveal>

          <SectionReveal delay={0.1}>
            <div className="w-16 h-16 rounded-2xl bg-accent/10 flex-center mb-6 text-accent">
              <Search size={32} />
            </div>
            <h3 className="text-3xl font-bold text-foreground mb-4">Context Capture Engine</h3>
            <p className="text-text-secondary leading-relaxed mb-6">
              Our low-latency SDK captures the full context of an agent's decision: the exact prompt, the retrieved RAG documents, the policy constraints at that exact timestamp, and the final deterministic output.
            </p>
          </SectionReveal>

          <SectionReveal delay={0.2} className="col-span-1 md:col-span-2 mt-8">
             <div className="p-8 md:p-12 border border-border bg-card rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 blur-[80px] rounded-full" />
                <div className="relative z-10 max-w-2xl">
                  <h3 className="text-3xl font-bold text-foreground mb-4">Tamper-Evident Ledger</h3>
                  <p className="text-text-secondary leading-relaxed mb-8">
                    Every captured decision is hashed alongside the previous block's hash, forming a cryptographic chain of evidence. If a record is altered retrospectively, the chain breaks, immediately signaling tampering to auditors.
                  </p>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-2 text-text-primary"><Shield size={16} className="text-accent"/> AES-256 Encryption at rest</li>
                    <li className="flex items-center gap-2 text-text-primary"><Shield size={16} className="text-accent"/> SHA-3 continuous hashing</li>
                    <li className="flex items-center gap-2 text-text-primary"><Shield size={16} className="text-accent"/> Geographic redundancy across 3 AZs</li>
                  </ul>
                </div>
             </div>
          </SectionReveal>
        </div>
      </div>
    </div>
  );
}
