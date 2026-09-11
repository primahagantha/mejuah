import { describe, expect, it, vi } from "vitest";
import { createMailer } from "../../src/server/email";

describe("mailer", () => {
  it("logs instead of sending when no api key", async () => {
    const log = vi.fn();
    const mailer = createMailer({ apiKey: undefined, from: "noreply@example.com", sink: log });
    await mailer.send({ to: "a@b.com", subject: "Hi", html: "<p>Hi</p>" });
    expect(log).toHaveBeenCalledOnce();
  });

  it("sends via transport when configured", async () => {
    const transport = vi.fn().mockResolvedValue(undefined);
    const mailer = createMailer({ apiKey: "key", from: "noreply@example.com", transport });
    await mailer.send({ to: "a@b.com", subject: "Hi", html: "<p>Hi</p>" });
    expect(transport).toHaveBeenCalledOnce();
  });
});
