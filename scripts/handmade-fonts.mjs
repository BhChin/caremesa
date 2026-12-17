/*
 * Font payload for the home page: every font file the browser fetches while the page is loaded and
 * scrolled once to the end, with its size.   node scripts/handmade-fonts.mjs [label]
 */
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3001";
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => {
  sessionStorage.setItem("caremesa_loaded", "1");
  localStorage.setItem("cm_consent", "essential");
});
const page = await ctx.newPage();
const fonts = [];
page.on("response", async (r) => {
  if (r.request().resourceType() !== "font") return;
  try {
    fonts.push({ url: r.url().split("/").pop().split("?")[0], bytes: (await r.body()).length });
  } catch {}
});
await page.goto(`${BASE}/`, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1500);
const max = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < max; y += 800) {
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await page.waitForTimeout(150);
}
await page.waitForTimeout(800);
const used = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => `${f.family} ${f.weight} ${f.style}`));
const total = fonts.reduce((a, f) => a + f.bytes, 0);
console.log(JSON.stringify({ label: process.argv[2] ?? "run", files: fonts, totalBytes: total, totalKB: +(total / 1024).toFixed(1), loadedFaces: [...new Set(used)] }, null, 2));
await browser.close();
