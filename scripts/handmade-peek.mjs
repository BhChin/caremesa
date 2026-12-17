/*
 * One-off looks at a page while working: a screen at each given scroll position or element.
 *   node scripts/handmade-peek.mjs <out-dir> <width>x<height> [--still] [--path=/about] <target>...
 * A target is a scroll position in px, "#id" (that element's top at the top of the screen), or
 * "#id+200" / "#id-100" (offset from there). BASE defaults to the dev server on 3001.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3001";
const [out, size, ...rest] = process.argv.slice(2);
const still = rest.includes("--still");
const path = rest.find((a) => a.startsWith("--path="))?.slice(7) ?? "/";
const targets = rest.filter((a) => !a.startsWith("--"));
const [width, height] = size.split("x").map(Number);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: width < 600, hasTouch: width < 600, reducedMotion: still ? "reduce" : "no-preference" });
await ctx.addInitScript(() => {
  sessionStorage.setItem("caremesa_loaded", "1");
  localStorage.setItem("cm_consent", "essential");
});
const page = await ctx.newPage();
page.on("console", (m) => m.type() === "error" && console.log("console error:", m.text()));
page.on("pageerror", (e) => console.log("page error:", String(e)));
await page.goto(`${BASE}${path}`, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.addStyleTag({ content: "nextjs-portal,button.fixed.bottom-4.left-4{display:none!important}" });
await page.waitForTimeout(2500);
for (const t of targets.length ? targets : ["0"]) {
  const y = await page.evaluate((t) => {
    const m = /^(#[\w-]+)([+-]\d+)?$/.exec(t);
    if (!m) return Number(t);
    const el = document.querySelector(m[1]);
    return el ? Math.round(el.getBoundingClientRect().top + scrollY + Number(m[2] ?? 0)) : 0;
  }, t);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
  await page.waitForTimeout(1500);
  const name = `${path === "/" ? "home" : path.replace(/\W+/g, "_")}-${width}${still ? "-still" : ""}-${t.replace(/[^\w+-]/g, "")}.jpg`;
  await page.screenshot({ path: join(out, name), type: "jpeg", quality: 80 });
  console.log(name, "y=" + y);
}
await browser.close();
