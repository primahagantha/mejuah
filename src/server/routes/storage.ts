import { zValidator } from "@hono/zod-validator";
import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { allowedMime, env } from "../core/env";
import { logger } from "../core/logger";
import { files } from "../core/schema";
import { getUser, requireAuth } from "../middleware/auth";
import { jsonError } from "../middleware/error";
import { validationHook } from "../middleware/validation";
import { db } from "../platform/db";
import { createStorageProvider } from "../platform/storage";

const hasAnyR2 = Boolean(
  env.R2_ACCOUNT_ID || env.R2_ACCESS_KEY_ID || env.R2_SECRET_ACCESS_KEY || env.R2_BUCKET,
);
const hasFullR2 = Boolean(
  env.R2_ACCOUNT_ID && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY && env.R2_BUCKET,
);
if (hasAnyR2 && !hasFullR2) {
  throw new Error(
    "Partial R2 configuration detected. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_BUCKET together.",
  );
}

if (!hasFullR2 && process.env.NODE_ENV === "production") {
  logger.warn(
    "R2 storage unconfigured in production; using ephemeral in-memory storage fallback (not suitable for multi-instance production)",
  );
}

export const storageProvider = createStorageProvider({
  mode: hasFullR2 ? "s3" : "memory",
  allowedMime,
  maxBytes: env.UPLOAD_MAX_BYTES,
  accountId: env.R2_ACCOUNT_ID,
  accessKeyId: env.R2_ACCESS_KEY_ID,
  secretAccessKey: env.R2_SECRET_ACCESS_KEY,
  bucket: env.R2_BUCKET,
  publicUrl: env.R2_PUBLIC_URL,
});

const presignSchema = z.object({
  filename: z.string().trim().min(1).max(255),
  mime: z.string().min(1),
  size: z.coerce.number().int().positive().max(env.UPLOAD_MAX_BYTES),
});

const confirmSchema = z.object({ id: z.uuid() });

export const storageRoutes = new Hono()
  .use("*", requireAuth)
  .post("/presign", zValidator("json", presignSchema, validationHook), async (c) => {
    const user = getUser(c);
    const { filename, mime, size } = c.req.valid("json");
    const safe =
      filename
        .replace(/[^a-zA-Z0-9._-]/g, "_")
        .replace(/^\.+/, "")
        .slice(0, 180) || "file";
    const key = `users/${user.id}/${crypto.randomUUID()}-${safe}`;
    let url: string;
    try {
      url = await storageProvider.presignPut(key, mime, size);
    } catch (error) {
      return jsonError(c, "VALIDATION_ERROR", (error as Error).message, 400);
    }
    const [row] = await db()
      .insert(files)
      .values({ userId: user.id, key, mime, size, status: "pending" })
      .returning();
    if (!row) return jsonError(c, "INTERNAL", "Failed to create file record", 500);
    return c.json({ uploadUrl: url, fileId: row.id, key });
  })
  .post("/confirm", zValidator("json", confirmSchema, validationHook), async (c) => {
    const user = getUser(c);
    const { id } = c.req.valid("json");
    const [pending] = await db()
      .select()
      .from(files)
      .where(and(eq(files.id, id), eq(files.userId, user.id)));
    if (!pending) return jsonError(c, "NOT_FOUND", "File not found", 404);
    if (pending.status === "uploaded") return c.json({ file: pending });
    const meta = await storageProvider.head(pending.key);
    if (!meta) return jsonError(c, "NOT_FOUND", "File not found", 404);
    if (
      (meta.contentLength !== undefined && meta.contentLength !== pending.size) ||
      (meta.contentType !== undefined && meta.contentType !== pending.mime)
    ) {
      return jsonError(c, "VALIDATION_ERROR", "Uploaded object metadata mismatch", 400);
    }
    const [row] = await db()
      .update(files)
      .set({ status: "uploaded", updatedAt: new Date() })
      .where(and(eq(files.id, id), eq(files.userId, user.id), eq(files.status, "pending")))
      .returning();
    if (!row) return jsonError(c, "NOT_FOUND", "File not found", 404);
    return c.json({ file: row });
  });
