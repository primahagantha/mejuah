import { render } from "@react-email/components";
import { Resend } from "resend";
import { env } from "../core/env";
import { logger } from "../core/logger";
import { ResetPasswordEmail } from "./templates/reset-password";
import { TwoFactorEnabledEmail } from "./templates/two-factor-enabled";
import { VerifyEmailEmail } from "./templates/verify-email";
import { WelcomeEmail } from "./templates/welcome";

export interface MailMessage {
  to: string;
  subject: string;
  html: string;
}

export interface Mailer {
  send(message: MailMessage): Promise<void>;
}

export function createMailer(options: {
  apiKey?: string;
  from: string;
  transport?: (message: MailMessage) => Promise<void>;
  sink?: (message: MailMessage) => void;
}): Mailer {
  const client = options.apiKey ? new Resend(options.apiKey) : null;
  return {
    async send(message) {
      if (options.transport) return options.transport(message);
      if (!client) {
        if (options.sink) {
          options.sink(message);
          return;
        }
        if (process.env.NODE_ENV === "production") {
          logger.warn(
            { to: message.to, subject: message.subject },
            "Resend API key missing; email dropped in production",
          );
          return;
        }
        logger.info(
          { to: message.to, subject: message.subject },
          "Dev email skipped (RESEND_API_KEY not set)",
        );
        return;
      }
      const { error } = await client.emails.send({
        from: options.from,
        to: message.to,
        subject: message.subject,
        html: message.html,
      });
      if (error) {
        logger.error(
          { err: error, to: message.to, subject: message.subject },
          "Failed to send email via Resend",
        );
        throw new Error(`Resend error: ${error.message}`);
      }
    },
  };
}

export const mailer = createMailer({
  apiKey: env.RESEND_API_KEY,
  from: env.EMAIL_FROM,
});

export async function sendVerifyEmail(to: string, url: string): Promise<void> {
  await mailer.send({
    to,
    subject: "Verify your email",
    html: await render(VerifyEmailEmail({ url })),
  });
}

export async function sendResetPasswordEmail(to: string, url: string): Promise<void> {
  await mailer.send({
    to,
    subject: "Reset your password",
    html: await render(ResetPasswordEmail({ url })),
  });
}

export async function sendTwoFactorEnabledEmail(to: string): Promise<void> {
  await mailer.send({
    to,
    subject: "Two-factor enabled",
    html: await render(TwoFactorEnabledEmail()),
  });
}

export async function sendWelcomeEmail(to: string, name: string): Promise<void> {
  await mailer.send({ to, subject: "Welcome", html: await render(WelcomeEmail({ name })) });
}
