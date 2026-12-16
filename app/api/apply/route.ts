import { applicationLead } from "@/lib/leads/format";
import { handleLead } from "@/lib/leads/handle";
import { applicationSchema } from "@/lib/leads/schemas";

/** Caregiver application (/caregivers/join): validated, rate limited, emailed and texted to the owner. */
export function POST(request: Request) {
  return handleLead(request, "caregiver-application", applicationSchema, applicationLead);
}
