/*
 * Figure pass: the remaining checks, at 1440 x 900 (the hero's walk only runs from 900px wide).
 *
 *   node scripts/figure-pass/checks.mjs <out>      (BASE defaults to http://localhost:3001)
 *
 * 1. Wheel ticks: single 100px wheel ticks through the hero; for each, how many frames the caregiver
 *    keeps moving after it, and whether she overshoots (moves back against the tick).
 * 2. Performance: at 4x CPU throttle (CDP), the frame intervals while the caregiver moves through the
 *    hero (wheel ticks), and through How it works: median fps and the share of frames over 34ms.
 * 3. Reloads: reload at three points in the hero; the caregiver's place and pose against the same
 *    point reached by scrolling.
 * 4. Pixel comparison: per-section screenshots (reduced motion, the plain stack) of the sections this
 *    pass does not touch, against docs/screenshots/figure/start (taken at before-figure).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3001";
/** ONLY=perf,reload runs just those checks (and keeps the rest of an earlier checks.json). */
const ONLY = process.env.ONLY?.split(",");
const want = (k) => !ONLY || ONLY.includes(k);
const OUT = process.argv[2] ?? "docs/screenshots/figure/checks";
const START = "docs/screenshots/figure/start";
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const report = {};

const ctxOpts = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };
async function open(opts = ctxOpts) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript(() => {
    sessionStorage.setItem("caremesa_loaded", "1");
    localStorage.setItem("cm_consent", "essential");
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${BASE}/`, { waitUntil: "load" });
  await page.waitForTimeout(2500);
  await page.mouse.move(720, 450);
  return { ctx, page, errors };
}
/** The hero caregiver's head on screen, every frame, while recording. */
const heroProbe = () => {
  window.__h = [];
  window.__on = true;
  const f = () => {
    if (!window.__on) return;
    const c = [...document.querySelectorAll(".vhero-fig circle[r='42']")].find((x) => x.getBoundingClientRect().width > 0);
    const r = c?.getBoundingClientRect();
    window.__h.push({ t: performance.now(), y: scrollY, x: r ? r.x + r.width / 2 : null, hy: r ? r.y : null });
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
};
const wheelTo = async (page, y, step = 100, wait = 110) => {
  const cur = await page.evaluate(() => scrollY);
  const n = Math.round((y - cur) / step);
  for (let i = 0; i < Math.abs(n); i++) {
    await page.mouse.wheel(0, Math.sign(n) * step);
    await page.waitForTimeout(wait);
  }
  await page.waitForTimeout(1500);
};

/* 1. Wheel ticks */
if (want("wheel")) {
  const { ctx, page, errors } = await open();
  const pin = await page.evaluate(() => document.getElementById("hero").offsetHeight - document.querySelector(".vhero-stage").offsetHeight);
  const ticks = [];
  // Ticks where she walks: the carry (p 0.2 to 0.4), the walk to the pot (0.61 to 0.72) and back (0.78 to 0.89).
  for (const p of [0.25, 0.32, 0.64, 0.68, 0.81, 0.85]) {
    await wheelTo(page, Math.round(p * pin));
    await page.evaluate(`(${heroProbe})()`);
    await page.waitForTimeout(100);
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(1600);
    const h = await page.evaluate(() => {
      window.__on = false;
      return window.__h;
    });
    const xs = h.map((s) => s.x).filter((x) => x != null);
    // Frames from the first move to the last move (at 60fps-equivalent time), and any reversal.
    const moves = [];
    for (let i = 1; i < xs.length; i++) moves.push(xs[i] - xs[i - 1]);
    const moving = moves.map((d, i) => [d, h[i + 1].t]).filter(([d]) => Math.abs(d) > 0.05);
    const dir = Math.sign(moving.reduce((a, [d]) => a + d, 0));
    const back = moving.filter(([d]) => Math.sign(d) === -dir && Math.abs(d) > 0.3);
    const dur = moving.length ? moving[moving.length - 1][1] - moving[0][1] : 0;
    ticks.push({
      p,
      travelPx: +(xs[xs.length - 1] - xs[0]).toFixed(1),
      framesMoving: moving.length,
      movingMs: Math.round(dur),
      frames60: Math.round(dur / 16.67),
      maxStepPx: +Math.max(0, ...moving.map(([d]) => Math.abs(d))).toFixed(2),
      overshootFrames: back.length,
    });
  }
  report.wheel = { ticks, errors };
  await ctx.close();
}

/* 2. Performance, 4x CPU throttle */
if (want("perf")) {
  const { ctx, page, errors } = await open();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const run = async (from, to) => {
    await page.evaluate((y) => window.scrollTo(0, y), from);
    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      window.__f = [];
      window.__on = true;
      let last = performance.now();
      const f = (t) => {
        if (!window.__on) return;
        window.__f.push(t - last);
        last = t;
        requestAnimationFrame(f);
      };
      requestAnimationFrame((t) => {
        last = t;
        requestAnimationFrame(f);
      });
    });
    for (let y = from; y < to; y += 100) {
      await page.mouse.wheel(0, 100);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(600);
    const f = await page.evaluate(() => {
      window.__on = false;
      return window.__f;
    });
    const s = [...f].sort((a, b) => a - b);
    const med = s[Math.floor(s.length / 2)];
    return {
      frames: f.length,
      medianMs: +med.toFixed(2),
      medianFps: +(1000 / med).toFixed(1),
      p95Ms: +s[Math.floor(s.length * 0.95)].toFixed(2),
      over34: f.filter((x) => x > 34).length,
      over34Share: +((100 * f.filter((x) => x > 34).length) / f.length).toFixed(2),
    };
  };
  const pin = await page.evaluate(() => document.getElementById("hero").offsetHeight - document.querySelector(".vhero-stage").offsetHeight);
  const how = await page.evaluate(() => {
    const el = document.querySelector("#how-it-works [data-fig-range]");
    return el.dataset.figRange.split(",").map(Number);
  });
  report.perf = { cpuThrottle: 4, hero: await run(0, pin), howItWorks: await run(how[0] - 200, how[1] + 100), errors };
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await ctx.close();
}

/* 3. Reloads mid-animation */
if (want("reload")) {
  const { ctx, page, errors } = await open();
  const pin = await page.evaluate(() => document.getElementById("hero").offsetHeight - document.querySelector(".vhero-stage").offsetHeight);
  const read = () =>
    page.evaluate(() => {
      const c = [...document.querySelectorAll(".vhero-fig circle[r='42']")].find((x) => x.getBoundingClientRect().width > 0);
      const r = c?.getBoundingClientRect();
      const paths = [...document.querySelectorAll(".vhero-fig [data-live] path")].map((p) => p.getBoundingClientRect());
      const feet = paths.length ? Math.max(...paths.map((b) => b.bottom)) : null;
      let op = 1;
      for (let e = document.querySelector(".vhero-figbox"); e && e !== document.body; e = e.parentElement) op *= +getComputedStyle(e).opacity;
      return { y: scrollY, head: r ? [+(r.x + r.width / 2).toFixed(1), +(r.y + r.height / 2).toFixed(1)] : null, feet: feet && +feet.toFixed(1), opacity: +op.toFixed(2) };
    });
  const points = [];
  for (const p of [0.3, 0.66, 0.95]) {
    await wheelTo(page, Math.round(p * pin), 50, 90);
    await page.waitForTimeout(1200);
    const scrolled = await read();
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(3000);
    const reloaded = await read();
    points.push({ p, scrolled, reloaded, headDiffPx: scrolled.head && reloaded.head ? +Math.hypot(scrolled.head[0] - reloaded.head[0], scrolled.head[1] - reloaded.head[1]).toFixed(1) : null });
  }
  report.reload = { points, errors };
  await ctx.close();
}

/* 4. Pixel comparison of untouched sections against the start screenshots */
if (want("pixels")) {
  const SECTIONS = ["services", "call-us", "contact"];
  const results = {};
  for (const [name, viewport] of [
    ["1440", { width: 1440, height: 900 }],
    ["390", { width: 390, height: 844 }],
  ]) {
    const { ctx, page } = await open({ viewport, deviceScaleFactor: 1, reducedMotion: "reduce" });
    await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
    await page.evaluate(() => document.querySelectorAll("video").forEach((v) => { v.pause(); v.currentTime = 0; }));
    for (const id of SECTIONS) {
      const file = join(OUT, `sec-${name}-${id}.png`);
      await page.locator(`#${id}`).screenshot({ path: file });
      const a = readFileSync(join(START, `sec-${name}-${id}.png`)).toString("base64");
      const b = readFileSync(file).toString("base64");
      results[`${name}-${id}`] = await page.evaluate(async ([a, b]) => {
        const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = `data:image/png;base64,${s}`; });
        const [A, B] = await Promise.all([load(a), load(b)]);
        if (A.width !== B.width || A.height !== B.height) return { sizeA: [A.width, A.height], sizeB: [B.width, B.height], diffShare: 1 };
        const px = (img) => { const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const x = c.getContext("2d"); x.drawImage(img, 0, 0); return x.getImageData(0, 0, img.width, img.height).data; };
        const da = px(A);
        const db = px(B);
        let diff = 0;
        for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 30) diff++;
        return { size: [A.width, A.height], diffPixels: diff, diffPercent: +((100 * diff) / (A.width * A.height)).toFixed(3) };
      }, [a, b]);
    }
    await ctx.close();
  }
  report.pixels = results;
}

writeFileSync(join(OUT, ONLY ? `checks-${ONLY.join("-")}.json` : "checks.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 1));
await browser.close();
