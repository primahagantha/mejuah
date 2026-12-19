export type BillingProviderName = "stripe" | "midtrans" | "xendit";

export interface CheckoutInput {
  userId: string;
  email: string;
  plan: string;
  successUrl: string;
  cancelUrl: string;
  amountIdr?: number;
}

export interface CheckoutResult {
  provider: BillingProviderName;
  checkoutUrl: string;
  externalId: string;
}

export interface WebhookEvent {
  provider: BillingProviderName;
  externalId: string;
  userId?: string;
  status: "active" | "trialing" | "past_due" | "canceled" | "incomplete";
  plan?: string;
}

export interface BillingProvider {
  readonly name: BillingProviderName;
  createCheckout(input: CheckoutInput): Promise<CheckoutResult>;
  createPortalUrl?(customerId: string, returnUrl: string): Promise<string>;
  verifyWebhook(rawBody: string, signature: string | undefined): boolean;
  parseWebhook(rawBody: string): WebhookEvent | null;
}
