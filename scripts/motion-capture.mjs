/*
 * Screen recordings of home scrolled slowly down and back up, at 1440 x 900 and 390 x 844, with
 * contact sheets sampled every 250ms (ffmpeg). Real input: Chrome's synthetic scroll gesture (wheel on
 * desktop, touch on the phone), so Lenis and every scroll listener run as they do for a visitor.
 *
 *   npx next start -p 3100   (or any server; BASE to point elsewhere)
 *   node scripts/motion-capture.mjs [folder]
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3100";
const OUT = process.argv[2] ?? "docs/revamp/capture";
const SPEED = Number(process.env.SPEED ?? 500); // px/s: slow
mkdirSync(OUT, { recursive: true });

const SIZES = [
  { name: "1440", viewport: { width: 1440, height: 900 }, touch: false },
  { name: "390", viewport: { width: 390, height: 844 }, touch: true },
];

const browser = await chromium.launch({ channel: "chrome" });
for (const s of SIZES) {
  const tmp = join(OUT, `tmp-${s.name}`);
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
  const distance = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const gesture = (dy) =>
    cdp.send("Input.synthesizeScrollGesture", {
      x: Math.round(s.viewport.width / 2),
      y: Math.round(s.viewport.height / 2),
      yDistance: dy,
      speed: SPEED,
      gestureSourceType: s.touch ? "touch" : "mouse",
      preventFling: true,
    });
  // Touch gestures are limited to the screen's height: scroll in strokes.
  const stroke = s.touch ? Math.round(s.viewport.height * 0.6) : distance;
  for (let left = distance; left > 0; left -= stroke) await gesture(-Math.min(stroke, left));
  await page.waitForTimeout(1500);
  for (let left = distance; left > 0; left -= stroke) await gesture(Math.min(stroke, left));
  await page.waitForTimeout(1500);
  const video = page.video();
  await ctx.close();
  const file = join(OUT, `home-${s.name}.webm`);
  renameSync(await video.path(), file);
  rmSync(tmp, { recursive: true, force: true });

  // Contact sheets: a frame every 250ms, 6 across, 36 to a sheet.
  const frames = join(OUT, `frames-${s.name}`);
  rmSync(frames, { recursive: true, force: true });
  mkdirSync(frames);
  const w = s.name === "1440" ? 360 : 195;
  execFileSync("ffmpeg", ["-loglevel", "error", "-i", file, "-vf", `fps=4,scale=${w}:-2`, join(frames, "f%04d.png")]);
  const n = readdirSync(frames).length;
  const per = 36;
  for (let i = 0; i * per < n; i++) {
    execFileSync("ffmpeg", [
      "-loglevel", "error", "-y",
      "-start_number", String(i * per + 1),
      "-i", join(frames, "f%04d.png"),
      "-frames:v", "1",
      "-vf", `tile=6x6:padding=4:color=white`,
      join(OUT, `contact-${s.name}-${String(i + 1).padStart(2, "0")}.png`),
    ]);
  }
  rmSync(frames, { recursive: true, force: true });
  console.log(`${s.name}: ${file}, ${n} frames at 250ms, ${Math.ceil(n / per)} sheets`);
}
await browser.close();
