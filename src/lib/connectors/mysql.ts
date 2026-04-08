import type { IConnector, ColumnInfo } from "./base";
import { MAX_ROWS_PER_SYNC, PREVIEW_ROWS, CONNECTION_TIMEOUT_MS } from "./base";

interface MySQLConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  ssl: boolean;
}

export class MySQLConnector implements IConnector {
  private config: MySQLConfig;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private pool: any | null = null;

  constructor(config: MySQLConfig) {
    this.config = config;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async getPool(): Promise<any> {
    if (this.pool) return this.pool;
    const mysql = await import("mysql2/promise");
    this.pool = mysql.createPool({
      host: this.config.host,
      port: this.config.port,
      database: this.config.database,
      user: this.config.user,
      password: this.config.password,
      connectTimeout: CONNECTION_TIMEOUT_MS,
      connectionLimit: 3,
      ssl: this.config.ssl ? { rejectUnauthorized: false } : undefined,
      // Read-only hint — prevents accidental writes (requires DB user grants)
      flags: ["-MULTI_STATEMENTS"],
    });
    return this.pool;
  }

  async testConnection(): Promise<void> {
    const pool = await this.getPool();
    const conn = await pool.getConnection();
    try {
      await conn.query("SELECT 1");
    } finally {
      conn.release();
    }
  }

  async getTables(): Promise<string[]> {
    const pool = await this.getPool();
    const [rows] = await pool.query<Array<Record<string, string>>>(
      `SELECT TABLE_NAME
       FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_TYPE = 'BASE TABLE'
       ORDER BY TABLE_NAME`
    );
    return (rows as Array<{ TABLE_NAME: string }>).map((r) => r.TABLE_NAME);
  }

  async getColumns(table: string): Promise<ColumnInfo[]> {
    const pool = await this.getPool();
    const [rows] = await pool.query(
      `SELECT COLUMN_NAME AS name, DATA_TYPE AS type
       FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?
       ORDER BY ORDINAL_POSITION`,
      [table]
    );
    return rows as ColumnInfo[];
  }

  async previewRows(
    table: string,
    limit = PREVIEW_ROWS
  ): Promise<Record<string, unknown>[]> {
    const pool = await this.getPool();
    const [rows] = await pool.query(
      `SELECT * FROM \`${table}\` LIMIT ?`,
      [Math.min(limit, PREVIEW_ROWS)]
    );
    return rows as Record<string, unknown>[];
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
      const [rows] = await pool.query(
        `SELECT * FROM \`${table}\`
         WHERE \`${timestampField}\` > ?
         ORDER BY \`${timestampField}\` ASC
         LIMIT ?`,
        [since, cap]
      );
      return rows as Record<string, unknown>[];
    }

    const [rows] = await pool.query(
      `SELECT * FROM \`${table}\`
       ORDER BY \`${timestampField}\` ASC
       LIMIT ?`,
      [cap]
    );
    return rows as Record<string, unknown>[];
  }

  async close(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }
}
