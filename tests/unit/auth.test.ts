import { afterEach, describe, expect, it, vi } from "vitest";
import { buildAuthOptions } from "../../src/server/auth";

describe("auth config", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("enables email/password and both oauth providers when creds set", () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "google-id");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "google-secret");
    vi.stubEnv("GITHUB_CLIENT_ID", "github-id");
    vi.stubEnv("GITHUB_CLIENT_SECRET", "github-secret");
    const opts = buildAuthOptions();
    expect(opts.emailAndPassword?.enabled).toBe(true);
    expect(Object.keys(opts.socialProviders ?? {})).toEqual(
      expect.arrayContaining(["google", "github"]),
    );
  });

  it("omits oauth providers when creds are unset", () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "");
    vi.stubEnv("GITHUB_CLIENT_ID", "");
    vi.stubEnv("GITHUB_CLIENT_SECRET", "");
    const opts = buildAuthOptions();
    expect(opts.socialProviders ?? {}).toEqual({});
  });

  it("enables two factor", () => {
    expect(buildAuthOptions().plugins?.length).toBeGreaterThan(0);
  });
});
