import type { Context, Next } from "hono";
import { createRequestLogger } from "../core/logger";

const REQUEST_ID_RE = /^[a-zA-Z0-9._-]{1,128}$/;

export async function requestLogger(c: Context, next: Next): Promise<void> {
  const incoming = c.req.header("x-request-id")?.trim();
  const requestId = incoming && REQUEST_ID_RE.test(incoming) ? incoming : crypto.randomUUID();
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
