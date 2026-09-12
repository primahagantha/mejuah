import { type DrizzleDb, getDb } from "../core/db";

export type { DrizzleDb };

export function db(): DrizzleDb {
  return getDb();
}
