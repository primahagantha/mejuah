import { describe, expect, it } from "vitest";
import { createEnv } from "../helpers/env";

describe("env", () => {
  it("fails when BETTER_AUTH_SECRET is missing", () => {
    expect(() => createEnv({ BETTER_AUTH_SECRET: undefined })).toThrow();
  });

  it("coerces numeric rate limits", () => {
    const result = createEnv({
      BETTER_AUTH_SECRET: "x".repeat(32),
      RATE_LIMIT_ANON: "42",
    });
    expect(result.server.RATE_LIMIT_ANON).toBe(42);
  });
});
