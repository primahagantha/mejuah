import type { Context, Next } from "hono";
import { createRequestLogger } from "../core/logger";

export async function requestLogger(c: Context, next: Next): Promise<void> {
  const requestId = c.req.header("x-request-id") ?? crypto.randomUUID();
  c.set("requestId", requestId);
  c.header("x-request-id", requestId);
  const log = createRequestLogger(requestId);
  const start = Date.now();
  await next();
  log.info(
    { method: c.req.method, path: c.req.path, status: c.res.status, ms: Date.now() - start },
    "request",
  );
}
