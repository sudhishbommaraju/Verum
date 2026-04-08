import { NextRequest, NextResponse } from "next/server";
import { createConnector } from "@/lib/connectors/factory";

type Ctx = { params: Promise<{ id: string }> };

/**
 * POST /api/connectors/[id]/test
 *
 * Validates the stored credentials by opening a real connection.
 * Updates status + last_tested_at in db_connections.
 * NEVER writes to the external database.
 */
export async function POST(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({
      success: false,
      error: "Supabase is required to test live connections.",
    }, { status: 400 });
  }

  const { supabaseServer } = await import("@/lib/supabase-server");

  const { data: conn, error: fetchErr } = await supabaseServer
    .from("db_connections")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchErr || !conn) {
    return NextResponse.json({ error: "Connection not found" }, { status: 404 });
  }

  let success = false;
  let errorMessage: string | null = null;

  const connector = createConnector({
    dbType: conn.db_type,
    host: conn.host,
    port: conn.port,
    database: conn.database_name,
    username: conn.username,
    encryptedPassword: conn.encrypted_password,
    ssl: conn.ssl_enabled,
  });

  try {
    await connector.testConnection();
    success = true;
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Connection failed";
  } finally {
    await connector.close();
  }

  // Persist result
  await supabaseServer
    .from("db_connections")
    .update({
      status: success ? "connected" : "error",
      last_tested_at: new Date().toISOString(),
      error_message: errorMessage,
    })
    .eq("id", id);

  if (success) {
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ success: false, error: errorMessage }, { status: 400 });
}
