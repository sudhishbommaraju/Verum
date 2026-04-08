import { SectionReveal } from "@/components/SectionReveal";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function CtaSection() {
  return (
    <section className="py-32 bg-background relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-accent/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-[800px] mx-auto px-6 relative z-10 text-center">
        <SectionReveal>
          <h2 className="text-4xl md:text-6xl font-bold text-foreground mb-8">
            See your AI agents in Verum
          </h2>
          <p className="text-xl text-text-secondary mb-12 max-w-2xl mx-auto">
            Get started today and secure your AI infrastructure with the industry's most robust compliance ledger.
          </p>
          <Link
            href="/demo"
            className="inline-flex items-center gap-2 px-10 py-5 rounded-full bg-accent text-white font-bold text-lg hover:bg-accent-hover transition-all shadow-[0_0_30px_rgba(47,107,255,0.5)] hover:shadow-[0_0_50px_rgba(76,130,255,0.8)] scale-100 hover:scale-105 active:scale-95"
          >
            Request Demo
            <ArrowRight size={20} />
          </Link>
        </SectionReveal>
      </div>
    </section>
  );
}
