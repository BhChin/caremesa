/* What the owner receives. Email: everything. SMS: enough to call back, no health details. */
import { SERVICES, TOWNS } from "../site";
import type { Lead } from "./deliver";
import type { ApplicationInput, CallbackInput, CareRequestInput, ContactInput } from "./schemas";

const serviceNames = (ids: string[]) => ids.map((id) => SERVICES.find((s) => s.id === id)?.name ?? id).join(", ");
const townNames = (slugs: string[]) => slugs.map((s) => TOWNS.find((t) => t.slug === s)?.name ?? s).join(", ");
const lines = (rows: [string, string | undefined][]) =>
  rows
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");

export function careRequestLead(r: CareRequestInput): Lead {
  return {
    kind: "care-request",
    subject: `New care request: ${r.name} (${serviceNames(r.services)})`,
    replyTo: r.email,
    text: lines([
      ["Name", r.name],
      ["Phone", r.phone],
      ["Email", r.email],
      ["Care is for", r.patientName || "the person writing"],
      ["Services", serviceNames(r.services)],
      ["Days", r.days.join(", ")],
      ["Hours", `${r.start} to ${r.end}`],
      ["Message", r.message],
    ]),
    sms: `CareMesa: new care request from ${r.name}, ${r.phone}. ${serviceNames(r.services)}. Details in your email.`,
  };
}

export function callbackLead(r: CallbackInput): Lead {
  const service = r.service ? serviceNames([r.service]) : "";
  return {
    kind: "care-request",
    subject: `Please call back: ${r.name}${service ? ` (${service})` : ""}`,
    text: lines([
      ["Request", "A phone call, from the short form on the website"],
      ["Name", r.name],
      ["Phone", r.phone],
      ["Services", service || "Not specified"],
      ["Message", r.message],
    ]),
    sms: `CareMesa: please call ${r.name}, ${r.phone}.${service ? ` ${service}.` : ""} Details in your email.`,
  };
}

export function applicationLead(a: ApplicationInput): Lead {
  return {
    kind: "caregiver-application",
    subject: `New caregiver application: ${a.name}`,
    replyTo: a.email,
    text: lines([
      ["Name", a.name],
      ["Phone", a.phone],
      ["Email", a.email],
      ["Towns", townNames(a.towns)],
      ["Days", a.days.join(", ")],
      ["Hours", a.hours],
      ["Certifications", a.certs.join(", ")],
      ["Experience", a.experience],
      ["Message", a.message],
    ]),
    sms: `CareMesa: new caregiver application from ${a.name}, ${a.phone}. Details in your email.`,
  };
}

export function contactLead(c: ContactInput): Lead {
  return {
    kind: "contact",
    subject: `Website message from ${c.name}`,
    replyTo: c.email || undefined,
    text: lines([
      ["Name", c.name],
      ["Phone", c.phone],
      ["Email", c.email],
      ["Message", c.message],
    ]),
    sms: null,
  };
}
