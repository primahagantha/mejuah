import { describe, expect, it } from "vitest";
import { getDb } from "../../src/server/core/db";
import { db } from "../../src/server/platform/db";

describe("platform db hyperdrive fallback", () => {
  it("returns the node singleton when DEPLOY_TARGET is node", () => {
    const first = db();
    const second = db();
    expect(first).toBeTruthy();
    expect(second).toBe(first);
    expect(first).toBe(getDb());
  });
});
