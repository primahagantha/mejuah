import type { Context, Next } from "hono";
import { corsOrigins } from "../core/env";
import { jsonError } from "./error";

export async function originMiddleware(c: Context, next: Next): Promise<void | Response> {
  const method = c.req.method;
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return next();
  const origin = c.req.header("origin");
  if (origin && !corsOrigins.includes(origin)) {
    return jsonError(c, "FORBIDDEN", "Origin not allowed", 403);
  }
  return next();
}
