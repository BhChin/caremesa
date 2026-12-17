/*
 * Handmade pass, change 5: every visible text size on every page, at 1440 x 900 and 390 x 844.
 * Lists each font size under 18px with where it is used, and the line-height of body paragraphs.
 *
 *   node scripts/handmade-text.mjs [out.json]      (BASE=http://localhost:3001 by default)
 */
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3001";
const OUT = process.argv[2];
const SIZES = [
  { name: "1440x900", width: 1440, height: 900 },
  { name: "390x844", width: 390, height: 844 },
];
const sitemap = await (await fetch(BASE + "/sitemap.xml")).text();
const ROUTES = [...new Set([...sitemap.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/"))].concat("/request/thanks", "/this-page-does-not-exist");

function collect() {
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    const el = t.parentElement;
    if (!el || seen.has(el) || !t.textContent?.trim()) continue;
    seen.add(el);
    if (el.closest("script,style,noscript,svg,.sr-only,.skip-link,nextjs-portal,[data-dev-only]")) continue;
    if (!el.checkVisibility({ visibilityProperty: true })) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize);
    const lh = cs.lineHeight === "normal" ? null : parseFloat(cs.lineHeight) / size;
    const cls = typeof el.className === "string" ? el.className.split(/\s+/).filter(Boolean).slice(0, 3).join(".") : "";
    const where = el.closest("header") ? "header" : el.closest("footer") ? "footer" : el.closest("form") ? "form" : "main";
    out.push({ size, lh: lh && Math.round(lh * 100) / 100, tag: el.tagName.toLowerCase(), cls, where, text: t.textContent.trim().slice(0, 36), family: cs.fontFamily.split(",")[0].replace(/"/g, "").slice(0, 24) });
  }
  return out;
}

const browser = await chromium.launch({ channel: "chrome" });
const report = {};
for (const vp of SIZES) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  await context.addInitScript(() => {
    sessionStorage.setItem("caremesa_loaded", "1");
    localStorage.setItem("cm_consent", "essential");
  });
  const page = await context.newPage();
  const small = new Map();
  const para = new Map();
  for (const route of ROUTES) {
    await page.goto(BASE + route, { waitUntil: "load" });
    await page.waitForTimeout(500);
    for (const s of await page.evaluate(collect)) {
      if (s.size < 18) {
        const key = `${s.size}px ${s.where} ${s.tag}${s.cls ? "." + s.cls : ""}`;
        const e = small.get(key) ?? { size: s.size, count: 0, routes: new Set(), sample: s.text };
        e.count++;
        e.routes.add(route);
        small.set(key, e);
      }
      if ((s.tag === "p" || s.tag === "li" || s.tag === "dd") && s.where === "main") {
        const key = `${s.size}px / ${s.lh}`;
        para.set(key, (para.get(key) ?? 0) + 1);
      }
    }
  }
  report[vp.name] = {
    under18: [...small.entries()].sort((a, b) => a[1].size - b[1].size).map(([k, v]) => ({ what: k, count: v.count, pages: v.routes.size, sample: v.sample })),
    paragraphs: Object.fromEntries([...para.entries()].sort((a, b) => b[1] - a[1])),
  };
  await context.close();
}
await browser.close();
if (OUT) writeFileSync(OUT, JSON.stringify(report, null, 2));
for (const [vp, r] of Object.entries(report)) {
  console.log(`\n== ${vp}: text under 18px`);
  for (const s of r.under18) console.log(`${s.what}  x${s.count} on ${s.pages} page(s)  "${s.sample}"`);
  console.log(`-- paragraph size / line-height:`, JSON.stringify(r.paragraphs));
}
