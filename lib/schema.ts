/* schema.org data built only from lib/site.ts facts. */
import { ADDRESS, BRAND, EMAIL, GEO, LEGAL_NAME, LICENSE, MAP_URL, PHONE, SERVICES, SERVICE_AREA, SITE_URL, SOCIAL, TOWNS, serviceHref } from "./site";
import type { Faq } from "./services";

export const BUSINESS_ID = `${SITE_URL}/#business`;

export function localBusiness() {
  return {
    "@context": "https://schema.org",
    "@type": "HomeHealthCareService",
    "@id": BUSINESS_ID,
    name: BRAND,
    legalName: LEGAL_NAME,
    url: SITE_URL,
    telephone: PHONE.e164,
    email: EMAIL,
    address: {
      "@type": "PostalAddress",
      streetAddress: ADDRESS.street,
      addressLocality: ADDRESS.city,
      addressRegion: ADDRESS.region,
      postalCode: ADDRESS.zip,
      addressCountry: ADDRESS.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: GEO.lat, longitude: GEO.lng },
    hasMap: MAP_URL,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "17:00",
      },
    ],
    areaServed: [{ "@type": "AdministrativeArea", name: `${SERVICE_AREA}, CA` }, ...TOWNS.map((t) => ({ "@type": "City", name: `${t.name}, CA` }))],
    identifier: { "@type": "PropertyValue", propertyID: LICENSE.label, value: LICENSE.number },
    sameAs: SOCIAL.map((s) => s.href),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "In-home care services",
      itemListElement: SERVICES.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.name, url: `${SITE_URL}${serviceHref(s)}` },
      })),
    },
  };
}

export function faqPage(faq: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function serviceSchema(name: string, description: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: `${SITE_URL}${path}`,
    provider: { "@id": BUSINESS_ID },
    areaServed: { "@type": "AdministrativeArea", name: `${SERVICE_AREA}, CA` },
  };
}
