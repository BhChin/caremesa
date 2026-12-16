import { SERVICES, TOWNS } from "../lib/site";

/** Every page route on the site. A new page must be added here so the axe tests cover it. */
export const ROUTES = [
  "/",
  ...SERVICES.map((s) => `/services/${s.slug}`),
  "/request",
  "/request/thanks",
  "/cost",
  "/caregivers",
  "/faq",
  "/caregivers/join",
  "/about",
  "/contact",
  "/areas",
  "/accessibility",
  "/privacy",
  ...TOWNS.map((t) => `/areas/${t.slug}`),
  "/this-page-does-not-exist",
];
