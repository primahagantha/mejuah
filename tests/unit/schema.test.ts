import { describe, expect, it } from "vitest";
import { files, items } from "../../src/server/core/schema";

describe("schema", () => {
  it("items has soft-delete and user index columns", () => {
    expect(Object.keys(items)).toContain("deletedAt");
    expect(Object.keys(items)).toContain("userId");
  });

  it("files uses pending/uploaded status", () => {
    expect(files.status.enumValues).toEqual(["pending", "uploaded"]);
  });
});
