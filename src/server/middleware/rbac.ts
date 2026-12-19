import { and, eq } from "drizzle-orm";
import { memberships } from "../core/schema";
import { db } from "../platform/db";

export type OrgRole = "owner" | "admin" | "member";

export async function getOrgRole(organizationId: string, userId: string): Promise<OrgRole | null> {
  const [row] = await db()
    .select({ role: memberships.role })
    .from(memberships)
    .where(and(eq(memberships.organizationId, organizationId), eq(memberships.userId, userId)))
    .limit(1);
  return row?.role ?? null;
}

export function hasRequiredRole(actual: OrgRole | null, allowed: readonly OrgRole[]): boolean {
  if (!actual) return false;
  return allowed.includes(actual);
}
