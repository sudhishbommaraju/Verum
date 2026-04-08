/**
 * Polling worker — runs one incremental sync for a given connection.
 *
 * Flow:
 *  1. Load connection + field mapping from Supabase.
 *  2. Create / update a db_sync_jobs row.
 *  3. Build a connector from the connection config.
 *  4. Fetch rows written after last_synced_at (max 1 000).
 *  5. Transform each row and upsert into audit_decisions.
 *  6. Advance last_synced_at and mark the job completed.
 *
 * This function is called by POST /api/connectors/[id]/sync and,
 * optionally, by a Vercel/external cron that calls the same route.
 */
import { createConnector } from "./factory";
import { transformRow } from "./transformer";
import { supabaseServer } from "@/lib/supabase-server";
import { MAX_ROWS_PER_SYNC } from "./base";

export interface SyncResult {
  jobId: string;
  rowsIngested: number;
  newHighWaterMark: string | null;
  error?: string;
}

export async function runSync(connectionId: string): Promise<SyncResult> {
  // ── 1. Load connection ──────────────────────────────────────────────────
  const { data: conn, error: connErr } = await supabaseServer
    .from("db_connections")
    .select("*")
    .eq("id", connectionId)
    .single();

  if (connErr || !conn) {
    throw new Error(`Connection not found: ${connErr?.message}`);
  }

  // ── 2. Load field mapping ───────────────────────────────────────────────
  const { data: mapping, error: mapErr } = await supabaseServer
    .from("field_mappings")
    .select("*")
    .eq("connection_id", connectionId)
    .single();

  if (mapErr || !mapping) {
    throw new Error("No field mapping configured for this connection.");
  }

  // ── 3. Create sync job ──────────────────────────────────────────────────
  const { data: job, error: jobErr } = await supabaseServer
    .from("db_sync_jobs")
    .insert({
      connection_id: connectionId,
      status: "running",
      started_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (jobErr || !job) {
    throw new Error(`Could not create sync job: ${jobErr?.message}`);
  }

  // Mark connection as syncing
  await supabaseServer
    .from("db_connections")
    .update({ status: "syncing" })
    .eq("id", connectionId);

  // ── 4. Get last high-water mark ─────────────────────────────────────────
  const { data: lastJob } = await supabaseServer
    .from("db_sync_jobs")
    .select("last_synced_at")
    .eq("connection_id", connectionId)
    .eq("status", "completed")
    .order("completed_at", { ascending: false })
    .limit(1)
    .single();

  const since = lastJob?.last_synced_at ? new Date(lastJob.last_synced_at) : null;

  // ── 5. Connect and fetch rows ───────────────────────────────────────────
  let rowsIngested = 0;
  let newHighWaterMark: string | null = null;
  let syncError: string | undefined;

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
    const rows = await connector.fetchRowsSince(
      mapping.source_table,
      mapping.timestamp_field,
      since,
      MAX_ROWS_PER_SYNC
    );

    if (rows.length > 0) {
      // ── 6. Transform + upsert ─────────────────────────────────────────
      const records = rows.map((row) =>
        transformRow(row, mapping, connectionId, job.id)
      );

      const { error: insertErr } = await supabaseServer
        .from("audit_decisions")
        .upsert(records, { onConflict: "connection_id,source_id", ignoreDuplicates: false });

      if (insertErr) {
        throw new Error(`Upsert failed: ${insertErr.message}`);
      }

      rowsIngested = records.length;

      // Advance high-water mark to the latest timestamp in this batch
      const latestTs = records
        .map((r) => r.timestamp)
        .filter((t): t is Date => t !== null)
        .sort((a, b) => b.getTime() - a.getTime())[0];

      if (latestTs) {
        newHighWaterMark = latestTs.toISOString();
      }
    }
  } catch (err) {
    syncError = err instanceof Error ? err.message : String(err);
  } finally {
    await connector.close();
  }

  // ── 7. Finalise sync job ────────────────────────────────────────────────
  await supabaseServer
    .from("db_sync_jobs")
    .update({
      status: syncError ? "failed" : "completed",
      rows_ingested: rowsIngested,
      last_synced_at: newHighWaterMark ?? since?.toISOString() ?? null,
      error_message: syncError ?? null,
      completed_at: new Date().toISOString(),
    })
    .eq("id", job.id);

  await supabaseServer
    .from("db_connections")
    .update({
      status: syncError ? "error" : "connected",
      error_message: syncError ?? null,
    })
    .eq("id", connectionId);

  return { jobId: job.id, rowsIngested, newHighWaterMark, error: syncError };
}
