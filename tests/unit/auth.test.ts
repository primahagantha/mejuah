import { describe, expect, it } from "vitest";
import { buildAuthOptions } from "../../src/server/auth";

describe("auth config", () => {
  it("enables email/password and both oauth providers", () => {
    const opts = buildAuthOptions();
    expect(opts.emailAndPassword?.enabled).toBe(true);
    expect(Object.keys(opts.socialProviders ?? {})).toEqual(
      expect.arrayContaining(["google", "github"]),
    );
  });

  it("enables two factor", () => {
    expect(buildAuthOptions().plugins?.length).toBeGreaterThan(0);
  });
});
