/*
 * Figure pass, change 4: How it works. The section's height with motion on (and off), at 1440 x 900 and
 * 390 x 844, and a picture of it with the line fully drawn and the caregiver at its end. Also checks
 * that the line passes clear of every step's number and text.
 *
 *   node scripts/figure-pass/how.mjs <out>     (BASE defaults to http://localhost:3001)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3001";
const OUT = process.argv[2] ?? "docs/screenshots/figure/how-after";
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const res = {};
for (const [w, h] of [[1440, 900], [390, 844]]) {
  for (const mode of ["motion", "still"]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: mode === "still" ? "reduce" : "no-preference" });
    await ctx.addInitScript(() => {
      sessionStorage.setItem("caremesa_loaded", "1");
      localStorage.setItem("cm_consent", "essential");
    });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/`, { waitUntil: "load" });
    await page.waitForTimeout(2500);
    await page.mouse.move(w / 2, h / 2);
    const sec = await page.evaluate(() => {
      const r = document.getElementById("how-it-works").getBoundingClientRect();
      return { top: r.top + scrollY, height: r.height };
    });
    if (mode === "motion") {
      await page.evaluate((y) => window.scrollTo(0, y), Math.max(0, sec.top - h * 1.5));
      await page.waitForTimeout(800);
      for (let y = 0; y < sec.height + h * 1.2; y += 100) {
        await page.mouse.wheel(0, 100);
        await page.waitForTimeout(70);
      }
      await page.waitForTimeout(1500);
    }
    await page.addStyleTag({ content: "header, .fixed.bottom-0, nextjs-portal { visibility: hidden !important }" });
    const m = await page.evaluate(() => {
      const el = document.getElementById("how-it-works");
      const path = el.querySelector("[data-fig-curve]");
      const clear = [];
      if (path && path.getTotalLength && path.getAttribute("d")) {
        const svg = path.ownerSVGElement.getBoundingClientRect();
        const L = path.getTotalLength();
        const boxes = [...el.querySelectorAll(".step-badge, .step > div")].map((b) => b.getBoundingClientRect());
        let hits = 0;
        let minGap = 1e9;
        for (let s = 0; s <= L; s += 4) {
          const p = path.getPointAtLength(s);
          const x = svg.left + p.x;
          const y = svg.top + p.y;
          for (const b of boxes) {
            const dx = Math.max(b.left - x, 0, x - b.right);
            const dy = Math.max(b.top - y, 0, y - b.bottom);
            const d = Math.hypot(dx, dy);
            minGap = Math.min(minGap, d);
            if (d === 0) hits++;
          }
        }
        clear.push({ length: Math.round(L), hits, minGapPx: Math.round(minGap) });
      }
      return { height: el.offsetHeight, steps: [...el.querySelectorAll(".step")].map((s) => s.offsetHeight), curve: clear[0] ?? null };
    });
    res[`${w}x${h}-${mode}`] = m;
    await page.screenshot({ path: join(OUT, `how-${w}-${mode}.png`), fullPage: true, clip: { x: 0, y: sec.top, width: w, height: m.height } });
    await ctx.close();
  }
}
writeFileSync(join(OUT, "how.json"), JSON.stringify(res, null, 2));
console.log(JSON.stringify(res, null, 1));
await browser.close();
