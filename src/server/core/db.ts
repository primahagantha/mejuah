import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "./env";
import * as schema from "./schema";

export type DrizzleDb = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __db?: DrizzleDb };

export function getDb(): DrizzleDb {
  if (globalForDb.__db) return globalForDb.__db;
  const client = postgres(env.DATABASE_URL, {
    max: env.DEPLOY_TARGET === "cloudflare" || env.DEPLOY_TARGET === "vercel" ? 1 : 10,
    prepare: false,
  });
  const db = drizzle(client, { schema });
  globalForDb.__db = db;
  return db;
}

export { schema };
