/*
 * Motion check for the handmade pass: scrolls slowly through the home page at 1440 x 900 and 390 x 844,
 * saves frames of the hero and of "How it works", and on the way checks, every 20px of scroll, that
 *   - no caregiver figure overlaps any text, and
 *   - the hero's photo never overlaps a heading other than the hero's own (which sits on it by design).
 *
 *   node scripts/handmade-motion.mjs <folder-name> [frames-per-section]
 *
 * Frames and motion.json go to docs/screenshots/handmade/<folder-name>/motion/.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3001";
const NAME = process.argv[2] ?? "run";
const FRAMES = Number(process.argv[3] ?? 10);
const OUT = join("docs", "screenshots", "handmade", NAME, "motion");
mkdirSync(OUT, { recursive: true });

// SIZE=1024x768 (or a comma-separated list) checks other screens instead of the two standard ones.
const SIZES = process.env.SIZE
  ? process.env.SIZE.split(",").map((v) => {
      const [width, height] = v.split("x").map(Number);
      return { name: String(width), viewport: { width, height }, touch: width < 600 };
    })
  : [
      { name: "1440", viewport: { width: 1440, height: 900 }, touch: false },
      { name: "390", viewport: { width: 390, height: 844 }, touch: true },
    ];

/** In the page: what overlaps what, right now. */
function probe() {
  const vis = (el) => {
    let o = 1;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === "none" || cs.visibility === "hidden") return 0;
      o *= parseFloat(cs.opacity);
    }
    return o;
  };
  const hit = (a, b, slack = 3) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > slack && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > slack;
  const onScreen = (r) => r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && r.width > 0 && r.height > 0;
  const box = (r) => ({ left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom) });

  // The caregivers: the hero's (live while the hand-off runs, the seated still otherwise) and the figure layer's.
  const figs = [];
  const heroFig = document.querySelector(".vhero-figbox .vhero-fig");
  if (heroFig) {
    const g = heroFig.querySelector("[data-live]") ?? heroFig.querySelector("[data-still]") ?? heroFig;
    const r = g.getBoundingClientRect();
    if (vis(g) > 0.08 && onScreen(r)) figs.push({ who: "hero", r });
  }
  for (const g of document.querySelectorAll(".figure-layer g[data-fig-of]")) {
    const r = g.getBoundingClientRect();
    if (vis(g) > 0.08 && onScreen(r)) figs.push({ who: g.dataset.figOf, r });
  }
  // Every piece of visible text in <main>, line by line.
  const texts = [];
  if (figs.length) {
    const walker = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement;
      if (!el || el.closest(".sr-only, .skip-link, [aria-hidden=true], [data-todo]")) continue;
      const pr = el.getBoundingClientRect();
      if (!onScreen(pr) || vis(el) < 0.08) continue;
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (onScreen(r)) texts.push({ t: n.textContent.trim().slice(0, 40), r });
    }
  }
  const out = [];
  for (const f of figs) for (const t of texts) if (hit(f.r, t.r)) out.push({ kind: "figure over text", who: f.who, text: t.t, figure: box(f.r), textBox: box(t.r) });

  // The photo: the frame's box, cut down to what its clip-path leaves.
  const frame = document.querySelector(".vhero-frame");
  if (frame) {
    const r = frame.getBoundingClientRect();
    if (onScreen(r)) {
      let p = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      const m = /inset\(([-\d.]+)px ([-\d.]+)px ([-\d.]+)px ([-\d.]+)px/.exec(frame.style.clipPath || "");
      if (m) {
        const k = r.width / frame.offsetWidth;
        p = { left: r.left + m[4] * k, top: r.top + m[1] * k, right: r.right - m[2] * k, bottom: r.bottom - m[3] * k };
      }
      for (const h of document.querySelectorAll("main :is(h1, h2, h3)")) {
        if (h.closest("#hero, .sr-only") || h.classList.contains("sr-only")) continue;
        const hr = h.getBoundingClientRect();
        if (!onScreen(hr) || vis(h) < 0.08) continue;
        const range = document.createRange();
        range.selectNodeContents(h);
        for (const lr of range.getClientRects()) if (hit(p, lr)) out.push({ kind: "photo over heading", text: h.textContent.trim().slice(0, 40), photo: box(p), textBox: box(lr) });
      }
    }
  }
  return out;
}

const browser = await chromium.launch({ channel: "chrome" });
const report = {};
for (const s of SIZES) {
  const ctx = await browser.newContext({ viewport: s.viewport, deviceScaleFactor: 1, isMobile: s.touch, hasTouch: s.touch });
  await ctx.addInitScript(() => {
    sessionStorage.setItem("caremesa_loaded", "1");
    localStorage.setItem("cm_consent", "essential");
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: "nextjs-portal,button.fixed.bottom-4.left-4{display:none!important}" });
  await page.waitForTimeout(2500);
  const H = s.viewport.height;
  const geo = await page.evaluate(() => {
    const top = (id) => Math.round(document.getElementById(id).getBoundingClientRect().top + scrollY);
    const h = (id) => document.getElementById(id).offsetHeight;
    return { total: document.documentElement.scrollHeight, hero: [0, top("how-caremesa-works") + innerHeight * 0.35], how: [top("how-it-works") - innerHeight * 0.6, top("how-it-works") + h("how-it-works") - innerHeight * 0.35] };
  });
  const overlaps = [];
  const seen = new Set();
  const shots = [];
  for (const [name, [a, b]] of [["hero", geo.hero], ["how", geo.how]]) for (let i = 0; i < FRAMES; i++) shots.push({ name, i, y: Math.round(a + ((b - a) * i) / (FRAMES - 1)) });
  shots.sort((p, q) => p.y - q.y);
  let next = 0;
  // One slow pass down the whole page, 20px at a time.
  for (let y = 0; y <= geo.total - H; y += 20) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    while (next < shots.length && shots[next].y <= y) {
      const sh = shots[next++];
      await page.waitForTimeout(900);
      await page.screenshot({ path: join(OUT, `${sh.name}-${s.name}-${String(sh.i + 1).padStart(2, "0")}.jpg`), type: "jpeg", quality: 78 });
      for (const o of await page.evaluate(probe)) {
        const key = `${o.kind}|${o.who ?? ""}|${o.text}`;
        if (!seen.has(key)) {
          seen.add(key);
          overlaps.push({ y, settled: true, ...o });
        }
      }
    }
    for (const o of await page.evaluate(probe)) {
      const key = `${o.kind}|${o.who ?? ""}|${o.text}`;
      if (!seen.has(key)) {
        seen.add(key);
        overlaps.push({ y, ...o });
      }
    }
  }
  report[s.name] = { frames: shots.length, scrolled: geo.total - H, overlaps };
  console.log(s.name, "frames", shots.length, "overlaps", overlaps.length, JSON.stringify(overlaps.slice(0, 8)));
  await ctx.close();
}
writeFileSync(join(OUT, "motion.json"), JSON.stringify(report, null, 2));
await browser.close();
