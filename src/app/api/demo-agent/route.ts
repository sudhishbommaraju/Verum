import { openai } from "@/lib/openai";
import { NextResponse } from "next/server";

const AGENT_NAME = "FraudDetectionAgent";

const mockTransaction = {
  amount: 12000,
  country: "Singapore",
  new_account: true,
};

// ─── Helper: resolve or auto-create the demo agent row ───────────────────────
async function resolveAgentId(): Promise<string | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return null;

  try {
    const { supabaseServer } = await import("@/lib/supabase-server");

    // Try to find the agent by name first
    const { data: existing } = await supabaseServer
      .from("agents")
      .select("id")
      .eq("name", AGENT_NAME)
      .maybeSingle();

    if (existing?.id) return existing.id;

    // Auto-register if not found
    const { data: created } = await supabaseServer
      .from("agents")
      .insert({
        name: AGENT_NAME,
        owner: "Risk Team",
        description: "Auto-registered fraud detection agent",
        risk_level: "high",
      })
      .select("id")
      .single();

    return created?.id ?? null;
  } catch {
    return null;
  }
}

// ─── POST /api/demo-agent ─────────────────────────────────────────────────────
export async function POST(request: Request) {
  try {
    // 1. Generate AI decision
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a financial risk AI agent. Evaluate this transaction and output a short risk decision (approve, deny, flag) and reasoning.",
        },
        {
          role: "user",
          content: JSON.stringify(mockTransaction),
        },
      ],
    });

    const aiResponse =
      response.choices[0].message.content || "Empty response from AI";
    const riskScore = parseFloat(Math.random().toFixed(2));

    // 2. Resolve (or create) the agent record and get its id
    const agentId = await resolveAgentId();

    // 3. Persist the decision via the ingest API
    const url = new URL(request.url);
    const origin = `${url.protocol}//${url.host}`;

    await fetch(`${origin}/api/decision`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        agent: AGENT_NAME,
        agent_id: agentId,
        decision: aiResponse,
        risk_score: riskScore,
        input: mockTransaction,
        output: { ai_response: aiResponse },
      }),
    });

    return NextResponse.json({ success: true, ai_response: aiResponse });
  } catch (error) {
    console.error("Demo agent error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to generate decision";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
