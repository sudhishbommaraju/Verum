import { PageHeader } from "@/components/ui/PageHeader";
import { BookOpen, Code, FileJson, GitBranch } from "lucide-react";
import Link from "next/link";

export default function DocsPage() {
  return (
    <div className="flex flex-col w-full pb-24">
      <PageHeader 
        title="Developer Documentation" 
        description="Comprehensive guides and API references for integrating the Verum compliance infrastructure."
        icon={<BookOpen size={48} strokeWidth={1.5} />}
      />
      <div className="max-w-[1200px] mx-auto px-6 mt-16 grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { title: "Quickstart Guide", desc: "Get up and running with the Verum SDK in under 5 minutes.", icon: <Code size={24} />, href: "#" },
          { title: "API Reference", desc: "Full REST API documentation for interacting directly with the ledger.", icon: <FileJson size={24} />, href: "#" },
          { title: "Model Governance", desc: "How to properly register models and handle lifecycle deprecations.", icon: <GitBranch size={24} />, href: "#" },
          { title: "Core Concepts", desc: "Deep dive into our hashing algorithms, tree structures, and WORM storage.", icon: <BookOpen size={24} />, href: "#" },
        ].map((item) => (
          <Link key={item.title} href={item.href} className="p-6 border border-border bg-card rounded-xl flex items-start gap-4 hover:border-accent transition-colors group">
            <div className="text-accent group-hover:scale-110 transition-transform">
              {item.icon}
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground mb-2">{item.title}</h3>
              <p className="text-text-secondary">{item.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
