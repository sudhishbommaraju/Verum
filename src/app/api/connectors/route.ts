import { NextRequest, NextResponse } from "next/server";
import { encryptPassword } from "@/lib/connectors/encrypt";

// ─── GET /api/connectors ─────────────────────────────────────────────────────
export async function GET() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const { MOCK_CONNECTIONS } = await import("@/lib/mock-data");
    return NextResponse.json(MOCK_CONNECTIONS);
  }

  const { supabaseServer } = await import("@/lib/supabase-server");
  const { data, error } = await supabaseServer
    .from("db_connections")
    .select("id,name,db_type,host,port,database_name,username,ssl_enabled,status,last_tested_at,error_message,created_at,updated_at")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data ?? []);
}

// ─── POST /api/connectors ────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, db_type, host, port, database_name, username, password, ssl_enabled } = body as {
      name?: string;
      db_type?: string;
      host?: string;
      port?: number;
      database_name?: string;
      username?: string;
      password?: string;
      ssl_enabled?: boolean;
    };

    // Validation
    if (!name?.trim())         return NextResponse.json({ error: "name is required" }, { status: 422 });
    if (!db_type)              return NextResponse.json({ error: "db_type is required" }, { status: 422 });
    if (!["postgresql","mysql","mongodb"].includes(db_type))
                               return NextResponse.json({ error: "db_type must be postgresql, mysql, or mongodb" }, { status: 422 });
    if (!host?.trim())         return NextResponse.json({ error: "host is required" }, { status: 422 });
    if (!port || port < 1)     return NextResponse.json({ error: "valid port is required" }, { status: 422 });
    if (!database_name?.trim())return NextResponse.json({ error: "database_name is required" }, { status: 422 });
    if (!username?.trim())     return NextResponse.json({ error: "username is required" }, { status: 422 });
    if (!password)             return NextResponse.json({ error: "password is required" }, { status: 422 });

    const encrypted_password = encryptPassword(password);

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      // Demo mode — acknowledge without persisting
      return NextResponse.json({
        id: `conn-${Math.random().toString(36).slice(2, 9)}`,
        name, db_type, host, port, database_name, username,
        ssl_enabled: ssl_enabled ?? true,
        status: "pending",
        last_tested_at: null,
        error_message: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        _demo: true,
      }, { status: 201 });
    }

    const { supabaseServer } = await import("@/lib/supabase-server");
    const { data, error } = await supabaseServer
      .from("db_connections")
      .insert({
        name: name.trim(),
        db_type,
        host: host.trim(),
        port,
        database_name: database_name.trim(),
        username: username.trim(),
        encrypted_password,
        ssl_enabled: ssl_enabled ?? true,
        status: "pending",
      })
      .select("id,name,db_type,host,port,database_name,username,ssl_enabled,status,last_tested_at,error_message,created_at,updated_at")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data, { status: 201 });
  } catch (err) {
    console.error("POST /api/connectors:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
