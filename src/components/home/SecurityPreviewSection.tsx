import { SectionReveal } from "@/components/SectionReveal";
import { Lock, Link as LinkIcon, ShieldCheck, SearchCheck } from "lucide-react";

export function SecurityPreviewSection() {
  const features = [
    {
      title: "Append-Only Ledger",
      desc: "Records cannot be modified or deleted. Only appended.",
      icon: <DatabaseIcon size={24} />,
    },
    {
      title: "Hash Chaining",
      desc: "Each entry contains a cryptograph hash of the previous decision.",
      icon: <LinkIcon size={24} />,
    },
    {
      title: "Immutable Records",
      desc: "Backed by redundant, WORM-compliant storage systems.",
      icon: <Lock size={24} />,
    },
    {
      title: "Audit Ready",
      desc: "Built to instantly satisfy SOC 2, NIST, and ISO controls.",
      icon: <SearchCheck size={24} />,
    },
  ];

  return (
    <section className="py-24 bg-card border-b border-border text-center">
      <div className="max-w-[1200px] mx-auto px-6">
        <SectionReveal>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent font-semibold text-sm mb-6 uppercase tracking-wider">
            <ShieldCheck size={16} />
            Enterprise Grade Security
          </div>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-16">Tamper-Evident by Design</h2>
        </SectionReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, i) => (
            <SectionReveal key={feat.title} delay={i * 0.1}>
              <div className="p-8 pb-10 bg-background border border-border rounded-xl flex flex-col items-center text-center hover:border-accent/50 transition-colors h-full">
                <div className="w-14 h-14 rounded-full bg-panel border border-border flex items-center justify-center text-accent mb-6 shadow-sm">
                  {feat.icon}
                </div>
                <h3 className="font-bold text-lg text-foreground mb-3">{feat.title}</h3>
                <p className="text-text-secondary text-sm leading-relaxed max-w-[250px] mx-auto">
                  {feat.desc}
                </p>
              </div>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function DatabaseIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path>
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
    </svg>
  );
}
