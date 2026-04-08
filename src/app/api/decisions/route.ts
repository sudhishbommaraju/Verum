import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const agent = searchParams.get("agent");
  const risk = searchParams.get("risk");
  const page = parseInt(searchParams.get("page") ?? "1", 10);
  const pageSize = parseInt(searchParams.get("pageSize") ?? "10", 10);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (supabaseUrl) {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();

    let query = supabase
      .from("decisions")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (agent) query = query.eq("agent", agent);

    const { data, error, count } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ decisions: data, total: count, page, pageSize });
  }

  // Demo mode — return mock data
  const { MOCK_DECISIONS } = await import("@/lib/mock-data");
  const { getRiskLevel } = await import("@/lib/types");

  let filtered = [...MOCK_DECISIONS];
  if (agent) filtered = filtered.filter((d) => d.agent === agent);
  if (risk) filtered = filtered.filter((d) => getRiskLevel(d.risk_score) === risk);

  const total = filtered.length;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return NextResponse.json({ decisions: paginated, total, page, pageSize });
}
