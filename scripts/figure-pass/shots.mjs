/*
 * Figure pass: full-page and per-section screenshots of home, for "nothing else changed" comparisons.
 *
 *   node scripts/figure-pass/shots.mjs <out folder>     (BASE defaults to http://localhost:3001)
 *
 * Two modes per size:
 *  - still: reduced motion, so the page is the plain stack and every frame is the same (the reference
 *    for pixel comparisons). Videos are paused at their first frame.
 *  - motion: motion on, scrolled through to the end and back so every scroll reveal has run, then a
 *    full-page screenshot (a visual reference only: pins and the figure depend on scroll).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3001";
const OUT = process.argv[2] ?? "docs/screenshots/figure/start";
mkdirSync(OUT, { recursive: true });
const SIZES = [
  { name: "1440", viewport: { width: 1440, height: 900 } },
  { name: "390", viewport: { width: 390, height: 844 } },
];
const SECTIONS = ["hero", "how-caremesa-works", "services", "call-us", "how-it-works", "cost", "questions", "start", "contact"];

const browser = await chromium.launch({ channel: "chrome" });
const heights = {};
for (const s of SIZES) {
  for (const mode of ["still", "motion"]) {
    const ctx = await browser.newContext({ viewport: s.viewport, deviceScaleFactor: 1, reducedMotion: mode === "still" ? "reduce" : "no-preference" });
    await ctx.addInitScript(() => {
      sessionStorage.setItem("caremesa_loaded", "1");
      localStorage.setItem("cm_consent", "essential");
    });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/`, { waitUntil: "load" });
    await page.waitForTimeout(2000);
    await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
    await page.evaluate(() => document.querySelectorAll("video").forEach((v) => { v.pause(); v.currentTime = 0; }));
    if (mode === "motion") {
      const H = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < H; y += 300) {
        await page.mouse.wheel(0, 300);
        await page.waitForTimeout(60);
      }
      await page.waitForTimeout(1500);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(1500);
    }
    await page.screenshot({ path: join(OUT, `home-${s.name}-${mode}.png`), fullPage: true });
    const h = await page.evaluate((ids) => Object.fromEntries(ids.map((id) => [id, document.getElementById(id)?.offsetHeight ?? null])), SECTIONS);
    heights[`${s.name}-${mode}`] = h;
    if (mode === "still") {
      for (const id of SECTIONS) {
        const el = page.locator(`#${id}`);
        if (await el.count()) await el.screenshot({ path: join(OUT, `sec-${s.name}-${id}.png`) });
      }
    }
    await ctx.close();
  }
}
writeFileSync(join(OUT, "heights.json"), JSON.stringify(heights, null, 2));
console.log(JSON.stringify(heights, null, 2));
await browser.close();
