import { PageHeader } from "@/components/ui/PageHeader";
import { CreditCard, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function PricingPage() {
  return (
    <div className="flex flex-col w-full pb-24">
      <PageHeader 
        title="Transparent Pricing" 
        description="Predictable infrastructure pricing that scales with your agent deployments. No per-seat licenses."
        icon={<CreditCard size={48} strokeWidth={1.5} />}
      />
      <div className="max-w-[1200px] mx-auto px-6 mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Startup */}
        <div className="p-8 border border-border bg-card rounded-2xl flex flex-col">
          <h3 className="text-xl font-bold text-foreground mb-2">Startup</h3>
          <p className="text-text-secondary text-sm mb-6">For teams experimenting with AI agents.</p>
          <div className="text-4xl font-bold text-foreground mb-8">Free</div>
          <ul className="space-y-4 mb-8 flex-1">
            <li className="flex items-center gap-2 text-sm text-text-primary"><CheckCircle2 size={16} className="text-accent"/> Up to 10k logged decisions/mo</li>
            <li className="flex items-center gap-2 text-sm text-text-primary"><CheckCircle2 size={16} className="text-accent"/> 3 days ledger retention</li>
            <li className="flex items-center gap-2 text-sm text-text-primary"><CheckCircle2 size={16} className="text-accent"/> Community Support</li>
          </ul>
          <Link href="/login" className="w-full py-3 rounded-full bg-panel border border-border text-foreground font-semibold text-center hover:bg-border transition-colors">Get Started</Link>
        </div>

        {/* Growth */}
        <div className="p-8 border border-accent bg-panel rounded-2xl flex flex-col relative shadow-[0_0_30px_rgba(47,107,255,0.15)]">
          <div className="absolute top-0 right-0 px-3 py-1 bg-accent text-white text-xs font-bold rounded-bl-lg rounded-tr-xl">POPULAR</div>
          <h3 className="text-xl font-bold text-foreground mb-2">Growth</h3>
          <p className="text-text-secondary text-sm mb-6">For production agent deployments.</p>
          <div className="text-4xl font-bold text-foreground mb-8">$499<span className="text-lg text-text-secondary font-normal">/mo</span></div>
          <ul className="space-y-4 mb-8 flex-1">
            <li className="flex items-center gap-2 text-sm text-text-primary"><CheckCircle2 size={16} className="text-accent"/> Up to 1M logged decisions/mo</li>
            <li className="flex items-center gap-2 text-sm text-text-primary"><CheckCircle2 size={16} className="text-accent"/> 7 year compliance retention</li>
            <li className="flex items-center gap-2 text-sm text-text-primary"><CheckCircle2 size={16} className="text-accent"/> 1-click Audit PDF Exports</li>
            <li className="flex items-center gap-2 text-sm text-text-primary"><CheckCircle2 size={16} className="text-accent"/> Slack connect support</li>
          </ul>
          <Link href="/demo" className="w-full py-3 rounded-full bg-accent text-white font-semibold text-center hover:bg-accent-hover transition-colors shadow-lg">Start Free Trial</Link>
        </div>

        {/* Enterprise */}
        <div className="p-8 border border-border bg-card rounded-2xl flex flex-col">
          <h3 className="text-xl font-bold text-foreground mb-2">Enterprise</h3>
          <p className="text-text-secondary text-sm mb-6">For highly regulated environments.</p>
          <div className="text-4xl font-bold text-foreground mb-8">Custom</div>
          <ul className="space-y-4 mb-8 flex-1">
            <li className="flex items-center gap-2 text-sm text-text-primary"><CheckCircle2 size={16} className="text-accent"/> Unlimited decisions</li>
            <li className="flex items-center gap-2 text-sm text-text-primary"><CheckCircle2 size={16} className="text-accent"/> VPC peering & Private Link</li>
            <li className="flex items-center gap-2 text-sm text-text-primary"><CheckCircle2 size={16} className="text-accent"/> Bring your own keys (BYOK)</li>
            <li className="flex items-center gap-2 text-sm text-text-primary"><CheckCircle2 size={16} className="text-accent"/> Dedicated IAM roles</li>
          </ul>
          <Link href="/contact" className="w-full py-3 rounded-full bg-panel border border-border text-foreground font-semibold text-center hover:bg-border transition-colors">Contact Sales</Link>
        </div>

      </div>
    </div>
  );
}
