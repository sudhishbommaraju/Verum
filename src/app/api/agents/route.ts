import { NextRequest, NextResponse } from "next/server";

// ─── GET /api/agents ────────────────────────────────────────────────────────
export async function GET() {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    try {
      const { supabaseServer } = await import("@/lib/supabase-server");
      const { data, error } = await supabaseServer
        .from("agents")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json(data ?? []);
    } catch (err) {
      console.error("Agents GET error:", err);
      return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
  }

  // Demo mode — return mock agents
  const { MOCK_AGENTS } = await import("@/lib/mock-data");
  return NextResponse.json(MOCK_AGENTS);
}

// ─── POST /api/agents ───────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, owner, description, risk_level } = body as {
      name?: string;
      owner?: string;
      description?: string;
      risk_level?: string;
    };

    if (!name?.trim()) {
      return NextResponse.json({ error: "name is required" }, { status: 422 });
    }

    if (risk_level && !["low", "medium", "high"].includes(risk_level)) {
      return NextResponse.json(
        { error: "risk_level must be low, medium, or high" },
        { status: 422 }
      );
    }

    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      const { supabaseServer } = await import("@/lib/supabase-server");
      const { data, error } = await supabaseServer
        .from("agents")
        .insert({ name: name.trim(), owner: owner || null, description: description || null, risk_level: risk_level || null })
        .select()
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json(data, { status: 201 });
    }

    // Demo mode — return a mock created agent
    const mockAgent = {
      id: `agent-${Math.random().toString(36).slice(2, 9)}`,
      name: name.trim(),
      owner: owner || null,
      description: description || null,
      risk_level: risk_level || null,
      created_at: new Date().toISOString(),
    };
    return NextResponse.json(mockAgent, { status: 201 });
  } catch (err) {
    console.error("Agents POST error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
