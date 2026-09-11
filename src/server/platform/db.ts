import { getDb, type DrizzleDb } from "../core/db";

export type { DrizzleDb };

export function db(): DrizzleDb {
  return getDb();
}
