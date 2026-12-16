/*
 * Server-side validation for every form that reaches a route handler. The client checks the same
 * rules for instant feedback (lib/request-schema.ts, lib/forms-schema.ts); this is the authority.
 */
import { z } from "zod";
import { DAYS } from "../request-schema";
import { CERTS } from "../forms-schema";
import { SERVICES, TOWNS } from "../site";

const SERVICE_IDS = SERVICES.map((s) => s.id) as [string, ...string[]];
const TOWN_SLUGS = TOWNS.map((t) => t.slug) as [string, ...string[]];

const name = z.string().trim().min(2, "Tell us your name.").max(200);
const phone = z
  .string()
  .trim()
  .max(40)
  .refine((p) => p.replace(/\D/g, "").length >= 10, "Add a phone number with area code.");
const email = z.string().trim().max(200).pipe(z.email("Add a valid email address."));
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM.");
const days = z.array(z.enum(DAYS, { error: "Unknown day." })).min(1, "Pick at least one day.").max(7);
const longText = (max: number) => z.string().max(max, `Keep this under ${max} characters.`).default("");

/**
 * Honeypot. A visually hidden "website" field people never see or fill. Bots that fill every input
 * do. Anything in it and the submission is accepted silently and dropped.
 */
export const honeypot = { website: z.string().max(500).optional() };

export const careRequestSchema = z
  .object({
    services: z.array(z.enum(SERVICE_IDS, { error: "Unknown service." })).min(1, "Pick at least one kind of help.").max(SERVICE_IDS.length),
    days,
    start: time,
    end: time,
    name,
    phone,
    email,
    patientName: longText(120),
    message: longText(2000),
    ...honeypot,
  })
  .refine((r) => r.end > r.start, { path: ["end"], message: "End time must be after the start time." });

/** "Request a call" in the closing block: the same rules, with no services or schedule. A service page names its service. */
export const callbackSchema = z.object({
  type: z.literal("callback"),
  name,
  phone,
  message: longText(2000),
  service: z.enum(SERVICE_IDS, { error: "Unknown service." }).optional(),
  ...honeypot,
});

export const applicationSchema = z.object({
  name,
  phone,
  email,
  towns: z.array(z.enum(TOWN_SLUGS, { error: "Unknown town." })).min(1, "Pick at least one town.").max(TOWN_SLUGS.length),
  days,
  hours: longText(300),
  experience: z.string().trim().min(2, "Tell us a little about your experience.").max(2000),
  certs: z.array(z.enum(CERTS, { error: "Unknown certification." })).max(CERTS.length).default([]),
  message: longText(2000),
  ...honeypot,
});

export const contactSchema = z
  .object({
    name,
    phone: z.string().trim().max(40).default(""),
    email: z.string().trim().max(200).default(""),
    message: z.string().trim().min(2, "Write a short message.").max(2000),
    ...honeypot,
  })
  .refine((c) => c.phone || c.email, { path: ["phone"], message: "Add a phone number or an email so we can reply." })
  .refine((c) => !c.phone || c.phone.replace(/\D/g, "").length >= 10, { path: ["phone"], message: "Add a phone number with area code." })
  .refine((c) => !c.email || z.email().safeParse(c.email).success, { path: ["email"], message: "Add a valid email address." });

export type CareRequestInput = z.infer<typeof careRequestSchema>;
export type CallbackInput = z.infer<typeof callbackSchema>;
export type ApplicationInput = z.infer<typeof applicationSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
