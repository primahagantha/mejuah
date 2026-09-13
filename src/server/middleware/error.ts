import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";

export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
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
              : err.status === 429
                ? "RATE_LIMITED"
                : "INTERNAL";
    return jsonError(c, code, err.message, err.status);
  }
  return jsonError(c, "INTERNAL", "Internal server error", 500);
}

export function notFound(c: Context): Response {
  return jsonError(c, "NOT_FOUND", "Not found", 404);
}
