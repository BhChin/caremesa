import { expect, test } from "@playwright/test";
import { LEGACY_ATTACHMENT_PATHS } from "../lib/legacy-urls";

/*
 * Every URL of the old WordPress site (docs/content-inventory.md and its sitemaps) must answer
 * with one 301 straight to its new home: no chains, no 308 first.
 */
const PAGES: [string, string][] = [
  ["/services/", "/#services"],
  ["/about-us/", "/about"],
  ["/contact/", "/contact"],
  ["/careers/", "/caregivers/join"],
  ["/privacy-policy/", "/privacy"],
  ["/terms-of-service/", "/privacy"],
  ["/disclaimer/", "/privacy"],
  ["/opt-out-preferences/", "/privacy#cookies"],
];
const WITHOUT_SLASH = PAGES.filter(([from]) => from !== "/contact/").map(([from, to]): [string, string] => [from.slice(0, -1), to]);
const SITEMAPS: [string, string][] = [
  ["/page-sitemap.xml", "/sitemap.xml"],
  ["/attachment-sitemap.xml", "/sitemap.xml"],
  ["/sitemap.rss", "/sitemap.xml"],
];
const ATTACHMENTS = LEGACY_ATTACHMENT_PATHS.flatMap((p): [string, string][] => [
  [`${p}/`, "/"],
  [p, "/"],
]);

const ALL = [...PAGES, ...WITHOUT_SLASH, ...SITEMAPS, ...ATTACHMENTS];

test(`all ${ALL.length} old URLs redirect once with a 301`, async ({ request, baseURL }, info) => {
  test.skip(info.project.name !== "desktop", "server behavior, one project is enough");
  const wrong: string[] = [];
  for (const [from, to] of ALL) {
    const res = await request.get(from, { maxRedirects: 0 });
    const location = res.headers()["location"] ?? "";
    const target = location.replace(baseURL!, "");
    if (res.status() !== 301 || target !== to) wrong.push(`${from}: ${res.status()} -> ${location || "(none)"} (want 301 -> ${to})`);
  }
  expect(wrong, wrong.join("\n")).toEqual([]);

  // And each destination exists.
  for (const to of new Set(ALL.map(([, t]) => t.split("#")[0] || "/"))) {
    expect((await request.get(to)).status(), to).toBe(200);
  }
});

test("other trailing slashes are dropped, and unknown pages are a real 404", async ({ request }, info) => {
  test.skip(info.project.name !== "desktop", "server behavior");
  const slash = await request.get("/about/", { maxRedirects: 0 });
  expect(slash.status()).toBe(308);
  expect(slash.headers()["location"]).toMatch(/\/about$/);
  for (const path of ["/services/not-a-service", "/areas/atlantis", "/nothing-here"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});
