import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { memberships, organizations, users } from "../core/schema";
import { getUser, requireAuth } from "../middleware/auth";
import { jsonError } from "../middleware/error";
import { getOrgRole, hasRequiredRole } from "../middleware/rbac";
import { validationHook } from "../middleware/validation";
import { db } from "../platform/db";

const createOrgSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .min(2)
    .max(60),
});

const orgIdParam = z.object({ orgId: z.uuid() });

const addMemberSchema = z.object({
  email: z.email(),
  role: z.enum(["admin", "member"]).default("member"),
});

export const orgsRoutes = new Hono()
  .use("*", requireAuth)
  .get("/", async (c) => {
    const user = getUser(c);
    const rows = await db()
      .select({
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
        role: memberships.role,
        createdAt: organizations.createdAt,
      })
      .from(memberships)
      .innerJoin(organizations, eq(memberships.organizationId, organizations.id))
      .where(eq(memberships.userId, user.id));
    return c.json({ organizations: rows });
  })
  .post("/", zValidator("json", createOrgSchema, validationHook), async (c) => {
    const user = getUser(c);
    const input = c.req.valid("json");
    try {
      const created = await db().transaction(async (tx) => {
        const [org] = await tx.insert(organizations).values(input).returning();
        if (!org) throw new Error("Failed to create organization");
        await tx.insert(memberships).values({
          organizationId: org.id,
          userId: user.id,
          role: "owner",
        });
        return org;
      });
      return c.json({ organization: created }, 201);
    } catch (error) {
      const pgCode =
        (error as { code?: string; cause?: { code?: string } }).code ??
        (error as { cause?: { code?: string } }).cause?.code;
      if (pgCode === "23505") {
        return jsonError(c, "CONFLICT", "Organization slug is already taken", 409);
      }
      throw error;
    }
  })
  .get("/:orgId/members", zValidator("param", orgIdParam, validationHook), async (c) => {
    const user = getUser(c);
    const { orgId } = c.req.valid("param");
    const role = await getOrgRole(orgId, user.id);
    if (!role) return jsonError(c, "FORBIDDEN", "Not a member of this organization", 403);
    const rows = await db()
      .select({
        userId: users.id,
        name: users.name,
        email: users.email,
        role: memberships.role,
        joinedAt: memberships.createdAt,
      })
      .from(memberships)
      .innerJoin(users, eq(memberships.userId, users.id))
      .where(eq(memberships.organizationId, orgId));
    return c.json({ members: rows });
  })
  .post(
    "/:orgId/members",
    zValidator("param", orgIdParam, validationHook),
    zValidator("json", addMemberSchema, validationHook),
    async (c) => {
      const user = getUser(c);
      const { orgId } = c.req.valid("param");
      const { email, role: targetRole } = c.req.valid("json");
      const callerRole = await getOrgRole(orgId, user.id);
      if (!hasRequiredRole(callerRole, ["owner", "admin"])) {
        return jsonError(c, "FORBIDDEN", "Only owner or admin can add members", 403);
      }
      const [target] = await db().select().from(users).where(eq(users.email, email)).limit(1);
      if (!target) return jsonError(c, "NOT_FOUND", "User not found", 404);
      const [member] = await db()
        .insert(memberships)
        .values({ organizationId: orgId, userId: target.id, role: targetRole })
        .onConflictDoNothing()
        .returning();
      return c.json({ member: member ?? null }, 201);
    },
  );
