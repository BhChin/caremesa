/*
 * Scroll performance trace for home. At 1440 x 900, scrolls from the top to the bottom at a steady
 * speed with real wheel input (Chrome's own synthetic scroll gesture, so Lenis and every scroll
 * listener run as they do for a visitor), once unthrottled and once with 4x CPU throttling. For each
 * run it saves a Chrome performance trace (open it in DevTools > Performance) and reports:
 *   - frames: every requestAnimationFrame interval during the scroll
 *   - dropped: frames missed (an interval of n vsyncs drops n - 1)
 *   - longest frame, the 99th percentile, and the longest main-thread task from the trace
 *
 *   npm run build && npx next start -p 3100   (in another terminal)
 *   node scripts/perf-trace.mjs [label]        BASE for another server, OUT for another folder
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3100";
const LABEL = process.argv[2] ?? "run";
const OUT = process.env.OUT ?? "docs/revamp/perf";
const SPEED = 1200; // px/s
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: "chrome", args: ["--disable-gpu-vsync=false"] });
const results = {};

for (const rate of [1, 4]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => {
    sessionStorage.setItem("caremesa_loaded", "1");
    localStorage.setItem("cm_consent", "essential");
  });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await page.goto(`${BASE}/`, { waitUntil: "load" });
  await page.waitForTimeout(3000);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate });

  const chunks = [];
  cdp.on("Tracing.dataCollected", (e) => chunks.push(...e.value));
  const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
  await cdp.send("Tracing.start", {
    transferMode: "ReportEvents",
    traceConfig: {
      includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.frame", "blink.user_timing", "toplevel"],
    },
  });

  await page.evaluate(() => {
    const w = window;
    w.__frames = [];
    w.__rec = true;
    let last = performance.now();
    const tick = (t) => {
      if (!w.__rec) return;
      w.__frames.push(t - last);
      last = t;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame((t) => {
      last = t;
      requestAnimationFrame(tick);
    });
  });
  const distance = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  await cdp.send("Input.synthesizeScrollGesture", {
    x: 720,
    y: 450,
    yDistance: -distance,
    speed: SPEED,
    gestureSourceType: "mouse",
    preventFling: true,
    repeatCount: 0,
  });
  await page.waitForTimeout(1200);
  const frames = await page.evaluate(() => {
    window.__rec = false;
    return window.__frames;
  });
  const end = await page.evaluate(() => ({ y: scrollY, max: document.documentElement.scrollHeight - innerHeight }));
  await cdp.send("Tracing.end");
  await done;
  const file = `${OUT}/${LABEL}-cpu${rate}x.trace.json`;
  writeFileSync(file, JSON.stringify({ traceEvents: chunks }));

  const VSYNC = 1000 / 60;
  const dropped = frames.reduce((n, d) => n + Math.max(0, Math.round(d / VSYNC) - 1), 0);
  const sorted = [...frames].sort((a, b) => a - b);
  const tasks = chunks.filter((e) => e.name === "RunTask" && e.dur && e.ph === "X").map((e) => e.dur / 1000);
  const longTasks = tasks.filter((d) => d > 50).length;
  // The compositor's own record of each frame (PipelineReporter): presented, partial or dropped.
  const states = {};
  for (const e of chunks) {
    const s = e.name === "PipelineReporter" && e.ph === "b" ? e.args?.frame_reporter?.state : null;
    if (s) states[s] = (states[s] ?? 0) + 1;
  }
  results[`cpu${rate}x`] = {
    frames: frames.length,
    dropped,
    longestFrameMs: +Math.max(...frames).toFixed(1),
    p99FrameMs: +sorted[Math.floor(sorted.length * 0.99)].toFixed(1),
    framesOver20ms: frames.filter((d) => d > 20).length,
    longestTaskMs: +Math.max(0, ...tasks).toFixed(1),
    tasksOver50ms: longTasks,
    compositorFrames: states,
    reachedBottom: Math.abs(end.y - end.max) < 4,
    trace: file,
  };
  console.log(LABEL, `cpu ${rate}x`, results[`cpu${rate}x`]);
  await ctx.close();
}

writeFileSync(`${OUT}/${LABEL}.json`, JSON.stringify(results, null, 2));
await browser.close();
