import type { IConnector } from "./base";
import { PostgresConnector } from "./postgres";
import { MySQLConnector } from "./mysql";
import { MongoDBConnector } from "./mongodb";
import { decryptPassword } from "./encrypt";
import type { DbConnection } from "@/lib/types";

export interface ConnectorConfig {
  dbType: DbConnection["db_type"];
  host: string;
  port: number;
  database: string;
  username: string;
  encryptedPassword: string;
  ssl: boolean;
}

/**
 * Build an IConnector from a DbConnection row.
 * Decrypts the stored password before passing it to the adapter.
 */
export function createConnector(config: ConnectorConfig): IConnector {
  const password = decryptPassword(config.encryptedPassword);

  switch (config.dbType) {
    case "postgresql":
      return new PostgresConnector({
        host: config.host,
        port: config.port,
        database: config.database,
        user: config.username,
        password,
        ssl: config.ssl,
      });

    case "mysql":
      return new MySQLConnector({
        host: config.host,
        port: config.port,
        database: config.database,
        user: config.username,
        password,
        ssl: config.ssl,
      });

    case "mongodb":
      return new MongoDBConnector({
        host: config.host,
        port: config.port,
        database: config.database,
        user: config.username,
        password,
        ssl: config.ssl,
      });

    default:
      throw new Error(`Unsupported database type: ${config.dbType}`);
  }
}
