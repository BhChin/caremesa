/*
 * Empty-space audit, with captures. For each page, at 1440 x 900 and 390 x 844:
 *   - scrolls from top to bottom in steps of one screen, the way a visitor does, and captures each step;
 *   - reports how much of each capture is empty cream outside normal section padding (bands across the
 *     full width up to the limit below). More than a third is flagged;
 *   - on the whole page, finds every full-width empty band taller than the spacing between sections
 *     allows (120px wide, 72px on phones, plus a little for the letters' own line height).
 *
 *   npm run preview   (in another terminal)
 *   node scripts/page-audit.mjs [folder]     ROUTES=/,/cost to check a few; BASE for another server
 */
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:8787";
const OUT = process.argv[2] ?? "test-results/pages";
const SIZES = [
  { w: 1440, h: 900, max: 120 },
  { w: 390, h: 844, max: 72 },
];
/** The space a line of text keeps above and below its letters. */
const SLACK = 14;
const DEFAULT = ["/", "/services/dementia-care", "/caregivers", "/caregivers/join", "/cost", "/about", "/faq", "/contact", "/areas", "/areas/carlsbad", "/request", "/request/thanks", "/accessibility", "/privacy", "/this-page-does-not-exist"];
const ROUTES = process.env.ROUTES?.split(",") ?? DEFAULT;

const browser = await chromium.launch({ channel: "chrome" });
const reader = await browser.newPage();
/** Empty rows and empty cells of a screenshot. Empty: the page's cream, give or take its paper grain. */
const read = (png) =>
  reader.evaluate(async (b64) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0);
    const CELL = 20;
    const cols = Math.ceil(c.width / CELL);
    const rows = [];
    for (let y = 0; y < c.height; y += 1000) {
      const h = Math.min(1000, c.height - y);
      const d = x.getImageData(0, y, c.width, h).data;
      for (let r = 0; r < h; r++) {
        const row = new Uint8Array(cols);
        for (let i = 0; i < c.width; i++) {
          const k = (r * c.width + i) * 4;
          if (Math.abs(d[k] - 254) > 9 || Math.abs(d[k + 1] - 245) > 9 || Math.abs(d[k + 2] - 231) > 10) row[(i / CELL) | 0] = 1;
        }
        rows.push(row);
      }
    }
    const bands = [];
    let from = -1;
    rows.forEach((r, y) => {
      const empty = !r.includes(1);
      if (empty && from < 0) from = y;
      if (!empty && from >= 0) {
        bands.push([from, y - from]);
        from = -1;
      }
    });
    if (from >= 0) bands.push([from, rows.length - from]);
    // Cells empty over their whole height, in rows that are not full-width bands.
    const band = new Set(bands.flatMap(([a, n]) => Array.from({ length: n }, (_, i) => a + i)));
    let empty = 0;
    for (let y = 0; y + CELL <= rows.length; y += CELL)
      for (let i = 0; i < cols; i++) {
        let free = true;
        let padding = 0;
        for (let k = 0; k < CELL; k++) {
          if (rows[y + k][i]) free = false;
          if (band.has(y + k)) padding++;
        }
        if (free && padding < CELL / 2) empty++;
      }
    return { bands, share: empty / (cols * Math.floor(rows.length / CELL)) };
  }, png.toString("base64"));

let flagged = 0;
for (const route of ROUTES) {
  for (const { w, h, max } of SIZES) {
    const name = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
    const dir = `${OUT}/${name}`;
    mkdirSync(dir, { recursive: true });
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      sessionStorage.setItem("caremesa_loaded", "1");
      localStorage.setItem("cm_consent", "essential");
    });
    await page.goto(BASE + route, { waitUntil: "load" });
    await page.waitForTimeout(2200);
    const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const shares = [];
    for (let i = 0, y = 0; ; i++) {
      await page.evaluate(async (to) => {
        while (Math.abs(scrollY - to) > 1) {
          window.dispatchEvent(new WheelEvent("wheel", { deltaY: 0 }));
          window.scrollTo({ top: scrollY + Math.sign(to - scrollY) * Math.min(45, Math.abs(to - scrollY)), behavior: "instant" });
          await new Promise((r) => requestAnimationFrame(r));
        }
        await new Promise((r) => setTimeout(r, 1000));
      }, Math.round(y));
      const png = await page.screenshot({ path: `${dir}/${w}-${String(i + 1).padStart(2, "0")}.png` });
      const r = await read(png);
      // A band taller than normal padding counts as empty for the part beyond it.
      const extra = r.bands.reduce((a, [, n]) => a + Math.max(0, n - max), 0) / h;
      shares.push(r.share + extra);
      if (y >= end) break;
      y = Math.min(end, y + h);
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addStyleTag({ content: ".site-header,[aria-label='Quick request']{display:none!important} .sticky{position:static!important}" });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    const whole = await read(await page.screenshot({ fullPage: true }));
    // Not the page's own end: on phones the footer keeps room there for the sticky bar.
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    const tall = whole.bands.filter(([y, n]) => y > 0 && y + n < total - 2 && n > max + SLACK);
    const over = shares.map((s, i) => [i + 1, s]).filter(([, s]) => s > 1 / 3);
    flagged += tall.length + over.length;
    console.log(
      `${route.padEnd(26)} ${w}  ${shares.length} screens, most empty ${(Math.max(...shares) * 100).toFixed(0)}%` +
        (over.length ? `  OVER A THIRD: ${over.map(([i, s]) => `#${i} ${(s * 100).toFixed(0)}%`).join(", ")}` : "") +
        (tall.length ? `  TALL GAPS: ${tall.map(([y, n]) => `${n}px at ${y}`).join(", ")}` : ""),
    );
    await ctx.close();
  }
}
await browser.close();
console.log(flagged ? `${flagged} flagged` : "nothing flagged");
