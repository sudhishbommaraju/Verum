import { PageHeader } from "@/components/ui/PageHeader";
import { ShieldCheck } from "lucide-react";

export default function SecurityPage() {
  return (
    <div className="flex flex-col w-full pb-24">
      <PageHeader 
        title="Enterprise-Grade Security" 
        description="Our platform is designed from the ground up to handle highly sensitive PII, PHI, and financial data in zero-trust environments."
        icon={<ShieldCheck size={48} strokeWidth={1.5} />}
      />
      <div className="max-w-[1200px] mx-auto px-6 mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 border border-border bg-card rounded-2xl">
          <h3 className="text-xl font-bold text-foreground mb-3">Encryption</h3>
          <p className="text-text-secondary">All data is encrypted in transit using TLS 1.3 and at rest using AES-256-GCM. Customer managed keys (CMK) are supported for Enterprise tiers via AWS KMS or Azure Key Vault.</p>
        </div>
        <div className="p-8 border border-border bg-card rounded-2xl">
          <h3 className="text-xl font-bold text-foreground mb-3">Zero Trust Storage</h3>
          <p className="text-text-secondary">Our evidence ledger strictly utilizes Write-Once-Read-Many (WORM) compliant object storage. Once a decision is logged, even Verum system administrators cannot alter it.</p>
        </div>
        <div className="p-8 border border-border bg-card rounded-2xl">
          <h3 className="text-xl font-bold text-foreground mb-3">Compliance Audits</h3>
          <p className="text-text-secondary">Verum undergoes annual SOC 2 Type II audits, regular third-party penetration testing, and is fully GDPR and CCPA compliant.</p>
        </div>
        <div className="p-8 border border-border bg-card rounded-2xl">
          <h3 className="text-xl font-bold text-foreground mb-3">Data Residency</h3>
          <p className="text-text-secondary">Choose exactly where your evidence is stored. We support dedicated instances in US (East/West), EU (Frankfurt, Ireland), and APAC (Sydney, Tokyo).</p>
        </div>
      </div>
    </div>
  );
}
