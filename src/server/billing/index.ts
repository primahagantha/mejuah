import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { env } from "../core/env";
import type { BillingProvider, BillingProviderName } from "./types";

function safeEqualHex(expected: string, actual: string): boolean {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(actual, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function verifyStripeSignature(
  rawBody: string,
  header: string | undefined,
  secret: string,
): boolean {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(
    header.split(",").map((kv) => {
      const [k, v] = kv.trim().split("=");
      return [k ?? "", v ?? ""];
    }),
  );
  const timestamp = parts.t;
  const sig = parts.v1;
  if (!timestamp || !sig) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  return safeEqualHex(expected, sig);
}

export function verifyMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  signatureKey: string | undefined,
  serverKey: string,
): boolean {
  if (!signatureKey || !serverKey) return false;
  const expected = createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest("hex");
  return safeEqualHex(expected, signatureKey);
}

export function verifyXenditToken(header: string | undefined, expectedToken: string): boolean {
  if (!header || !expectedToken) return false;
  return safeEqualHex(expectedToken, header);
}

function createStripeProvider(): BillingProvider {
  const secretKey = env.STRIPE_SECRET_KEY ?? "";
  const webhookSecret = env.STRIPE_WEBHOOK_SECRET ?? "";
  const priceId = env.STRIPE_PRICE_ID_PRO ?? "";
  return {
    name: "stripe",
    async createCheckout(input) {
      if (!secretKey || !priceId) {
        throw new Error("Stripe is not configured (STRIPE_SECRET_KEY / STRIPE_PRICE_ID_PRO)");
      }
      const body = new URLSearchParams({
        mode: "subscription",
        "line_items[0][price]": priceId,
        "line_items[0][quantity]": "1",
        success_url: input.successUrl,
        cancel_url: input.cancelUrl,
        customer_email: input.email,
        "metadata[userId]": input.userId,
        "metadata[plan]": input.plan,
      });
      const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body,
      });
      if (!res.ok) throw new Error(`Stripe checkout error: ${res.status}`);
      const data = (await res.json()) as { id: string; url: string };
      return { provider: "stripe", checkoutUrl: data.url, externalId: data.id };
    },
    verifyWebhook(rawBody, signature) {
      return verifyStripeSignature(rawBody, signature, webhookSecret);
    },
    parseWebhook(rawBody) {
      const event = JSON.parse(rawBody) as {
        type?: string;
        data?: {
          object?: { id?: string; status?: string; metadata?: { userId?: string; plan?: string } };
        };
      };
      const obj = event.data?.object;
      if (!obj?.id) return null;
      const statusMap: Record<
        string,
        "active" | "trialing" | "past_due" | "canceled" | "incomplete"
      > = {
        active: "active",
        trialing: "trialing",
        past_due: "past_due",
        canceled: "canceled",
      };
      return {
        provider: "stripe",
        externalId: obj.id,
        userId: obj.metadata?.userId,
        plan: obj.metadata?.plan,
        status:
          event.type === "customer.subscription.deleted"
            ? "canceled"
            : (statusMap[obj.status ?? ""] ?? "active"),
      };
    },
  };
}

function createMidtransProvider(): BillingProvider {
  const serverKey = env.MIDTRANS_SERVER_KEY ?? "";
  const isProd = env.MIDTRANS_IS_PRODUCTION === "true";
  const endpoint = isProd
    ? "https://app.midtrans.com/snap/v1/transactions"
    : "https://app.sandbox.midtrans.com/snap/v1/transactions";
  return {
    name: "midtrans",
    async createCheckout(input) {
      if (!serverKey) throw new Error("Midtrans is not configured (MIDTRANS_SERVER_KEY)");
      const orderId = `mejuah-${input.userId.slice(0, 8)}-${Date.now()}`;
      const auth = Buffer.from(`${serverKey}:`).toString("base64");
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transaction_details: { order_id: orderId, gross_amount: input.amountIdr ?? 149000 },
          customer_details: { email: input.email },
          callbacks: { finish: input.successUrl },
        }),
      });
      if (!res.ok) throw new Error(`Midtrans Snap error: ${res.status}`);
      const data = (await res.json()) as { redirect_url: string };
      return { provider: "midtrans", checkoutUrl: data.redirect_url, externalId: orderId };
    },
    verifyWebhook(rawBody, signature) {
      try {
        const p = JSON.parse(rawBody) as {
          order_id?: string;
          status_code?: string;
          gross_amount?: string;
          signature_key?: string;
        };
        return verifyMidtransSignature(
          p.order_id ?? "",
          p.status_code ?? "",
          p.gross_amount ?? "",
          signature ?? p.signature_key,
          serverKey,
        );
      } catch {
        return false;
      }
    },
    parseWebhook(rawBody) {
      const p = JSON.parse(rawBody) as { order_id?: string; transaction_status?: string };
      if (!p.order_id) return null;
      const status =
        p.transaction_status === "settlement" || p.transaction_status === "capture"
          ? "active"
          : p.transaction_status === "cancel" ||
              p.transaction_status === "expire" ||
              p.transaction_status === "deny"
            ? "canceled"
            : "incomplete";
      return { provider: "midtrans", externalId: p.order_id, status };
    },
  };
}

function createXenditProvider(): BillingProvider {
  const secretKey = env.XENDIT_SECRET_KEY ?? "";
  const webhookToken = env.XENDIT_WEBHOOK_TOKEN ?? "";
  return {
    name: "xendit",
    async createCheckout(input) {
      if (!secretKey) throw new Error("Xendit is not configured (XENDIT_SECRET_KEY)");
      const externalId = `mejuah-${input.userId.slice(0, 8)}-${Date.now()}`;
      const auth = Buffer.from(`${secretKey}:`).toString("base64");
      const res = await fetch("https://api.xendit.co/v2/invoices", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          external_id: externalId,
          amount: input.amountIdr ?? 149000,
          payer_email: input.email,
          description: `Mejuah ${input.plan} plan`,
          success_redirect_url: input.successUrl,
          failure_redirect_url: input.cancelUrl,
        }),
      });
      if (!res.ok) throw new Error(`Xendit invoice error: ${res.status}`);
      const data = (await res.json()) as { invoice_url: string };
      return { provider: "xendit", checkoutUrl: data.invoice_url, externalId };
    },
    verifyWebhook(_rawBody, signature) {
      return verifyXenditToken(signature, webhookToken);
    },
    parseWebhook(rawBody) {
      const p = JSON.parse(rawBody) as { external_id?: string; status?: string };
      if (!p.external_id) return null;
      const status =
        p.status === "PAID" || p.status === "SETTLED"
          ? "active"
          : p.status === "EXPIRED"
            ? "canceled"
            : "incomplete";
      return { provider: "xendit", externalId: p.external_id, status };
    },
  };
}

export function getBillingProvider(
  name: BillingProviderName | "none" = env.BILLING_PROVIDER,
): BillingProvider | null {
  if (name === "stripe") return createStripeProvider();
  if (name === "midtrans") return createMidtransProvider();
  if (name === "xendit") return createXenditProvider();
  return null;
}
