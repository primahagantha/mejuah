import { describe, expect, it } from "vitest";
import { createRequestLogger } from "../../src/server/core/logger";

describe("logger", () => {
  it("carries the request id", () => {
    const child = createRequestLogger("req-123");
    expect(child.bindings().requestId).toBe("req-123");
  });
});
