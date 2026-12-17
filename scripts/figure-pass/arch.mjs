/*
 * Figure pass, change 5: the "Built on partnership." screen. At each size, scrolls (with wheel ticks)
 * to where the hand-off ends, lets the caregiver sit, and measures the group (the window, the sill, the
 * pot, the seated caregiver) against the space under the header. Screenshots into <out>.
 *
 *   node scripts/figure-pass/arch.mjs <out>      (BASE defaults to http://localhost:3001)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3001";
const OUT = process.argv[2] ?? "docs/screenshots/figure/arch";
mkdirSync(OUT, { recursive: true });
const SIZES = [
  [1440, 900],
  [1280, 720],
  [1920, 1080],
  [1440, 700],
  [390, 844],
];
const browser = await chromium.launch({ channel: "chrome" });
const out = {};
for (const [w, h] of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => {
    sessionStorage.setItem("caremesa_loaded", "1");
    localStorage.setItem("cm_consent", "essential");
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: "load" });
  await page.waitForTimeout(2500);
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await page.mouse.move(w / 2, h / 2);
  const end = await page.evaluate(() => {
    const hero = document.getElementById("hero");
    const stage = document.querySelector(".vhero-stage");
    return document.documentElement.classList.contains("cm-handoff") ? hero.offsetHeight - stage.offsetHeight : 0;
  });
  for (let y = 0; y < end; y += 100) {
    await page.mouse.wheel(0, Math.min(100, end - y));
    await page.waitForTimeout(90);
  }
  await page.waitForTimeout(2000);
  const m = await page.evaluate(() => {
    const r = (el) => el && el.getBoundingClientRect();
    const header = document.querySelector("header");
    const handoff = document.documentElement.classList.contains("cm-handoff");
    // The group: the slot (where the window is), or the hero's own window on phones.
    const win = handoff ? r(document.querySelector(".handoff-slot")) : r(document.querySelector(".vhero-frame"));
    const fig = document.querySelector(".vhero-fig");
    let feet = 0;
    fig.querySelectorAll("path").forEach((p) => {
      const b = p.getBoundingClientRect();
      if (b.width) feet = Math.max(feet, b.bottom);
    });
    const text = handoff ? r(document.querySelector(".handoff-text")) : null;
    const headerBottom = r(header.firstElementChild ?? header).bottom;
    return {
      scrollY,
      handoff,
      headerSpace: 92,
      headerBottom: +headerBottom.toFixed(1),
      win: { top: +win.top.toFixed(1), bottom: +win.bottom.toFixed(1), width: +win.width.toFixed(1), height: +win.height.toFixed(1) },
      feetBottom: +feet.toFixed(1),
      gapAbove: +(win.top - 92).toFixed(1),
      gapBelow: +(innerHeight - feet).toFixed(1),
      textCenter: text ? +((text.top + text.bottom) / 2).toFixed(1) : null,
      winCenter: +((win.top + win.bottom) / 2).toFixed(1),
    };
  });
  out[`${w}x${h}`] = m;
  await page.screenshot({ path: join(OUT, `arch-${w}x${h}.png`) });
  await ctx.close();
}
writeFileSync(join(OUT, "arch.json"), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
