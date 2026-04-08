import { NextRequest, NextResponse } from "next/server";

type Ctx = { params: Promise<{ id: string }> };

// ─── GET /api/connectors/[id] ────────────────────────────────────────────────
export async function GET(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const { MOCK_CONNECTIONS } = await import("@/lib/mock-data");
    const conn = MOCK_CONNECTIONS.find((c) => c.id === id);
    if (!conn) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(conn);
  }

  const { supabaseServer } = await import("@/lib/supabase-server");

  const { data: conn, error: connErr } = await supabaseServer
    .from("db_connections")
    .select("id,name,db_type,host,port,database_name,username,ssl_enabled,status,last_tested_at,error_message,created_at,updated_at")
    .eq("id", id)
    .single();

  if (connErr) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Fetch latest sync jobs (last 10)
  const { data: jobs } = await supabaseServer
    .from("db_sync_jobs")
    .select("id,status,last_synced_at,rows_ingested,error_message,started_at,completed_at,created_at")
    .eq("connection_id", id)
    .order("created_at", { ascending: false })
    .limit(10);

  // Fetch field mapping
  const { data: mapping } = await supabaseServer
    .from("field_mappings")
    .select("*")
    .eq("connection_id", id)
    .maybeSingle();

  return NextResponse.json({ connection: conn, mapping: mapping ?? null, jobs: jobs ?? [] });
}

// ─── DELETE /api/connectors/[id] ─────────────────────────────────────────────
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ success: true, _demo: true });
  }

  const { supabaseServer } = await import("@/lib/supabase-server");
  const { error } = await supabaseServer
    .from("db_connections")
    .delete()
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
