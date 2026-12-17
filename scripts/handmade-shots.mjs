/*
 * Screenshots and measurements for the "handmade pass" (docs/BUILD-LOG.md).
 *
 *   node scripts/handmade-shots.mjs <folder-name>      (BASE defaults to the dev server on 3001)
 *
 * Into docs/screenshots/handmade/<folder-name>/, at 1440 x 900 and 390 x 844:
 *   full-<size>.jpg          the page as a visitor scrolls it (motion on): one screen per step, stitched.
 *                            The fixed header is shown on the first screen only, and the phone's fixed
 *                            request bar not at all (both are in the section shots).
 *   full-<size>-still.jpg    the page with reduced motion, as one full-page capture
 *   <n>-<section>-<size>.jpg one screen with each section's top at the top of the screen
 *   metrics.json             each section's height (motion on and still), the page's height, the
 *                            hero's empty stretch, the smallest text sizes
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const BASE = process.env.BASE ?? "http://localhost:3001";
const NAME = process.argv[2] ?? "run";
const OUT = join("docs", "screenshots", "handmade", NAME);
mkdirSync(OUT, { recursive: true });

const SIZES = [
  { name: "1440", viewport: { width: 1440, height: 900 }, touch: false },
  { name: "390", viewport: { width: 390, height: 844 }, touch: true },
];
const SECTIONS = ["hero", "how-caremesa-works", "services", "call-us", "how-it-works", "reviews", "cost", "questions", "start", "contact"];
const jpg = { type: "jpeg", quality: 82 };

async function open(browser, s, still) {
  const ctx = await browser.newContext({ viewport: s.viewport, deviceScaleFactor: 1, isMobile: s.touch, hasTouch: s.touch, reducedMotion: still ? "reduce" : "no-preference" });
  await ctx.addInitScript(() => {
    sessionStorage.setItem("caremesa_loaded", "1");
    localStorage.setItem("cm_consent", "essential");
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.goto(`${BASE}/`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: "nextjs-portal,button.fixed.bottom-4.left-4{display:none!important}" });
  await page.waitForTimeout(2500);
  return { ctx, page, errors };
}

const measure = (page, ids) =>
  page.evaluate((ids) => {
    const out = { page: document.documentElement.scrollHeight, sections: {} };
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      out.sections[id] = { top: Math.round(r.top + scrollY), height: Math.round(r.height) };
    }
    // The blank band between the closing block and the footer.
    const start = document.getElementById("start");
    const block = start?.querySelector(".closing");
    const footer = document.getElementById("contact");
    if (block && footer) out.gapBeforeFooter = Math.round(footer.getBoundingClientRect().top - block.getBoundingClientRect().bottom);
    return out;
  }, ids);

/** Smallest computed font sizes of visible text on the page. */
const textSizes = (page) =>
  page.evaluate(() => {
    const seen = new Map();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const t = n.textContent.trim();
      const el = n.parentElement;
      if (!t || !el || el.closest("script,style,noscript,nextjs-portal,[data-nextjs-toast],.sr-only,.skip-link")) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const size = parseFloat(cs.fontSize);
      const key = `${size}px`;
      const list = seen.get(key) ?? [];
      if (list.length < 6) list.push(`${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.split(" ")[0] : ""}: ${t.slice(0, 40)}`);
      seen.set(key, list);
    }
    return Object.fromEntries([...seen.entries()].sort((a, b) => parseFloat(a[0]) - parseFloat(b[0])));
  });

/** Scroll to y and let the smoothing (Lenis, scrub 0.8) settle. */
async function settle(page, y, ms = 1500) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
  await page.waitForTimeout(ms);
}

const browser = await chromium.launch({ channel: "chrome" });
const metrics = {};
for (const s of SIZES) {
  const H = s.viewport.height;
  // Motion on.
  const { ctx, page, errors } = await open(browser, s, false);
  const m = await measure(page, SECTIONS);
  // The hero's empty stretch: scroll from where the hero's copy is gone to where the next heading is in view and fully shown.
  m.heroGap = await page.evaluate(async () => {
    const copy = document.querySelector(".vhero-copy");
    const h2 = document.getElementById("model-title");
    if (!copy || !h2) return null;
    const visible = (el) => {
      let o = 1;
      for (let e = el; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity);
      const r = el.getBoundingClientRect();
      return { o, top: r.top, bottom: r.bottom };
    };
    let gone = null;
    let arrived = null;
    const max = document.getElementById("how-caremesa-works").getBoundingClientRect().top + scrollY + innerHeight;
    for (let y = 0; y <= max; y += 10) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const c = visible(copy);
      const h = visible(h2);
      if (gone === null && (c.o < 0.05 || c.bottom < 80)) gone = y;
      if (arrived === null && h.o > 0.95 && h.top < innerHeight * 0.85 && h.bottom > 0) arrived = y;
      if (gone !== null && arrived !== null) break;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    return { copyGoneAt: gone, headingShownAt: arrived, gap: arrived !== null && gone !== null ? arrived - gone : null, screens: arrived !== null && gone !== null ? +((arrived - gone) / innerHeight).toFixed(2) : null };
  });
  await page.waitForTimeout(1500);
  m.text = await textSizes(page);
  // Sections, one screen each.
  let i = 0;
  for (const id of SECTIONS) {
    const sec = m.sections[id];
    if (!sec) continue;
    i++;
    await settle(page, Math.min(sec.top, m.page - H));
    await page.screenshot({ path: join(OUT, `${String(i).padStart(2, "0")}-${id}-${s.name}.jpg`), ...jpg });
  }
  // The whole page, a screen at a time.
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const tiles = [];
  for (let y = 0; y < total; y += H) {
    const at = Math.min(y, total - H);
    await settle(page, at, 1300);
    if (y > 0) await page.addStyleTag({ content: ".site-header,aside[aria-label=\"Quick request\"]{visibility:hidden!important}" });
    const buf = await page.screenshot({ type: "png" });
    const cut = y - at; // the last screen overlaps the one before it
    tiles.push({ input: cut ? await sharp(buf).extract({ left: 0, top: cut, width: s.viewport.width, height: H - cut }).toBuffer() : buf, top: y, left: 0 });
  }
  await sharp({ create: { width: s.viewport.width, height: total, channels: 3, background: "#fff6e8" } }).composite(tiles).jpeg({ quality: 80 }).toFile(join(OUT, `full-${s.name}.jpg`));
  m.errors = errors;
  await ctx.close();

  // Still (reduced motion): one full-page capture.
  const st = await open(browser, s, true);
  m.still = await measure(st.page, SECTIONS);
  await st.page.screenshot({ path: join(OUT, `full-${s.name}-still.jpg`), fullPage: true, ...jpg });
  m.stillErrors = st.errors;
  await st.ctx.close();

  metrics[s.name] = m;
  console.log(s.name, JSON.stringify({ page: m.page, sections: Object.fromEntries(Object.entries(m.sections).map(([k, v]) => [k, v.height])), still: Object.fromEntries(Object.entries(m.still.sections).map(([k, v]) => [k, v.height])), stillPage: m.still.page, gapBeforeFooter: m.gapBeforeFooter, heroGap: m.heroGap, errors: m.errors.length + m.stillErrors.length }));
}
writeFileSync(join(OUT, "metrics.json"), JSON.stringify(metrics, null, 2));
await browser.close();
