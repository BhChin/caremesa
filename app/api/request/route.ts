import { callbackLead, careRequestLead } from "@/lib/leads/format";
import { handleLead } from "@/lib/leads/handle";
import { callbackSchema, careRequestSchema } from "@/lib/leads/schemas";

/**
 * Care requests: the full /request flow, and the short "Request a call" form in the closing block
 * (`type: "callback"`, no services or schedule). Both are validated, share one rate limit, and are
 * emailed and texted to the owner.
 */
export async function POST(request: Request) {
  const body = (await request
    .clone()
    .json()
    .catch(() => null)) as { type?: unknown } | null;
  return body?.type === "callback"
    ? handleLead(request, "care-request", callbackSchema, callbackLead)
    : handleLead(request, "care-request", careRequestSchema, careRequestLead);
}
