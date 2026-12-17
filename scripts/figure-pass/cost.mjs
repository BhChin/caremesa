/*
 * Figure pass, change 6: the cost band and the questions, at 390, 768, 1024 and 1440 wide, with motion
 * (scrolled in with wheel ticks so the caregiver has walked in) and with reduced motion. Checks that
 * nothing overlaps, that no text is under 15px, and that the accordion opens, closes and works from
 * the keyboard. Screenshots into <out>.
 *
 *   node scripts/figure-pass/cost.mjs <out>      (BASE defaults to http://localhost:3001)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3001";
const OUT = process.argv[2] ?? "docs/screenshots/figure/cost-after";
mkdirSync(OUT, { recursive: true });
const SIZES = (process.env.SIZES ?? "1440x900,1024x768,768x1024,390x844").split(",").map((s) => s.split("x").map(Number));
const browser = await chromium.launch({ channel: "chrome" });
const report = {};
for (const [w, h] of SIZES) {
  for (const mode of ["motion", "still"]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: mode === "still" ? "reduce" : "no-preference" });
    await ctx.addInitScript(() => {
      sessionStorage.setItem("caremesa_loaded", "1");
      localStorage.setItem("cm_consent", "essential");
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(`${BASE}/`, { waitUntil: "load" });
    await page.waitForTimeout(2500);
    await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
    await page.mouse.move(w / 2, h / 2);
    const top = await page.evaluate(() => document.getElementById("cost").getBoundingClientRect().top + scrollY);
    // Land a screen above, then wheel in so the caregiver walks.
    await page.evaluate((y) => window.scrollTo(0, y), Math.max(0, top - h * 1.2));
    await page.waitForTimeout(800);
    for (let i = 0; i < Math.ceil((h * 1.2) / 100); i++) {
      await page.mouse.wheel(0, 100);
      await page.waitForTimeout(110);
    }
    await page.waitForTimeout(1800);
    // The questions' rows rise as they come in: wheel on until they are all on screen.
    const more = await page.evaluate(() => Math.max(0, document.getElementById("questions").getBoundingClientRect().bottom - innerHeight + 40));
    for (let i = 0; i < Math.ceil(more / 100); i++) {
      await page.mouse.wheel(0, 100);
      await page.waitForTimeout(110);
    }
    await page.waitForTimeout(1500);
    // The fixed header and the phone's call bar would sit over the capture: hidden for the picture only.
    await page.addStyleTag({ content: "header, .fixed.bottom-0 { visibility: hidden !important }" });
    const sec = await page.evaluate(() => {
      const a = document.getElementById("cost").getBoundingClientRect();
      const b = document.getElementById("questions").getBoundingClientRect();
      return { x: 0, y: Math.max(0, a.top + scrollY), width: innerWidth, height: b.bottom - a.top };
    });
    const checks = await page.evaluate(() => {
      const out = { small: [], overlaps: [] };
      const root = [document.getElementById("cost"), document.getElementById("questions")];
      const els = root.flatMap((r) => [...r.querySelectorAll("h2, li, p, a, summary, .btn, [data-todo]")]).filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden");
      for (const e of els) {
        const fs = parseFloat(getComputedStyle(e).fontSize);
        if (fs < 15 && e.textContent.trim()) out.small.push([e.tagName, e.textContent.trim().slice(0, 30), fs]);
      }
      // Overlap: leaf text blocks that intersect each other.
      const shown = els.filter((e) => e.tagName === "SUMMARY" || !e.closest("details:not([open])"));
      const leaves = shown.filter((e) => !shown.some((o) => o !== e && e.contains(o)));
      const R = leaves.map((e) => [e, e.getBoundingClientRect()]);
      for (let i = 0; i < R.length; i++)
        for (let j = i + 1; j < R.length; j++) {
          const [a, ra] = R[i];
          const [b, rb] = R[j];
          if (a.contains(b) || b.contains(a)) continue;
          const ix = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
          const iy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
          if (ix > 1 && iy > 1) out.overlaps.push([a.textContent.trim().slice(0, 24), b.textContent.trim().slice(0, 24)]);
        }
      // The caregiver on the band: its feet against the band's top edge, and clear of the questions.
      const band = (document.querySelector(".cost-band") ?? document.querySelector(".cost-brief")).getBoundingClientRect();
      const g = [...document.querySelectorAll(".figure-layer > g")].find((x) => x.dataset.figOf?.startsWith("standOn") && x.style.display !== "none");
      if (g) {
        let bottom = -1e9;
        let left = 1e9;
        let right = 0;
        let topY = 1e9;
        g.querySelectorAll("path").forEach((p) => {
          const r = p.getBoundingClientRect();
          bottom = Math.max(bottom, r.bottom);
          left = Math.min(left, r.left);
          right = Math.max(right, r.right);
          topY = Math.min(topY, r.top);
        });
        const head = g.querySelector("circle[r='42']").getBoundingClientRect();
        topY = Math.min(topY, head.top);
        out.figure = { feetBottom: +bottom.toFixed(2), bandTop: +band.top.toFixed(2), feetOffEdge: +(bottom - band.top).toFixed(2), left: +left.toFixed(0), right: +right.toFixed(0), bandRight: +band.right.toFixed(0), headTop: +topY.toFixed(0), sectionTop: +document.getElementById("cost").getBoundingClientRect().top.toFixed(0), opacity: g.style.opacity || "1" };
      } else out.figure = null;
      out.bandPadding = getComputedStyle((document.querySelector(".cost-band") ?? document.querySelector(".cost-brief"))).padding;
      out.gapBandToQuestions = +(document.querySelector("#questions h2").getBoundingClientRect().top - band.bottom).toFixed(0);
      return out;
    });
    // (After the measures: a full-page capture resizes the page for a moment.)
    await page.screenshot({ path: join(OUT, `cost-${w}-${mode}.png`), fullPage: true, clip: sec });
    // The accordion: click opens and closes; Enter and Space on a focused question.
    const acc = await page.evaluate(async () => {
      const d = [...document.querySelectorAll("#questions details")];
      const r = { count: d.length, openAtStart: d.map((x) => x.open) };
      d[1].querySelector("summary").click();
      r.afterClick = d[1].open;
      d[1].querySelector("summary").click();
      r.afterSecondClick = d[1].open;
      return r;
    });
    await page.focus("#questions details:nth-of-type(3) summary");
    await page.keyboard.press("Enter");
    acc.afterEnter = await page.evaluate(() => document.querySelectorAll("#questions details")[2].open);
    await page.keyboard.press("Space");
    acc.afterSpace = await page.evaluate(() => document.querySelectorAll("#questions details")[2].open);
    report[`${w}x${h}-${mode}`] = { ...checks, acc, errors };
    await ctx.close();
  }
}
writeFileSync(join(OUT, "cost.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 1));
await browser.close();
