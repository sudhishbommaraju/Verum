import { HeroSection } from "@/components/home/HeroSection";
import { ScrollRevealStats } from "@/components/home/ScrollRevealStats";
import VerumPipeline from "@/components/home/pipeline/VerumPipeline";
import { EnterpriseDiagramSection } from "@/components/home/EnterpriseDiagramSection";
import { InteractiveAnalyticsSection } from "@/components/home/InteractiveAnalyticsSection";
import { EvidenceLedgerSection } from "@/components/home/EvidenceLedgerSection";
import { AboutSection } from "@/components/home/AboutSection";
import { SecurityPreviewSection } from "@/components/home/SecurityPreviewSection";
import { CtaSection } from "@/components/home/CtaSection";

export default function Home() {
  return (
    <div className="flex flex-col w-full">
      <HeroSection />
      <VerumPipeline />
      <ScrollRevealStats />
      <EnterpriseDiagramSection />
      <InteractiveAnalyticsSection />
      <EvidenceLedgerSection />
      <AboutSection />
      <SecurityPreviewSection />
      <CtaSection />
    </div>
  );
}
