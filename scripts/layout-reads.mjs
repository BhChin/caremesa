/*
 * Counts layout reads made by script while home is scrolled top to bottom at a steady speed (1440 x 900):
 * getBoundingClientRect, getClientRects, offsetTop/Left/Width/Height, getComputedStyle, scrollHeight,
 * clientHeight/Width. Reports the total and the reads per frame, by caller.
 *
 *   npx next start -p 3100, then: node scripts/layout-reads.mjs [label]
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3100";
const LABEL = process.argv[2] ?? "run";
const OUT = process.env.OUT ?? "docs/revamp/perf";
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => {
  sessionStorage.setItem("caremesa_loaded", "1");
  localStorage.setItem("cm_consent", "essential");
  const w = window;
  w.__reads = { on: false, total: 0, by: {} };
  const note = (what) => {
    if (!w.__reads.on) return;
    w.__reads.total++;
    const line = (new Error().stack ?? "").split("\n").slice(3, 4).join("").trim().replace(/\(?https?:\/\/[^/]+\//, "(").replace(/:\d+\)?$/, ")");
    const k = `${what} ${line}`;
    w.__reads.by[k] = (w.__reads.by[k] ?? 0) + 1;
  };
  const wrapFn = (proto, name) => {
    const f = proto[name];
    proto[name] = function (...a) {
      note(name);
      return f.apply(this, a);
    };
  };
  const wrapGet = (proto, name) => {
    const d = Object.getOwnPropertyDescriptor(proto, name);
    Object.defineProperty(proto, name, { ...d, get() { note(name); return d.get.call(this); } });
  };
  wrapFn(Element.prototype, "getBoundingClientRect");
  wrapFn(Element.prototype, "getClientRects");
  for (const n of ["offsetTop", "offsetLeft", "offsetWidth", "offsetHeight"]) wrapGet(HTMLElement.prototype, n);
  for (const n of ["scrollHeight", "clientHeight", "clientWidth"]) wrapGet(Element.prototype, n);
  const gcs = window.getComputedStyle;
  window.getComputedStyle = function (...a) {
    note("getComputedStyle");
    return gcs.apply(this, a);
  };
});
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await page.goto(`${BASE}/`, { waitUntil: "load" });
await page.waitForTimeout(3000);
await page.evaluate(() => {
  window.__frames = 0;
  window.__reads.on = true;
  const f = () => {
    if (!window.__reads.on) return;
    window.__frames++;
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
});
const distance = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
await cdp.send("Input.synthesizeScrollGesture", { x: 720, y: 450, yDistance: -distance, speed: 1200, gestureSourceType: "mouse", preventFling: true });
await page.waitForTimeout(1200);
const r = await page.evaluate(() => {
  window.__reads.on = false;
  return { frames: window.__frames, total: window.__reads.total, by: window.__reads.by };
});
const top = Object.entries(r.by).sort((a, b) => b[1] - a[1]).slice(0, 12);
const result = { frames: r.frames, layoutReads: r.total, perFrame: +(r.total / r.frames).toFixed(2), top: Object.fromEntries(top) };
console.log(LABEL, JSON.stringify(result, null, 2));
writeFileSync(`${OUT}/layout-reads-${LABEL}.json`, JSON.stringify(result, null, 2));
await browser.close();
