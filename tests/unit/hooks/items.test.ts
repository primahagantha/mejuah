import { describe, expect, it } from "vitest";
import { itemKeys } from "../../../src/features/items";

describe("itemKeys", () => {
  it("scopes list keys by filter", () => {
    expect(itemKeys.list({ status: "todo" })).toEqual(["items", "list", { status: "todo" }]);
  });
});
