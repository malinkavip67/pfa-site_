import "server-only";

import { randomUUID } from "node:crypto";
import { Pool, type PoolClient, type QueryResultRow } from "pg";
import { unstable_cache } from "next/cache";

const rawConnectionString = process.env.DATABASE_URL;

if (!rawConnectionString) {
  throw new Error("DATABASE_URL is not configured.");
}

const connectionUrl = new URL(rawConnectionString);
const sslMode = connectionUrl.searchParams.get("sslmode");

if (sslMode && ["prefer", "require", "verify-ca"].includes(sslMode)) {
  connectionUrl.searchParams.set("sslmode", "verify-full");
}

const connectionString = connectionUrl.toString();

const globalForPostgres = globalThis as unknown as {
  postgresPool: Pool | undefined;
};

const postgresPool = globalForPostgres.postgresPool ?? new Pool({
  connectionString,
  max: 5,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
  keepAlive: true,
  keepAliveInitialDelayMillis: 10_000,
});

postgresPool?.on("error", () => {
  console.warn("PostgreSQL pool connection was interrupted.");
});

if (postgresPool && process.env.NODE_ENV !== "production") {
  globalForPostgres.postgresPool = postgresPool;
}

export async function databaseQuery<T extends QueryResultRow>(
  query: string,
  params: unknown[] = [],
) {
  if (process.env.DB_QUERY_LOG === "1") {
    console.info(`[db-query] ${query.trim().split(/\s+/).slice(0, 3).join(" ")} at=${new Date().toISOString()}`);
  }
  try {
    const result = await postgresPool.query<T>(query, params);
    return result.rows;
  } catch (error) {
    if (process.env.DB_QUERY_LOG === "1") {
      const code = error && typeof error === "object" && "code" in error ? String(error.code) : "unknown";
      console.warn(`[db-query] failed code=${code.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40)}`);
    }
    if (!isReadOnlyQuery(query) || !isTransientConnectionError(error)) {
      throw error;
    }

    const result = await postgresPool.query<T>(query, params);
    return result.rows;
  }
}

/** Cache only successful public reads. Errors must propagate so they are not stored. */
export async function cachedPublicQuery<T extends QueryResultRow>(query: string, params: string[] = []) {
  if (!isReadOnlyQuery(query)) throw new Error("Only public SELECT queries may be cached.");
  return unstable_cache(
    async () => databaseQuery<T>(query, params),
    ["public-postgres-v1", query, ...params],
    { revalidate: 300 },
  )();
}

export async function withDatabaseTransaction<T>(
  action: (client: PoolClient) => Promise<T>,
) {
  const client = await postgresPool.connect();
  try {
    await client.query("BEGIN");
    const result = await action(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export function createDatabaseId() {
  return `c${randomUUID().replaceAll("-", "")}`;
}

function isReadOnlyQuery(query: string) {
  return /^\s*SELECT\b/i.test(query);
}

function isTransientConnectionError(error: unknown) {
  if (!error || typeof error !== "object" || !("code" in error)) {
    return false;
  }

  return new Set([
    "ECONNRESET",
    "ECONNREFUSED",
    "EPIPE",
    "ETIMEDOUT",
    "57P01",
    "57P02",
    "57P03",
  ]).has(String(error.code));
}
