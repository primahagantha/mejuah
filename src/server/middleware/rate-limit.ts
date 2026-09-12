import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import type { Context, Next } from "hono";
import { env } from "../core/env";
import { jsonError } from "./error";

export function deriveKey(c: Context, userId?: string): string {
  if (userId) return `user:${userId}:${c.req.path}`;
  const ip = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  return `ip:${ip}:${c.req.path}`;
}

let limiter: Ratelimit | null = null;

function getLimiter(): Ratelimit | null {
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) return null;
  limiter ??= new Ratelimit({
    redis: new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN }),
    limiter: Ratelimit.slidingWindow(env.RATE_LIMIT_ANON, "1 m"),
  });
  return limiter;
}

export async function rateLimitMiddleware(c: Context, next: Next): Promise<Response | undefined> {
  const bucket = c.get("user") as { id?: string } | undefined;
  const key = deriveKey(c, bucket?.id);
  const active = getLimiter();
  if (!active) {
    await next();
    return;
  }
  const result = await active.limit(key);
  c.header("x-ratelimit-remaining", String(result.remaining));
  if (!result.success) {
    c.header("retry-after", String(Math.ceil((result.reset - Date.now()) / 1000)));
    return jsonError(c, "RATE_LIMITED", "Too many requests", 429);
  }
  await next();
}
