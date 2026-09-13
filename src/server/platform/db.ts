import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { type DrizzleDb, getDb, schema } from "../core/db";
import { env } from "../core/env";

export type { DrizzleDb };

let hyperdriveDb: DrizzleDb | undefined;

function resolveHyperdriveConnectionString(): string | undefined {
  try {
    const scope = globalThis as unknown as Record<string, unknown>;
    const binding = scope.__HYPERDRIVE__ as { connectionString?: unknown } | undefined;
    if (typeof binding?.connectionString === "string" && binding.connectionString.length > 0) {
      return binding.connectionString;
    }
    const local = process.env.HYPERDRIVE_CONNECTION_STRING;
    if (typeof local === "string" && local.length > 0) {
      return local;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function db(): DrizzleDb {
  if (env.DEPLOY_TARGET !== "cloudflare") {
    return getDb();
  }
  const connectionString = resolveHyperdriveConnectionString();
  if (connectionString === undefined) {
    return getDb();
  }
  if (hyperdriveDb) {
    return hyperdriveDb;
  }
  const client = postgres(connectionString, { max: 1, prepare: false });
  hyperdriveDb = drizzle(client, { schema });
  return hyperdriveDb;
}
