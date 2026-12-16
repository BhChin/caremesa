/*
 * Caregiver application and contact form: shapes and instant client-side validation.
 * The server validates again with zod (lib/leads/schemas.ts), which is the authority.
 */
import { DAYS, type Day } from "./request-schema";
import { TOWNS } from "./site";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOWN_SLUGS = TOWNS.map((t) => t.slug);
export const CERTS = ["CNA", "CHHA"] as const;
export type Cert = (typeof CERTS)[number];

const phoneOk = (p: string) => p.replace(/\D/g, "").length >= 10;

/* ---------- Caregiver application ---------- */

export type Application = {
  name: string;
  phone: string;
  email: string;
  towns: string[];
  days: Day[];
  hours: string;
  experience: string;
  certs: Cert[];
  message: string;
};

export type ApplicationErrors = Partial<Record<keyof Application, string>>;

export const EMPTY_APPLICATION: Application = { name: "", phone: "", email: "", towns: [], days: [], hours: "", experience: "", certs: [], message: "" };

export function validateApplication(a: Application): ApplicationErrors {
  const e: ApplicationErrors = {};
  if (a.name.trim().length < 2) e.name = "Tell us your name.";
  if (!phoneOk(a.phone)) e.phone = "Add a phone number with area code.";
  if (!EMAIL.test(a.email.trim())) e.email = "Add a valid email address.";
  if (!a.towns.length) e.towns = "Pick at least one town.";
  else if (a.towns.some((t) => !TOWN_SLUGS.includes(t))) e.towns = "Unknown town.";
  if (!a.days.length) e.days = "Pick at least one day.";
  else if (a.days.some((d) => !(DAYS as readonly string[]).includes(d))) e.days = "Unknown day.";
  if (a.hours.length > 300) e.hours = "Keep this under 300 characters.";
  if (a.experience.trim().length < 2) e.experience = "Tell us a little about your experience, even if you are new to caregiving.";
  else if (a.experience.length > 2000) e.experience = "Keep this under 2000 characters.";
  if (a.certs.some((c) => !(CERTS as readonly string[]).includes(c))) e.certs = "Unknown certification.";
  if (a.message.length > 2000) e.message = "Keep this under 2000 characters.";
  return e;
}


/* ---------- Contact ---------- */

export type ContactMessage = { name: string; phone: string; email: string; message: string };
export type ContactErrors = Partial<Record<keyof ContactMessage, string>>;
export const EMPTY_CONTACT: ContactMessage = { name: "", phone: "", email: "", message: "" };

export function validateContact(c: ContactMessage): ContactErrors {
  const e: ContactErrors = {};
  if (c.name.trim().length < 2) e.name = "Tell us your name.";
  if (!c.phone.trim() && !c.email.trim()) e.phone = "Add a phone number or an email so we can reply.";
  if (c.phone.trim() && !phoneOk(c.phone)) e.phone = "Add a phone number with area code.";
  if (c.email.trim() && !EMAIL.test(c.email.trim())) e.email = "Add a valid email address.";
  if (c.message.trim().length < 2) e.message = "Write a short message.";
  else if (c.message.length > 2000) e.message = "Keep this under 2000 characters.";
  return e;
}

