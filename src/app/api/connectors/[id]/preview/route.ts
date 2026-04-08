import { NextRequest, NextResponse } from "next/server";
import { createConnector } from "@/lib/connectors/factory";

type Ctx = { params: Promise<{ id: string }> };

/**
 * GET /api/connectors/[id]/preview?table=<name>
 *
 * Returns:
 *   - tables: list of tables/collections in the database
 *   - columns: column metadata for the selected table (if ?table= provided)
 *   - rows: first 5 rows for mapping preview (if ?table= provided)
 *
 * Read-only. No writes to the external database.
 */
export async function GET(request: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const table = searchParams.get("table");

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({
      error: "Supabase is required to preview external data.",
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
    const tables = await connector.getTables();

    if (!table) {
      return NextResponse.json({ tables, columns: [], rows: [] });
    }

    const [columns, rows] = await Promise.all([
      connector.getColumns(table),
      connector.previewRows(table),
    ]);

    return NextResponse.json({ tables, columns, rows });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Preview failed";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await connector.close();
  }
}
