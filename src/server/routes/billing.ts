import { zValidator } from "@hono/zod-validator";
import { and, desc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { getBillingProvider } from "../billing";
import type { BillingProviderName } from "../billing/types";
import { env } from "../core/env";
import { logger } from "../core/logger";
import { subscriptions } from "../core/schema";
import { getUser, requireAuth } from "../middleware/auth";
import { jsonError } from "../middleware/error";
import { validationHook } from "../middleware/validation";
import { db } from "../platform/db";

const checkoutSchema = z.object({
  plan: z.string().trim().min(1).max(64).default("pro"),
  provider: z.enum(["stripe", "midtrans", "xendit"]).optional(),
  amountIdr: z.coerce.number().int().positive().optional(),
});

const webhookParamSchema = z.object({
  provider: z.enum(["stripe", "midtrans", "xendit"]),
});

export const billingRoutes = new Hono()
  .get("/subscription", requireAuth, async (c) => {
    const user = getUser(c);
    const [sub] = await db()
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id))
      .orderBy(desc(subscriptions.updatedAt))
      .limit(1);
    return c.json({
      provider: env.BILLING_PROVIDER,
      subscription: sub ?? null,
    });
  })
  .post("/checkout", requireAuth, zValidator("json", checkoutSchema, validationHook), async (c) => {
    const user = getUser(c);
    const input = c.req.valid("json");
    const targetName: BillingProviderName | "none" = input.provider ?? env.BILLING_PROVIDER;
    const provider = getBillingProvider(targetName);
    if (!provider) {
      return jsonError(
        c,
        "VALIDATION_ERROR",
        "Billing is disabled. Set BILLING_PROVIDER to stripe, midtrans, or xendit.",
        400,
      );
    }
    const base = env.APP_URL.replace(/\/+$/, "");
    try {
      const result = await provider.createCheckout({
        userId: user.id,
        email: user.email,
        plan: input.plan,
        successUrl: `${base}/dashboard?billing=success`,
        cancelUrl: `${base}/dashboard?billing=canceled`,
        amountIdr: input.amountIdr,
      });
      await db()
        .insert(subscriptions)
        .values({
          userId: user.id,
          provider: result.provider,
          externalId: result.externalId,
          plan: input.plan,
          status: "incomplete",
        })
        .onConflictDoNothing();
      return c.json(result, 201);
    } catch (error) {
      logger.error(
        { err: error, provider: targetName },
        "Billing checkout provider request failed",
      );
      return jsonError(c, "INTERNAL", "Payment provider request failed", 502);
    }
  })
  .post(
    "/webhook/:provider",
    zValidator("param", webhookParamSchema, validationHook),
    async (c) => {
      const { provider: providerName } = c.req.valid("param");
      const provider = getBillingProvider(providerName);
      if (!provider) {
        return jsonError(c, "NOT_FOUND", "Billing provider unavailable", 404);
      }
      const rawBody = await c.req.text();
      const signature =
        providerName === "stripe"
          ? c.req.header("stripe-signature")
          : providerName === "xendit"
            ? c.req.header("x-callback-token")
            : c.req.header("x-midtrans-signature");
      if (!provider.verifyWebhook(rawBody, signature)) {
        return jsonError(c, "FORBIDDEN", "Invalid webhook signature", 403);
      }
      const event = provider.parseWebhook(rawBody);
      if (!event) {
        return jsonError(c, "VALIDATION_ERROR", "Unrecognized webhook payload", 400);
      }
      await db()
        .update(subscriptions)
        .set({
          status: event.status,
          ...(event.plan ? { plan: event.plan } : {}),
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(subscriptions.provider, event.provider),
            eq(subscriptions.externalId, event.externalId),
          ),
        );
      return c.json({ received: true });
    },
  );
