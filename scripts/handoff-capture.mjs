/*
 * Recordings of the home hero's hand-off (components/motion/pins.ts, components/home/hero-figure.ts) at
 * 1440 x 900 and 390 x 844: a slow scroll down through it and back up, then one fast fling down and one
 * fast fling up, each its own clip, with contact sheets of a frame every 200ms (ffmpeg). Real input:
 * Chrome's synthetic scroll gesture (wheel on desktop, touch on the phone), so Lenis and every scroll
 * listener run as they do for a visitor. Every animation frame also logs the pin's progress and the
 * caregiver's opacity, so a fling's fade out and back in can be read from the numbers too.
 *
 *   npx next start -p 3100   (or any server; BASE to point elsewhere)
 *   node scripts/handoff-capture.mjs [folder]
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3100";
const OUT = process.argv[2] ?? "docs/hero-window/capture";
const SLOW = 300; // px/s
const FAST = 9000; // px/s
mkdirSync(OUT, { recursive: true });

const SIZES = [
  { name: "1440", viewport: { width: 1440, height: 900 }, touch: false, sheetW: 360 },
  { name: "390", viewport: { width: 390, height: 844 }, touch: true, sheetW: 195 },
];
const CLIPS = [
  { name: "slow-down", dir: 1, speed: SLOW },
  { name: "slow-up", dir: -1, speed: SLOW },
  { name: "fling-down", dir: 1, speed: FAST, fling: true },
  { name: "fling-up", dir: -1, speed: FAST, fling: true },
];

function sheets(file, name, w) {
  const frames = join(OUT, `frames-${name}`);
  rmSync(frames, { recursive: true, force: true });
  mkdirSync(frames);
  execFileSync("ffmpeg", ["-loglevel", "error", "-i", file, "-vf", `fps=5,scale=${w}:-2`, join(frames, "f%04d.png")]);
  const n = readdirSync(frames).length;
  const per = 36;
  const out = [];
  for (let i = 0; i * per < n; i++) {
    const sheet = join(OUT, `contact-${name}-${String(i + 1).padStart(2, "0")}.png`);
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-start_number", String(i * per + 1), "-i", join(frames, "f%04d.png"), "-frames:v", "1", "-vf", "tile=6x6:padding=4:color=white", sheet]);
    out.push(sheet);
  }
  rmSync(frames, { recursive: true, force: true });
  return { frames: n, sheets: out };
}

const browser = await chromium.launch({ channel: "chrome" });
const report = {};
for (const s of SIZES) {
  for (const c of CLIPS) {
    const name = `${s.name}-${c.name}`;
    const tmp = join(OUT, `tmp-${name}`);
    rmSync(tmp, { recursive: true, force: true });
    const ctx = await browser.newContext({
      viewport: s.viewport,
      deviceScaleFactor: 1,
      isMobile: s.touch,
      hasTouch: s.touch,
      recordVideo: { dir: tmp, size: s.viewport },
    });
    await ctx.addInitScript(() => {
      sessionStorage.setItem("caremesa_loaded", "1");
      localStorage.setItem("cm_consent", "essential");
    });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await page.goto(`${BASE}/`, { waitUntil: "load" });
    await page.waitForTimeout(2500);
    // The distance: through the pin and a little past (desktop), or the hero and a little past (phone).
    const dist = await page.evaluate(() => {
      const hero = document.getElementById("hero");
      const stage = document.querySelector(".vhero-stage");
      return Math.round(document.documentElement.classList.contains("cm-handoff") ? stage.offsetHeight + innerHeight * 0.3 : hero.offsetHeight);
    });
    // Going up: start at the bottom of that distance, settled.
    if (c.dir < 0) {
      await page.evaluate((y) => window.scrollTo(0, y), dist);
      await page.waitForTimeout(1800);
    }
    await page.evaluate(() => {
      window.__log = [];
      const fig = document.querySelector(".vhero-figbox");
      const stage = document.querySelector(".vhero-stage");
      const tick = () => {
        const S = stage.offsetHeight;
        window.__log.push([performance.now(), +(scrollY / S).toFixed(4), +getComputedStyle(fig).opacity]);
        window.__raf = requestAnimationFrame(tick);
      };
      window.__raf = requestAnimationFrame(tick);
    });
    const gesture = (dy) =>
      cdp.send("Input.synthesizeScrollGesture", {
        x: Math.round(s.viewport.width / 2),
        y: Math.round(s.viewport.height / 2),
        yDistance: dy,
        speed: c.speed,
        gestureSourceType: s.touch ? "touch" : "mouse",
        preventFling: !c.fling,
      });
    await page.waitForTimeout(400);
    // Touch strokes are limited to the screen's height.
    const stroke = s.touch ? Math.round(s.viewport.height * 0.6) : dist;
    for (let left = dist; left > 0; left -= stroke) await gesture(-c.dir * Math.min(stroke, left));
    await page.waitForTimeout(2000);
    const log = await page.evaluate(() => {
      cancelAnimationFrame(window.__raf);
      return window.__log;
    });
    const video = page.video();
    await ctx.close();
    const file = join(OUT, `${name}.webm`);
    renameSync(await video.path(), file);
    rmSync(tmp, { recursive: true, force: true });
    let maxStep = 0;
    for (let i = 1; i < log.length; i++) maxStep = Math.max(maxStep, Math.abs(log[i][1] - log[i - 1][1]));
    report[name] = { video: file, ...sheets(file, name, s.sheetW), frames: log.length, maxProgressStepPerFrame: +maxStep.toFixed(4), fadedFrames: log.filter((f) => f[2] < 1 && f[1] > 0.3).length };
    writeFileSync(join(OUT, `${name}.log.json`), JSON.stringify(log));
    console.log(name, JSON.stringify(report[name]));
  }
}
writeFileSync(join(OUT, "report.json"), JSON.stringify(report, null, 2));
await browser.close();
