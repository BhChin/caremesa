/*
 * Frame times through home's two pins (components/motion/pins.ts) at 1440 x 900, unthrottled, with real
 * wheel input (Chrome's synthetic scroll gesture, so Lenis runs as it does for a visitor). Every
 * requestAnimationFrame interval is tagged with the scroll position, so the frames spent inside each pin
 * are reported on their own. Saves a Chrome trace of the run (DevTools > Performance).
 *
 *   npx opennextjs-cloudflare preview   (or any server; BASE to point elsewhere)
 *   node scripts/pin-perf.mjs [out folder]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:8787";
const OUT = process.argv[2] ?? "docs/scroll-structure/perf";
const SPEED = Number(process.env.SPEED ?? 1200);
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => {
  sessionStorage.setItem("caremesa_loaded", "1");
  localStorage.setItem("cm_consent", "essential");
});
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await page.goto(`${BASE}/`, { waitUntil: "load" });
await page.waitForTimeout(3000);

const pins = await page.evaluate(() => {
  const top = (el) => el.getBoundingClientRect().top + scrollY;
  const hero = document.getElementById("hero");
  const stage = document.querySelector(".vhero-stage");
  const svcPin = document.querySelector(".svc-pin");
  const svcStage = document.querySelector(".svc-stage");
  return {
    handoff: [top(hero), top(hero) + hero.offsetHeight - stage.offsetHeight],
    track: [top(svcPin), top(svcPin) + svcPin.offsetHeight - svcStage.offsetHeight],
  };
});

const chunks = [];
cdp.on("Tracing.dataCollected", (e) => chunks.push(...e.value));
const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
await cdp.send("Tracing.start", {
  transferMode: "ReportEvents",
  traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.frame", "toplevel"] },
});
await page.evaluate(() => {
  window.__f = [];
  window.__rec = true;
  let last = performance.now();
  const tick = (t) => {
    if (!window.__rec) return;
    window.__f.push([t - last, scrollY]);
    last = t;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame((t) => {
    last = t;
    requestAnimationFrame(tick);
  });
});
// Down through both pins, then back up to the top.
const to = Math.ceil(pins.track[1] + 200);
for (const dy of [-to, to]) {
  await cdp.send("Input.synthesizeScrollGesture", { x: 720, y: 450, yDistance: dy, speed: SPEED, gestureSourceType: "mouse", preventFling: true });
  await page.waitForTimeout(1200);
}
const frames = await page.evaluate(() => {
  window.__rec = false;
  return window.__f;
});
await cdp.send("Tracing.end");
await done;
writeFileSync(`${OUT}/pins.trace.json`, JSON.stringify({ traceEvents: chunks }));

const stats = (list) => {
  const d = list.map((f) => f[0]).sort((a, b) => a - b);
  return {
    frames: d.length,
    longestFrameMs: +Math.max(0, ...d).toFixed(1),
    p99FrameMs: d.length ? +d[Math.floor(d.length * 0.99)].toFixed(1) : 0,
    framesOver20ms: d.filter((x) => x > 20).length,
  };
};
const inside = ([a, b]) => frames.filter(([, y]) => y > a && y < b);
const result = {
  viewport: "1440x900",
  cpu: "unthrottled",
  speedPxPerS: SPEED,
  pinScroll: { handoffPx: Math.round(pins.handoff[1] - pins.handoff[0]), trackPx: Math.round(pins.track[1] - pins.track[0]) },
  handoff: stats(inside(pins.handoff)),
  track: stats(inside(pins.track)),
  wholeRun: stats(frames),
  trace: `${OUT}/pins.trace.json`,
};
writeFileSync(`${OUT}/pins.json`, JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
await browser.close();
