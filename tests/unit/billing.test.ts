import { createHash, createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  getBillingProvider,
  verifyMidtransSignature,
  verifyStripeSignature,
  verifyXenditToken,
} from "../../src/server/billing";
import { hasRequiredRole } from "../../src/server/middleware/rbac";

describe("billing webhook signatures", () => {
  it("verifies valid and rejects invalid Stripe HMAC-SHA256 signatures", () => {
    const raw = JSON.stringify({ id: "evt_1" });
    const secret = "whsec_test";
    const ts = "1700000000";
    const v1 = createHmac("sha256", secret).update(`${ts}.${raw}`).digest("hex");
    expect(verifyStripeSignature(raw, `t=${ts},v1=${v1}`, secret)).toBe(true);
    expect(verifyStripeSignature(raw, `t=${ts},v1=bad`, secret)).toBe(false);
    expect(verifyStripeSignature(raw, undefined, secret)).toBe(false);
  });

  it("verifies valid and rejects invalid Midtrans SHA-512 signatures", () => {
    const serverKey = "SB-Mid-server-test";
    const sig = createHash("sha512").update(`order-120010000${serverKey}`).digest("hex");
    expect(verifyMidtransSignature("order-1", "200", "10000", sig, serverKey)).toBe(true);
    expect(verifyMidtransSignature("order-1", "200", "10000", "wrong", serverKey)).toBe(false);
  });

  it("verifies Xendit callback token with constant-time compare", () => {
    expect(verifyXenditToken("tok_abc", "tok_abc")).toBe(true);
    expect(verifyXenditToken("tok_xyz", "tok_abc")).toBe(false);
    expect(verifyXenditToken(undefined, "tok_abc")).toBe(false);
  });

  it("returns null when billing provider is none", () => {
    expect(getBillingProvider("none")).toBeNull();
    expect(getBillingProvider("stripe")?.name).toBe("stripe");
    expect(getBillingProvider("midtrans")?.name).toBe("midtrans");
    expect(getBillingProvider("xendit")?.name).toBe("xendit");
  });
});

describe("rbac helper", () => {
  it("checks org role membership accurately", () => {
    expect(hasRequiredRole("owner", ["owner", "admin"])).toBe(true);
    expect(hasRequiredRole("admin", ["owner", "admin"])).toBe(true);
    expect(hasRequiredRole("member", ["owner", "admin"])).toBe(false);
    expect(hasRequiredRole(null, ["owner", "admin", "member"])).toBe(false);
  });
});
