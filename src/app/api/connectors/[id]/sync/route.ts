import { NextRequest, NextResponse } from "next/server";
import { runSync } from "@/lib/connectors/poller";

type Ctx = { params: Promise<{ id: string }> };

/**
 * POST /api/connectors/[id]/sync
 *
 * Triggers one incremental sync for a connection.
 * Fetches up to 1 000 new rows since the last high-water mark,
 * transforms them, and upserts into audit_decisions.
 *
 * Can also be called by a Vercel Cron (add to vercel.json):
 *   { "crons": [{ "path": "/api/connectors/[id]/sync", "schedule": "* * * * *" }] }
 */
export async function POST(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({
      error: "Supabase is required to run syncs.",
    }, { status: 400 });
  }

  try {
    const result = await runSync(id);

    if (result.error) {
      return NextResponse.json({ success: false, ...result }, { status: 500 });
    }
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sync failed";
    console.error(`Sync error for connection ${id}:`, err);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
