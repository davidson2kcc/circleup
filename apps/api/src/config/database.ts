import { Pool } from "pg";
import { env } from "./env.js";

export const dbPool = new Pool({
  connectionString: env.databaseUrl
});

export async function checkDatabaseHealth(): Promise<boolean> {
  const result = await dbPool.query("SELECT 1 AS ok");
  return result.rows[0]?.ok === 1;
}

