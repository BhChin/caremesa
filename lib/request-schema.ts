import { SERVICES, type ServiceId } from "./site";

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export type Day = (typeof DAYS)[number];

export type CareRequest = {
  services: ServiceId[];
  days: Day[];
  start: string; // "HH:MM"
  end: string;
  name: string;
  phone: string;
  email: string;
  patientName: string;
  message: string;
};

export type Errors = Partial<Record<keyof CareRequest, string>>;

const SERVICE_IDS = SERVICES.map((s) => s.id) as string[];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateStep(step: 0 | 1 | 2, r: CareRequest): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (!r.services.length) e.services = "Pick at least one kind of help.";
    else if (r.services.some((s) => !SERVICE_IDS.includes(s))) e.services = "Unknown service.";
  }
  if (step === 1) {
    if (!r.days.length) e.days = "Pick at least one day.";
    else if (r.days.some((d) => !(DAYS as readonly string[]).includes(d))) e.days = "Unknown day.";
    if (!TIME.test(r.start)) e.start = "Add a start time.";
    if (!TIME.test(r.end)) e.end = "Add an end time.";
    else if (TIME.test(r.start) && r.end <= r.start) e.end = "End time must be after the start time.";
  }
  if (step === 2) {
    Object.assign(e, validateCallback(r));
    if (!EMAIL.test(r.email.trim())) e.email = "Add a valid email address.";
    if (r.patientName.length > 120) e.patientName = "Keep this under 120 characters.";
  }
  return e;
}

/** "Request a call" in the closing block. The same rules as the last step of the full request. */
export type Callback = Pick<CareRequest, "name" | "phone" | "message">;

export function validateCallback(r: Callback): Partial<Record<keyof Callback, string>> {
  const e: Partial<Record<keyof Callback, string>> = {};
  if (r.name.trim().length < 2) e.name = "Tell us your name.";
  if (r.phone.replace(/\D/g, "").length < 10) e.phone = "Add a phone number with area code.";
  if (r.message.length > 2000) e.message = "Keep this under 2000 characters.";
  return e;
}
