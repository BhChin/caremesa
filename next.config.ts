import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import { LEGACY_ATTACHMENT_PATHS } from "./lib/legacy-urls";
import { SERVICES, TOWNS } from "./lib/site";

/* 301s from every URL on the old WordPress site (docs/content-inventory.md) to its new home.
   Old URLs ended in a slash, so each page is listed with and without it: one hop either way. */
const MOVED: [string, string][] = [
  ["/services", "/#services"],
  ["/about-us", "/about"],
  ["/careers", "/caregivers/join"],
  ["/privacy-policy", "/privacy"],
  ["/terms-of-service", "/privacy"],
  ["/disclaimer", "/privacy"],
  ["/opt-out-preferences", "/privacy#cookies"],
  ["/page-sitemap.xml", "/sitemap.xml"],
  ["/attachment-sitemap.xml", "/sitemap.xml"],
  ["/sitemap.rss", "/sitemap.xml"],
  ...LEGACY_ATTACHMENT_PATHS.map((p): [string, string] => [p, "/"]),
];

/** Matches any single segment that is not one of `slugs`. */
const notOneOf = (slugs: string[]) => `((?!(?:${slugs.join("|")})$)[^/]+)`;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Old URLs end in a slash. Without this, Next first 308s "/about-us/" to "/about-us" and only
  // then applies the 301 below. The last redirect rule restores slash removal for everything else.
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      ...MOVED.flatMap(([from, to]) => [
        { source: from, destination: to, statusCode: 301 as const },
        ...(from.endsWith(".xml") || from.endsWith(".rss") ? [] : [{ source: `${from}/`, destination: to, statusCode: 301 as const }]),
      ]),
      // Pages that keep their path lost only the trailing slash.
      { source: "/contact/", destination: "/contact", statusCode: 301 as const },
      { source: "/:path+/", destination: "/:path+", permanent: true },
    ];
  },
  // With Cache Components a param outside generateStaticParams renders at request time and
  // notFound() then streams with a 200. Send unknown slugs to an unmatched path: a real 404.
  async rewrites() {
    return {
      beforeFiles: [
        // Browsers ask for /favicon.ico by default; serve the generated app/icon.tsx there.
        { source: "/favicon.ico", destination: "/icon" },
        { source: `/services/:slug${notOneOf(SERVICES.map((s) => s.slug))}`, destination: "/404" },
        { source: `/areas/:town${notOneOf(TOWNS.map((t) => t.slug))}`, destination: "/404" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

// Makes Cloudflare bindings available to `next dev`.
initOpenNextCloudflareForDev();
