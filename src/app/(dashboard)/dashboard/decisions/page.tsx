import { DecisionsView } from "@/components/dashboard/DecisionsView";
import { TopNav } from "@/components/dashboard/TopNav";
import { MOCK_DECISIONS } from "@/lib/mock-data";

export default function DecisionsPage() {
  // When Supabase is configured, replace MOCK_DECISIONS with a server fetch
  const decisions = MOCK_DECISIONS;

  return (
    <>
      <TopNav
        title="Decisions"
        subtitle={`${decisions.length} total records`}
      />
      <main className="flex-1 overflow-hidden p-6">
        <DecisionsView decisions={decisions} />
      </main>
    </>
  );
}
