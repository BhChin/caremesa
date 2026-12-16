/*
 * Site facts. Every value here comes from the client's current site (docs/content-inventory.md).
 * A value of `null` is a fact we do not have yet: it is a TODO(client), listed in
 * docs/client-questions.md, and whatever shows it renders nothing in production.
 */

export const SITE_URL = "https://caremesa.com";
export const BRAND = "CareMesa";
export const LEGAL_NAME = "Care Mesa, Inc.";

/** Where the home hero's video and poster files live (a Cloudflare R2 bucket). Swap for a custom domain here only. */
export const HERO_MEDIA_BASE = "https://pub-4fb99f8a6ac448d893dd9407d9591931.r2.dev";

export const IS_PROD = process.env.NODE_ENV === "production";

export const PHONE = {
  display: "858-888-9632",
  href: "tel:+18588889632",
  e164: "+18588889632",
} as const;

export const EMAIL = "office@caremesa.com";

export const ADDRESS = {
  street: "330 Rancheros Drive, Ste 208",
  city: "San Marcos",
  region: "CA",
  zip: "92069",
  country: "US",
} as const;

export const ADDRESS_LINE = `${ADDRESS.street}, ${ADDRESS.city}, ${ADDRESS.region} ${ADDRESS.zip}`;

/** The business's Google Maps place, as linked from the old site's footer. */
export const MAP_URL =
  "https://www.google.com/maps/place/CareMesa/@33.1391668,-117.1591563,17z/data=!3m1!4b1!4m6!3m5!1s0x80db8bca9d69598f:0x9d2c8630428275c6!8m2!3d33.1391623!4d-117.156576!16s%2Fg%2F11l6vn4yt1";
export const GEO = { lat: 33.1391623, lng: -117.156576 } as const;

/** Office hours from the old contact page. Whether phones are answered 24/7 is open (Q3). */
export const HOURS = [
  { days: "Monday to Friday", time: "9 am to 5 pm" },
  { days: "Saturday and Sunday", time: "Closed" },
] as const;

export const LICENSE = { label: "HCO", number: "374700246" } as const;

export const SOCIAL = [
  { label: "Facebook", href: "https://www.facebook.com/caremesa/" },
  { label: "Instagram", href: "https://www.instagram.com/caremesa/" },
] as const;

export const SERVICE_AREA = "San Diego County";

/** TODO(client) Q11: the year CareMesa started serving clients. */
export const YEAR_STARTED: number | null = null;
/** TODO(client) Q12: Google rating, only with a real count behind it. */
export const REVIEW_RATING: { value: number; count: number; source: string } | null = null;
/** TODO(client) Q13: what we promise after a request, for example "We call back within 2 business hours." */
export const RESPONSE_PROMISE: string | null = null;

export type Review = { quote: string; name: string; town: string };
/** TODO(client) Q12: real reviews, with permission. Empty renders nothing in production. */
export const REVIEWS: Review[] = [];

/* ---------- Towns ---------- */

const TOWN_NAMES = [
  "Carlsbad",
  "Chula Vista",
  "Coronado",
  "Del Mar",
  "El Cajon",
  "Encinitas",
  "Escondido",
  "Imperial Beach",
  "La Mesa",
  "Lemon Grove",
  "National City",
  "Oceanside",
  "Poway",
  "San Diego",
  "San Marcos",
  "Santee",
  "Solana Beach",
  "Vista",
] as const;

export type Town = { name: string; slug: string };

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** The 18 towns listed on the old site's "Serving San Diego County" band. Which to keep: Q5. */
export const TOWNS: Town[] = TOWN_NAMES.map((name) => ({ name, slug: slugify(name) }));

export const townBySlug = (slug: string) => TOWNS.find((t) => t.slug === slug);

/** The footer's short list: the largest towns nearest the San Marcos office. Which five: Q5. */
const FOOTER_TOWN_NAMES = ["San Diego", "San Marcos", "Escondido", "Carlsbad", "Oceanside"] as const;
export const FOOTER_TOWNS: Town[] = FOOTER_TOWN_NAMES.map((n) => townBySlug(slugify(n))!);

/* ---------- Services ---------- */

/** Order matches the old site's request form. */
export const SERVICES = [
  { id: "companionship", slug: "companionship", name: "Companionship", blurb: "Conversation, hobbies and a friendly face, so the days feel less alone." },
  { id: "daily-living", slug: "daily-living-support", name: "Daily living support", blurb: "Help with meals, bathing and the everyday, at home." },
  { id: "dementia", slug: "dementia-care", name: "Dementia care", blurb: "Patient help with personal care, and support for the family too." },
  { id: "recovery", slug: "recovery-care", name: "Recovery care", blurb: "Help moving, bathing and eating while you recover from illness or injury." },
  { id: "live-in", slug: "live-in-care", name: "Live-in care", blurb: "A caregiver in the home full time, for a short stay or longer." },
  { id: "transportation", slug: "transportation", name: "Transportation", blurb: "Rides to appointments, errands and social events." },
] as const;

export type Service = (typeof SERVICES)[number];
export type ServiceId = Service["id"];
export type ServiceSlug = Service["slug"];

export const serviceBySlug = (slug: string) => SERVICES.find((s) => s.slug === slug);
export const serviceById = (id: string) => SERVICES.find((s) => s.id === id);
export const serviceHref = (s: Service) => `/services/${s.slug}`;

/* ---------- Navigation ---------- */

/** The header, after the Services menu. Contact is in the footer and the closing block. */
export const NAV = [
  { href: "/caregivers", label: "Caregivers" },
  { href: "/cost", label: "Cost" },
  { href: "/about", label: "About" },
] as const;

export const FOOTER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/request", label: "Request care" },
  { href: "/cost", label: "Cost and ways to pay" },
  { href: "/caregivers", label: "How we choose caregivers" },
  { href: "/faq", label: "Questions" },
  { href: "/caregivers/join", label: "Work with us" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/areas", label: "Areas we serve" },
  { href: "/accessibility", label: "Accessibility" },
  { href: "/privacy", label: "Privacy" },
] as const;
