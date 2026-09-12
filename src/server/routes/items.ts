import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, isNull } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { items } from "../core/schema";
import { getUser, requireAuth } from "../middleware/auth";
import { jsonError } from "../middleware/error";
import { validationHook } from "../middleware/validation";
import { db } from "../platform/db";

const createSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).optional(),
  status: z.enum(["todo", "in_progress", "done"]).default("todo"),
});

const updateSchema = createSchema.partial();

const listSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.uuid().optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional(),
});

export const itemsRoutes = new Hono()
  .use("*", requireAuth)
  .get("/", zValidator("query", listSchema, validationHook), async (c) => {
    const user = getUser(c);
    const { limit, status } = c.req.valid("query");
    const rows = await db()
      .select()
      .from(items)
      .where(
        and(
          eq(items.userId, user.id),
          isNull(items.deletedAt),
          ...(status ? [eq(items.status, status)] : []),
        ),
      )
      .orderBy(desc(items.createdAt))
      .limit(limit + 1);
    const hasMore = rows.length > limit;
    const data = hasMore ? rows.slice(0, limit) : rows;
    return c.json({ items: data, nextCursor: hasMore ? data[data.length - 1]?.id : null });
  })
  .post("/", zValidator("json", createSchema, validationHook), async (c) => {
    const user = getUser(c);
    const input = c.req.valid("json");
    const [created] = await db()
      .insert(items)
      .values({ ...input, userId: user.id })
      .returning();
    return c.json({ item: created }, 201);
  })
  .patch("/:id", zValidator("json", updateSchema, validationHook), async (c) => {
    const user = getUser(c);
    const id = c.req.param("id");
    const input = c.req.valid("json");
    const [updated] = await db()
      .update(items)
      .set({ ...input, updatedAt: new Date() })
      .where(and(eq(items.id, id), eq(items.userId, user.id), isNull(items.deletedAt)))
      .returning();
    if (!updated) return jsonError(c, "NOT_FOUND", "Item not found", 404);
    return c.json({ item: updated });
  })
  .delete("/:id", async (c) => {
    const user = getUser(c);
    const id = c.req.param("id");
    const [deleted] = await db()
      .update(items)
      .set({ deletedAt: new Date() })
      .where(and(eq(items.id, id), eq(items.userId, user.id), isNull(items.deletedAt)))
      .returning();
    if (!deleted) return jsonError(c, "NOT_FOUND", "Item not found", 404);
    return c.body(null, 204);
  });
