import type { Context } from "hono";
import { jsonError } from "./error";

type ValidationIssue = {
  path: Array<string | number | symbol>;
  message: string;
};

type ValidationHookResult =
  | { success: true; data: unknown }
  | { success: false; data: unknown; error: { issues: ValidationIssue[] } };

export function validationHook(result: ValidationHookResult, c: Context): Response | undefined {
  if (!result.success) {
    const issues = result.error.issues;
    const message =
      issues.length > 0
        ? issues
            .map((issue) =>
              issue.path.length > 0 ? `${issue.path.join(".")}: ${issue.message}` : issue.message,
            )
            .join("; ")
        : "Validation failed";
    const fieldErrors = issues.map((issue) => ({
      path: issue.path.map(String).join("."),
      message: issue.message,
    }));
    return jsonError(c, "VALIDATION_ERROR", message, 400, fieldErrors);
  }
  return undefined;
}
