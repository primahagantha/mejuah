import type { Context, Next } from "hono";
import { auth } from "../auth";
import { jsonError } from "./error";

export async function resolveUser(
  c: Context,
): Promise<{ id: string; email: string; role: string } | null> {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) return null;
  return {
    id: session.user.id,
    email: session.user.email,
    role: (session.user as { role?: string }).role ?? "user",
  };
}

export async function requireAuth(c: Context, next: Next): Promise<Response | undefined> {
  const user = await resolveUser(c);
  if (!user) return jsonError(c, "UNAUTHORIZED", "Authentication required", 401);
  c.set("user", user);
  await next();
}

export function getUser(c: Context): { id: string; email: string; role: string } {
  return c.get("user") as { id: string; email: string; role: string };
}

export async function requireAdmin(c: Context, next: Next): Promise<Response | undefined> {
  const user = c.get("user") as { role?: string } | undefined;
  if (user?.role !== "admin") return jsonError(c, "FORBIDDEN", "Admin required", 403);
  await next();
}
