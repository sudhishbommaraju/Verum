import { PageHeader } from "@/components/ui/PageHeader";
import { Terminal } from "lucide-react";

export default function HowItWorksPage() {
  return (
    <div className="flex flex-col w-full pb-24">
      <PageHeader 
        title="Implementation Details" 
        description="See exactly how our SDK integrates with your existing agents without getting in the way."
        icon={<Terminal size={48} strokeWidth={1.5} />}
      />
      <div className="max-w-[1000px] mx-auto px-6 mt-16 text-foreground font-medium">
        <p className="text-xl text-text-secondary leading-relaxed mb-8">
          The Verum SDK is designed to be completely non-blocking. Logging operations happen asynchronously, meaning your agent latency remains unaffected.
        </p>
        
        <div className="bg-[#0B0C0F] border border-border rounded-xl mb-12 overflow-hidden shadow-2xl">
          <div className="flex items-center gap-2 px-4 py-3 bg-panel border-b border-border">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
            <span className="text-xs text-text-secondary font-mono ml-4">agentHandler.ts</span>
          </div>
          <div className="p-6 overflow-x-auto text-sm font-mono text-text-primary leading-relaxed whitespace-pre">
            <span className="text-blue-400">import</span> {"{"} VerumClient {"}"} <span className="text-blue-400">from</span> <span className="text-green-400">'@verum/sdk'</span>;<br/><br/>
            <span className="text-text-secondary">// 1. Initialize client</span><br/>
            <span className="text-blue-400">const</span> verum = <span className="text-blue-400">new</span> VerumClient({"{"} apiKey: process.env.VERUM_KEY {"}"});<br/><br/>
            <span className="text-blue-400">export async function</span> <span className="text-yellow-200">processUserRequest</span>(userInput: string) {"{"}<br/>
            {"  "} <span className="text-blue-400">const</span> context = <span className="text-blue-400">await</span> <span className="text-yellow-200">fetchAgentContext</span>(userInput);<br/>
            <br/>
            {"  "} <span className="text-text-secondary">// 2. Wrap your LLM call</span><br/>
            {"  "} <span className="text-blue-400">const</span> decision = <span className="text-blue-400">await</span> verum.<span className="text-yellow-200">executeWithAudit</span>({"{"}<br/>
            {"    "} agentId: <span className="text-green-400">'customer-support-v1'</span>,<br/>
            {"    "} inputs: {"{"} userInput, context {"}"},<br/>
            {"    "} policy: <span className="text-green-400">'strict_financial_advice_v2'</span>,<br/>
            {"    "} action: <span className="text-blue-400">async</span> () ={">"} <span className="text-blue-400">await</span> llm.<span className="text-yellow-200">generateResponse</span>(context, userInput)<br/>
            {"  "}{"}"});<br/><br/>
            {"  "} <span className="text-blue-400">return</span> decision.output;<br/>
            {"}"}
          </div>
        </div>
      </div>
    </div>
  );
}
