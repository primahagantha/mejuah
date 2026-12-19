import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import type { Context, Next } from "hono";
import { env } from "../core/env";
import { jsonError } from "./error";

const UUID_SEGMENT = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const SENSITIVE_PATHS = [
  "/api/auth/sign-in",
  "/api/auth/sign-up",
  "/api/auth/forget-password",
  "/api/auth/request-password-reset",
  "/api/auth/two-factor",
  "/api/billing/checkout",
  "/api/storage/presign",
];

function isSensitivePath(path: string): boolean {
  return SENSITIVE_PATHS.some((prefix) => path.startsWith(prefix));
}

function normalizePath(path: string): string {
  return path.replace(UUID_SEGMENT, ":id");
}

function getClientIp(c: Context): string {
  const cfIp = c.req.header("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  const vercelIp = c.req.header("x-vercel-forwarded-for")?.split(",").at(-1)?.trim();
  if (vercelIp) return vercelIp;
  const forwarded = c.req.header("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const rightmost = parts.at(-1);
    if (rightmost) return rightmost;
  }
  return c.req.header("x-real-ip")?.trim() || "anonymous";
}

export function deriveKey(c: Context, userId?: string): string {
  const path = normalizePath(c.req.path);
  if (userId) return `user:${userId}:${path}`;
  return `ip:${getClientIp(c)}:${path}`;
}

let anonLimiter: Ratelimit | null = null;
let sensitiveLimiter: Ratelimit | null = null;
let warnedUnconfigured = false;

function getLimiter(sensitive: boolean): Ratelimit | null {
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) {
    if (!warnedUnconfigured && process.env.NODE_ENV === "production") {
      warnedUnconfigured = true;
      console.warn("[rate-limit] Upstash Redis unconfigured in production; limiting disabled");
    }
    return null;
  }
  const redis = new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN });
  if (sensitive) {
    sensitiveLimiter ??= new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(env.RATE_LIMIT_SENSITIVE, "1 m"),
      ephemeralCache: new Map(),
      timeout: 2000,
    });
    return sensitiveLimiter;
  }
  anonLimiter ??= new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(env.RATE_LIMIT_ANON, "1 m"),
    ephemeralCache: new Map(),
    timeout: 2000,
  });
  return anonLimiter;
}

export async function rateLimitMiddleware(c: Context, next: Next): Promise<Response | undefined> {
  if (c.req.path === "/api/health" || c.req.path === "/health") {
    await next();
    return;
  }
  const sensitive = isSensitivePath(c.req.path);
  const bucket = c.get("user") as { id?: string } | undefined;
  const key = deriveKey(c, bucket?.id);
  const active = getLimiter(sensitive);
  if (!active) {
    await next();
    return;
  }
  let result: Awaited<ReturnType<Ratelimit["limit"]>>;
  try {
    result = await active.limit(key);
  } catch {
    await next();
    return;
  }
  c.header("x-ratelimit-remaining", String(result.remaining));
  if (!result.success) {
    c.header("retry-after", String(Math.ceil((result.reset - Date.now()) / 1000)));
    return jsonError(c, "RATE_LIMITED", "Too many requests", 429);
  }
  await next();
}
