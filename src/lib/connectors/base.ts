/**
 * IConnector — the contract every database adapter must satisfy.
 * ALL methods are read-only. No writes, no DDL, no schema changes.
 */
export interface ColumnInfo {
  name: string;
  type: string;
}

export interface IConnector {
  /** Verify the connection is reachable (throws on failure). */
  testConnection(): Promise<void>;

  /** List tables (PostgreSQL/MySQL) or collections (MongoDB). */
  getTables(): Promise<string[]>;

  /** Return column names + types for a table/collection. */
  getColumns(table: string): Promise<ColumnInfo[]>;

  /** Return up to `limit` rows for mapping preview. */
  previewRows(table: string, limit?: number): Promise<Record<string, unknown>[]>;

  /**
   * Incremental fetch — returns rows where `timestampField` > `since`.
   * If `since` is null the first `limit` rows ordered by timestamp are returned.
   * Hard cap: max 1 000 rows per call.
   */
  fetchRowsSince(
    table: string,
    timestampField: string,
    since: Date | null,
    limit?: number
  ): Promise<Record<string, unknown>[]>;

  /** Release all connection resources. */
  close(): Promise<void>;
}

export const MAX_ROWS_PER_SYNC = 1_000;
export const PREVIEW_ROWS = 5;
export const CONNECTION_TIMEOUT_MS = 5_000;
