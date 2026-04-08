import { TopNav } from "@/components/dashboard/TopNav";
import { AgentsView } from "@/components/dashboard/AgentsView";
import { MOCK_AGENTS } from "@/lib/mock-data";
import type { Agent } from "@/lib/types";

export default async function AgentsPage() {
  let agents: Agent[] = MOCK_AGENTS;

  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    try {
      const { supabaseServer } = await import("@/lib/supabase-server");
      const { data } = await supabaseServer
        .from("agents")
        .select("*")
        .order("created_at", { ascending: false });
      if (data) agents = data;
    } catch {
      // Fall back to mock data if Supabase is misconfigured
    }
  }

  return (
    <>
      <TopNav
        title="AI Agents"
        subtitle={`${agents.length} registered agent${agents.length !== 1 ? "s" : ""}`}
      />
      <main className="flex-1 overflow-y-auto p-6">
        <AgentsView initialAgents={agents} />
      </main>
    </>
  );
}
