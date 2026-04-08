import { PageHeader } from "@/components/ui/PageHeader";
import { Scale } from "lucide-react";

export default function CompliancePage() {
  return (
    <div className="flex flex-col w-full pb-24">
      <PageHeader 
        title="Regulatory Compliance" 
        description="Built to satisfy the most stringent global AI regulations and internal governance frameworks."
        icon={<Scale size={48} strokeWidth={1.5} />}
      />
      <div className="max-w-[1200px] mx-auto px-6 mt-16 grid grid-cols-1 gap-8">
        {[
          { title: "EU AI Act", desc: "Automate technical documentation generation for High-Risk AI systems (Article 11) and maintain automatic logs tracing capabilities and limits." },
          { title: "NIST AI RMF", desc: "Maps directly to Measure and Manage core functions. Continuous tracking of model evaluations, context usage, and runtime monitoring of risks." },
          { title: "ISO 42001", desc: "Provides the needed operational transparency to establish an auditable Artificial Intelligence Management System (AIMS)." },
        ].map((item) => (
          <div key={item.title} className="p-8 border border-border bg-card rounded-2xl flex flex-col md:flex-row md:items-center gap-8">
            <h3 className="text-2xl font-bold text-foreground min-w-[200px]">{item.title}</h3>
            <p className="text-text-secondary text-lg leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
