import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { logger } from "../core/logger";

export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL";

export interface FieldError {
  path: string;
  message: string;
}

export function jsonError(
  c: Context,
  code: ErrorCode,
  message: string,
  status: number,
  fieldErrors?: FieldError[],
): Response {
  return c.json(
    {
      error: {
        code,
        message,
        requestId: c.get("requestId") as string | undefined,
        ...(fieldErrors && fieldErrors.length > 0 ? { fieldErrors } : {}),
      },
    },
    status as never,
  );
}

export async function errorHandler(err: Error, c: Context): Promise<Response> {
  if (err instanceof HTTPException) {
    const code: ErrorCode =
      err.status === 400
        ? "VALIDATION_ERROR"
        : err.status === 401
          ? "UNAUTHORIZED"
          : err.status === 403
            ? "FORBIDDEN"
            : err.status === 404
              ? "NOT_FOUND"
              : err.status === 409
                ? "CONFLICT"
                : err.status === 429
                  ? "RATE_LIMITED"
                  : "INTERNAL";
    const message = err.status >= 500 ? "Internal server error" : err.message;
    if (err.status >= 500) {
      logger.error({ err, requestId: c.get("requestId") }, "Unhandled HTTPException");
    }
    return jsonError(c, code, message, err.status);
  }
  logger.error({ err, requestId: c.get("requestId") }, "Unhandled error");
  return jsonError(c, "INTERNAL", "Internal server error", 500);
}

export function notFound(c: Context): Response {
  return jsonError(c, "NOT_FOUND", "Not found", 404);
}
