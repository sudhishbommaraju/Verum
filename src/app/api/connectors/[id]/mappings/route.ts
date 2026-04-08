import { NextRequest, NextResponse } from "next/server";

type Ctx = { params: Promise<{ id: string }> };

// ─── GET /api/connectors/[id]/mappings ───────────────────────────────────────
export async function GET(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json(null);
  }

  const { supabaseServer } = await import("@/lib/supabase-server");
  const { data, error } = await supabaseServer
    .from("field_mappings")
    .select("*")
    .eq("connection_id", id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data ?? null);
}

// ─── POST /api/connectors/[id]/mappings ──────────────────────────────────────
export async function POST(request: NextRequest, { params }: Ctx) {
  const { id } = await params;

  try {
    const body = await request.json();
    const {
      source_table,
      timestamp_field,
      agent_name_field,
      decision_field,
      input_json_field,
      output_json_field,
      confidence_field,
    } = body as {
      source_table?: string;
      timestamp_field?: string;
      agent_name_field?: string | null;
      decision_field?: string | null;
      input_json_field?: string | null;
      output_json_field?: string | null;
      confidence_field?: string | null;
    };

    if (!source_table?.trim()) {
      return NextResponse.json({ error: "source_table is required" }, { status: 422 });
    }
    if (!timestamp_field?.trim()) {
      return NextResponse.json({ error: "timestamp_field is required" }, { status: 422 });
    }

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      return NextResponse.json({
        id: `map-${Math.random().toString(36).slice(2, 9)}`,
        connection_id: id,
        source_table,
        timestamp_field,
        agent_name_field: agent_name_field ?? null,
        decision_field: decision_field ?? null,
        input_json_field: input_json_field ?? null,
        output_json_field: output_json_field ?? null,
        confidence_field: confidence_field ?? null,
        created_at: new Date().toISOString(),
        _demo: true,
      }, { status: 201 });
    }

    const { supabaseServer } = await import("@/lib/supabase-server");

    // Upsert: one mapping per (connection, table)
    const { data, error } = await supabaseServer
      .from("field_mappings")
      .upsert(
        {
          connection_id: id,
          source_table: source_table.trim(),
          timestamp_field: timestamp_field.trim(),
          agent_name_field: agent_name_field || null,
          decision_field: decision_field || null,
          input_json_field: input_json_field || null,
          output_json_field: output_json_field || null,
          confidence_field: confidence_field || null,
        },
        { onConflict: "connection_id,source_table" }
      )
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data, { status: 201 });
  } catch (err) {
    console.error("POST /mappings:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
