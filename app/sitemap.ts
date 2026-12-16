import type { MetadataRoute } from "next";
import { SERVICES, SITE_URL, TOWNS, serviceHref } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${SITE_URL}${path}`;
  return [
    { url: url("/"), changeFrequency: "monthly", priority: 1 },
    ...SERVICES.map((s) => ({ url: url(serviceHref(s)), changeFrequency: "monthly" as const, priority: 0.9 })),
    { url: url("/request"), changeFrequency: "yearly", priority: 0.8 },
    { url: url("/cost"), changeFrequency: "monthly", priority: 0.8 },
    { url: url("/caregivers"), changeFrequency: "monthly", priority: 0.7 },
    { url: url("/faq"), changeFrequency: "monthly", priority: 0.7 },
    { url: url("/caregivers/join"), changeFrequency: "monthly", priority: 0.7 },
    { url: url("/about"), changeFrequency: "yearly", priority: 0.6 },
    { url: url("/contact"), changeFrequency: "yearly", priority: 0.6 },
    { url: url("/areas"), changeFrequency: "yearly", priority: 0.5 },
    ...TOWNS.map((t) => ({ url: url(`/areas/${t.slug}`), changeFrequency: "yearly" as const, priority: 0.5 })),
    { url: url("/accessibility"), changeFrequency: "yearly", priority: 0.3 },
    { url: url("/privacy"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
