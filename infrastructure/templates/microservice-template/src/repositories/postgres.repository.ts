import { Pool } from 'pg';
import type { Logger } from '@kokom/logger';

/**
 * Owns the PostgreSQL connection pool for a single microservice and enforces
 * schema isolation via `search_path`.
 */
export class ServicePostgresRepository {
  private readonly pool: Pool;

  constructor(
    connectionString: string,
    private readonly schema: string,
    private readonly logger?: Logger
  ) {
    this.pool = new Pool({
      connectionString,
      max: 10,
      connectionTimeoutMillis: 3000,
      idleTimeoutMillis: 30000
    });

    this.pool.on('connect', (client) => {
      void client.query(`SET search_path TO "${this.schema}", public`);
    });

    this.pool.on('error', (err) => {
      this.logger?.error({ err, schema: this.schema }, 'Service PostgreSQL pool error');
    });
  }

  async ping(): Promise<void> {
    await this.pool.query('SELECT 1');
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
