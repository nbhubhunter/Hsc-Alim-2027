import "server-only";

import { createClient, type Client, type InValue } from "@libsql/client";

const globalForDb = globalThis as unknown as { hscTursoClient?: Client };

export function getDb(): Client {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  if (!url || !authToken) {
    throw new Error("Turso environment variables are not configured.");
  }
  if (!globalForDb.hscTursoClient) {
    globalForDb.hscTursoClient = createClient({ url, authToken });
  }
  return globalForDb.hscTursoClient;
}

export async function executeSql(sql: string, args: InValue[] = []) {
  return getDb().execute({ sql, args });
}

export async function selectRows<T>(sql: string, args: InValue[] = []): Promise<T[]> {
  const result = await executeSql(sql, args);
  return result.rows as unknown as T[];
}

export async function selectOne<T>(sql: string, args: InValue[] = []): Promise<T | null> {
  const rows = await selectRows<T>(sql, args);
  return rows[0] ?? null;
}
