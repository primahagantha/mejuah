import { render } from "@react-email/components";
import { Resend } from "resend";
import { env } from "../core/env";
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
  return {
    async send(message) {
      if (options.transport) return options.transport(message);
      if (!options.apiKey) {
        (options.sink ?? console.log)(message);
        return;
      }
      await new Resend(options.apiKey).emails.send({
        from: options.from,
        to: message.to,
        subject: message.subject,
        html: message.html,
      });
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
