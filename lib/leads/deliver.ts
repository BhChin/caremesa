/*
 * Speed to lead: every accepted form goes to the owner by email (Resend) and, for care requests
 * and applications, by SMS (Twilio). Both are configured only through environment variables
 * (see .env.example and the README).
 *
 * Dry run (nothing is sent, the message is logged instead) whenever:
 *   - not a production build (`next dev`), or
 *   - LEADS_DRY_RUN=1 (set in .dev.vars, so the local `npm run preview` never sends either).
 * So development can never reach a real recipient. In a production deploy, missing variables are
 * a hard error: the request fails with 503 and the error is logged, rather than leads silently
 * disappearing.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";

const VARS = ["RESEND_API_KEY", "LEADS_EMAIL", "LEADS_EMAIL_FROM", "TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_FROM", "LEADS_SMS_TO"] as const;
const SMS_VARS: readonly string[] = ["TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_FROM", "LEADS_SMS_TO"];
type Var = (typeof VARS)[number] | "LEADS_DRY_RUN";

/** Reads a variable from the Worker's env (secrets) or process.env (next dev, .env files). */
export function env(name: Var): string | undefined {
  try {
    const value = (getCloudflareContext().env as unknown as Record<string, unknown>)[name];
    if (typeof value === "string" && value) return value;
  } catch {
    /* no Cloudflare context, e.g. during next build */
  }
  return process.env[name] || undefined;
}

export const isDryRun = () => process.env.NODE_ENV !== "production" || env("LEADS_DRY_RUN") === "1";

export type Lead = {
  /** For logs and the email subject. */
  kind: "care-request" | "caregiver-application" | "contact";
  subject: string;
  /** Full plain-text email body. */
  text: string;
  /** Short SMS, or null for no SMS. Kept free of health details. */
  sms: string | null;
  replyTo?: string;
};

export class DeliveryError extends Error {}

export async function deliver(lead: Lead): Promise<void> {
  if (isDryRun()) {
    console.log(`[leads:dry-run] ${lead.kind} would be sent.\n--- email: ${lead.subject}\n${lead.text}\n--- sms: ${lead.sms ?? "(none)"}`);
    return;
  }

  const needed = lead.sms ? VARS : VARS.filter((v) => !SMS_VARS.includes(v));
  const missing = needed.filter((v) => !env(v));
  if (missing.length) {
    console.error(`[leads] ${lead.kind} NOT delivered: missing ${missing.join(", ")}. Set them with \`wrangler secret put\`.`);
    throw new DeliveryError("Lead delivery is not configured.");
  }

  const jobs: Promise<void>[] = [sendEmail(lead)];
  if (lead.sms) jobs.push(sendSms(lead.sms));
  const results = await Promise.allSettled(jobs);
  const failed = results.filter((r): r is PromiseRejectedResult => r.status === "rejected");
  failed.forEach((f) => console.error(`[leads] ${lead.kind} channel failed:`, f.reason));
  // One channel reaching the owner is enough; both failing is an error the visitor must see.
  if (failed.length === results.length) throw new DeliveryError("Could not deliver the lead.");
}

async function sendEmail(lead: Lead) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env("LEADS_EMAIL_FROM"),
      to: env("LEADS_EMAIL")!.split(",").map((s) => s.trim()),
      subject: lead.subject,
      text: lead.text,
      ...(lead.replyTo ? { reply_to: lead.replyTo } : {}),
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

async function sendSms(body: string) {
  const sid = env("TWILIO_ACCOUNT_SID")!;
  const from = env("TWILIO_FROM")!;
  const params = new URLSearchParams({ To: env("LEADS_SMS_TO")!, Body: body });
  // A Messaging Service SID (MG...) or a sending number.
  params.set(from.startsWith("MG") ? "MessagingServiceSid" : "From", from);
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${sid}:${env("TWILIO_AUTH_TOKEN")}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });
  if (!res.ok) throw new Error(`Twilio ${res.status}: ${(await res.text()).slice(0, 300)}`);
}
