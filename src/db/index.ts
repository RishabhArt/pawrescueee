
import * as schema from './schema';

// Support two backends: libsql (Turso) when env vars are provided, otherwise fall back to better-sqlite3 for local development.
let db: any;

if (process.env.TURSO_CONNECTION_URL && process.env.TURSO_AUTH_TOKEN) {
  // Use libsql client for remote DB
  const { drizzle } = await import('drizzle-orm/libsql');
  const { createClient } = await import('@libsql/client');
  const client = createClient({
    url: process.env.TURSO_CONNECTION_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
  db = drizzle(client, { schema });
} else {
  // Local SQLite fallback using better-sqlite3
  const { drizzle } = await import('drizzle-orm');
  const Database = (await import('better-sqlite3')).default;
  const sqlitePath = process.env.SQLITE_DB_PATH || './dev.sqlite3';
  const sqlite = new Database(sqlitePath);
  db = drizzle(sqlite, { schema });
}

export { db };

export type Database = typeof db;