import type { IConnector, ColumnInfo } from "./base";
import { MAX_ROWS_PER_SYNC, PREVIEW_ROWS, CONNECTION_TIMEOUT_MS } from "./base";

interface MongoConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  ssl: boolean;
}

export class MongoDBConnector implements IConnector {
  private config: MongoConfig;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private client: any | null = null;

  constructor(config: MongoConfig) {
    this.config = config;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async getClient(): Promise<any> {
    if (this.client) return this.client;
    const { MongoClient } = await import("mongodb");

    const auth =
      this.config.user && this.config.password
        ? `${encodeURIComponent(this.config.user)}:${encodeURIComponent(this.config.password)}@`
        : "";
    const protocol = this.config.ssl ? "mongodb+srv" : "mongodb";
    const uri = `${protocol}://${auth}${this.config.host}:${this.config.port}/${this.config.database}`;

    this.client = new MongoClient(uri, {
      connectTimeoutMS: CONNECTION_TIMEOUT_MS,
      serverSelectionTimeoutMS: CONNECTION_TIMEOUT_MS,
      // Read-only: no special flag needed; enforced by DB user permissions
    });

    await this.client.connect();
    return this.client;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private db(): any {
    if (!this.client) throw new Error("Not connected");
    return this.client.db(this.config.database);
  }

  async testConnection(): Promise<void> {
    const client = await this.getClient();
    await client.db("admin").command({ ping: 1 });
  }

  async getTables(): Promise<string[]> {
    await this.getClient();
    const collections = await this.db().listCollections().toArray();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return collections.map((c: any) => c.name as string);
  }

  async getColumns(collection: string): Promise<ColumnInfo[]> {
    await this.getClient();
    // Sample one document to infer field names (MongoDB is schemaless)
    const doc = await this.db().collection(collection).findOne({});
    if (!doc) return [];
    return Object.entries(doc).map(([name, value]) => ({
      name,
      type: Array.isArray(value) ? "array" : typeof value,
    }));
  }

  async previewRows(
    collection: string,
    limit = PREVIEW_ROWS
  ): Promise<Record<string, unknown>[]> {
    await this.getClient();
    const docs = await this.db()
      .collection(collection)
      .find({})
      .limit(Math.min(limit, PREVIEW_ROWS))
      .toArray();
    // Convert _id ObjectId to string for JSON serialisation
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return docs.map((d: any) => ({ ...d, _id: String(d._id) }));
  }

  async fetchRowsSince(
    collection: string,
    timestampField: string,
    since: Date | null,
    limit = MAX_ROWS_PER_SYNC
  ): Promise<Record<string, unknown>[]> {
    await this.getClient();
    const cap = Math.min(limit, MAX_ROWS_PER_SYNC);
    const filter = since ? { [timestampField]: { $gt: since } } : {};
    const docs = await this.db()
      .collection(collection)
      .find(filter)
      .sort({ [timestampField]: 1 })
      .limit(cap)
      .toArray();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return docs.map((d: any) => ({ ...d, _id: String(d._id) }));
  }

  async close(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
    }
  }
}
