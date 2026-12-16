import { contactLead } from "@/lib/leads/format";
import { handleLead } from "@/lib/leads/handle";
import { contactSchema } from "@/lib/leads/schemas";

/** Contact form (/contact): validated, rate limited, emailed to the owner (no SMS). */
export function POST(request: Request) {
  return handleLead(request, "contact", contactSchema, contactLead);
}
