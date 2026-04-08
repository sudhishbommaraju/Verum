import { SectionReveal } from "@/components/SectionReveal";

const STATS = [
  { label: "Decisions Logged", value: "12M+" },
  { label: "Infrastructure Uptime", value: "99.99%" },
  { label: "Compliance Certified", value: "SOC 2 Type II" },
];

export function ScrollRevealStats() {
  return (
    <section className="py-20 border-y border-border bg-background relative z-10">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-border">
          {STATS.map((stat, i) => (
            <SectionReveal key={stat.label} delay={i * 0.1} className="flex flex-col items-center justify-center py-6 md:py-0 text-center">
              <span className="text-4xl md:text-5xl font-bold text-foreground mb-2 font-mono">
                {stat.value}
              </span>
              <span className="text-text-secondary font-medium tracking-wide text-sm uppercase">
                {stat.label}
              </span>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
