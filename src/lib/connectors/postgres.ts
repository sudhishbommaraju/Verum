import type { IConnector, ColumnInfo } from "./base";
import { MAX_ROWS_PER_SYNC, PREVIEW_ROWS, CONNECTION_TIMEOUT_MS } from "./base";

interface PgConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  ssl: boolean;
}

export class PostgresConnector implements IConnector {
  private config: PgConfig;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private pool: any | null = null;

  constructor(config: PgConfig) {
    this.config = config;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async getPool(): Promise<any> {
    if (this.pool) return this.pool;
    // Dynamic import keeps pg out of the browser bundle
    const { Pool } = await import("pg");
    this.pool = new Pool({
      host: this.config.host,
      port: this.config.port,
      database: this.config.database,
      user: this.config.user,
      password: this.config.password,
      connectionTimeoutMillis: CONNECTION_TIMEOUT_MS,
      idleTimeoutMillis: 10_000,
      max: 3,
      ssl: this.config.ssl ? { rejectUnauthorized: false } : false,
    });
    return this.pool;
  }

  async testConnection(): Promise<void> {
    const pool = await this.getPool();
    const client = await pool.connect();
    try {
      await client.query("SELECT 1");
    } finally {
      client.release();
    }
  }

  async getTables(): Promise<string[]> {
    const pool = await this.getPool();
    const { rows } = await pool.query<{ table_name: string }>(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
        AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);
    return rows.map((r) => r.table_name);
  }

  async getColumns(table: string): Promise<ColumnInfo[]> {
    const pool = await this.getPool();
    const { rows } = await pool.query<{ column_name: string; data_type: string }>(
      `SELECT column_name, data_type
       FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = $1
       ORDER BY ordinal_position`,
      [table]
    );
    return rows.map((r) => ({ name: r.column_name, type: r.data_type }));
  }

  async previewRows(
    table: string,
    limit = PREVIEW_ROWS
  ): Promise<Record<string, unknown>[]> {
    const pool = await this.getPool();
    const { rows } = await pool.query(
      `SELECT * FROM "${table}" LIMIT $1`,
      [Math.min(limit, PREVIEW_ROWS)]
    );
    return rows;
  }

  async fetchRowsSince(
    table: string,
    timestampField: string,
    since: Date | null,
    limit = MAX_ROWS_PER_SYNC
  ): Promise<Record<string, unknown>[]> {
    const pool = await this.getPool();
    const cap = Math.min(limit, MAX_ROWS_PER_SYNC);

    if (since) {
      const { rows } = await pool.query(
        `SELECT * FROM "${table}"
         WHERE "${timestampField}" > $1
         ORDER BY "${timestampField}" ASC
         LIMIT $2`,
        [since, cap]
      );
      return rows;
    }

    const { rows } = await pool.query(
      `SELECT * FROM "${table}"
       ORDER BY "${timestampField}" ASC
       LIMIT $1`,
      [cap]
    );
    return rows;
  }

  async close(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }
}
