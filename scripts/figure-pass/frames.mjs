/*
 * Figure pass: slow-scroll recordings of every live caregiver on home, with per-frame numbers.
 *
 *   node scripts/figure-pass/frames.mjs <out folder>      (BASE defaults to http://localhost:3001)
 *
 * For each size (1440 x 900, 390 x 844) and each scene (hero hand-off, How it works path, the contact
 * card, the cost band when it exists) it scrolls through the scene in real wheel ticks (100px, every
 * 140ms, so Lenis runs as for a visitor), saves a JPEG of the screen after every tick (at least 30),
 * and logs every animation frame: each visible figure's head position on screen, its feet, and a pose
 * vector (the numbers in its part paths, in figure units). Then the same scroll back up.
 * Writes <out>/<size>-<scene>-NN.jpg and <out>/log-<size>-<scene>.json, and prints a summary:
 * the biggest frame-to-frame change of position (as a share of the figure's travel) and of pose.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3001";
const OUT = process.argv[2] ?? "docs/screenshots/figure/before";
const ONLY = process.env.SCENES?.split(",");
const SIZES_ONLY = process.env.SIZES?.split(",");
const TICK = Number(process.env.TICK ?? 100);
const EVERY = Number(process.env.EVERY ?? 140);
mkdirSync(OUT, { recursive: true });

const SIZES = [
  { name: "1440", viewport: { width: 1440, height: 900 } },
  { name: "390", viewport: { width: 390, height: 844 } },
].filter((s) => !SIZES_ONLY || SIZES_ONLY.includes(s.name));

/** Scroll range [from, to] for a scene, in page px, or null where it does not exist. */
const RANGES = {
  hero: () => {
    const hero = document.getElementById("hero");
    const stage = document.querySelector(".vhero-stage");
    if (!document.documentElement.classList.contains("cm-handoff")) return [0, Math.min(hero.offsetHeight, 1200)];
    return [0, hero.offsetHeight - stage.offsetHeight + 200];
  },
  path: () => {
    const el = document.querySelector("#how-it-works [data-fig-range]");
    if (!el) return null;
    const [a, b] = el.dataset.figRange.split(",").map(Number);
    return [Math.max(0, a - 100), b + 200];
  },
  card: () => {
    const el = document.querySelector("#start [data-fig-range]");
    if (!el) return null;
    const [a, b] = el.dataset.figRange.split(",").map(Number);
    return [Math.max(0, a - 100), Math.min(b + 200, document.documentElement.scrollHeight - innerHeight)];
  },
  cost: () => {
    const el = document.querySelector("#cost [data-fig-range]");
    if (!el) return null;
    const [a, b] = el.dataset.figRange.split(",").map(Number);
    return [Math.max(0, a - 100), b + 200];
  },
};
const scenes = Object.keys(RANGES).filter((k) => !ONLY || ONLY.includes(k));

/** Installed in the page: logs every figure on every animation frame. */
function sampler() {
  const nums = (s) => (s.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
  const figs = () => {
    const out = [];
    // The hero's figure (pins.ts draws a live group into it), and the figure layer's.
    document.querySelectorAll("svg.vhero-fig, .figure-layer > g, [data-fig-live]").forEach((root, i) => {
      const cs = getComputedStyle(root);
      if (cs.display === "none" || cs.visibility === "hidden") return;
      const host = root.closest(".vhero-figbox");
      if (host && getComputedStyle(host).display === "none") return;
      const head = [...root.querySelectorAll("circle[r='42']")].find((c) => c.getBoundingClientRect().width > 0);
      if (!head) return;
      const hr = head.getBoundingClientRect();
      const paths = [...root.querySelectorAll("path")].filter((p) => !p.closest("[data-still]") || getComputedStyle(p.closest("[data-still]")).display !== "none");
      // The joints (24 numbers, figure units) where the view publishes them (window.__figProbe); else
      // the numbers in its part paths, whose count changes as the brush drops folds.
      const probe = root.querySelector("[data-pose]") ?? (root.dataset?.pose ? root : null);
      const pose = probe ? probe.dataset.pose.split(",").map(Number) : paths.flatMap((p) => nums(p.getAttribute("d") ?? "")).concat([+head.getAttribute("cx"), +head.getAttribute("cy")]);
      const all = root.getBoundingClientRect();
      let op = 1;
      for (let e = root; e && e !== document.body; e = e.parentElement) op *= +getComputedStyle(e).opacity;
      out.push({ id: root.dataset.figOf ?? root.className.baseVal ?? `f${i}`, hx: hr.x + hr.width / 2, hy: hr.y + hr.height / 2, r: hr.width / 2, bottom: all.bottom, left: all.left, right: all.right, op, pose });
    });
    return out;
  };
  window.__log = [];
  window.__rec = true;
  const tick = (t) => {
    if (!window.__rec) return;
    window.__log.push({ t, y: scrollY, figs: figs() });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function analyse(log) {
  // Per figure id: the largest per-frame change in head position (px and share of total travel) and in pose.
  const by = {};
  log.forEach((f, i) => {
    for (const g of f.figs) {
      (by[g.id] ??= []).push({ i, t: f.t, ...g });
    }
  });
  const res = {};
  for (const [id, arr] of Object.entries(by)) {
    const vis = arr.filter((a) => a.op > 0.05);
    if (vis.length < 3) continue;
    const xs = vis.map((a) => a.hx);
    const ys = vis.map((a) => a.hy);
    // Travel in the figure's own frame: how far it moves relative to the page (scroll subtracted).
    const px = vis.map((a) => a.hx);
    const py = vis.map((a) => a.hy + log[a.i].y);
    let travel = 0;
    for (let k = 1; k < vis.length; k++) travel += Math.hypot(px[k] - px[k - 1], py[k] - py[k - 1]);
    let maxStep = 0;
    let maxPose = 0;
    let maxPoseUnits = 0;
    const steps = [];
    for (let k = 1; k < vis.length; k++) {
      if (vis[k].i !== vis[k - 1].i + 1) continue;
      const d = Math.hypot(px[k] - px[k - 1], py[k] - py[k - 1]);
      steps.push(d);
      maxStep = Math.max(maxStep, d);
      const a = vis[k].pose;
      const b = vis[k - 1].pose;
      if (a.length === b.length) {
        let m = 0;
        for (let j = 0; j < a.length; j++) m = Math.max(m, Math.abs(a[j] - b[j]));
        maxPoseUnits = Math.max(maxPoseUnits, m);
      } else maxPose++;
    }
    steps.sort((a, b) => a - b);
    res[id] = {
      frames: vis.length,
      travelPx: +travel.toFixed(1),
      maxStepPx: +maxStep.toFixed(2),
      maxStepShare: travel ? +(maxStep / travel).toFixed(4) : 0,
      medianStepPx: +(steps[Math.floor(steps.length / 2)] ?? 0).toFixed(2),
      p95StepPx: +(steps[Math.floor(steps.length * 0.95)] ?? 0).toFixed(2),
      maxPoseChangeUnits: +maxPoseUnits.toFixed(2),
      shapeChanges: maxPose,
      minOpacity: +Math.min(...arr.map((a) => a.op)).toFixed(3),
      fadeDips: arr.filter((a, k) => k && a.op < arr[k - 1].op - 0.05).length,
      xRange: [Math.min(...xs).toFixed(0), Math.max(...xs).toFixed(0)],
      yRange: [Math.min(...ys).toFixed(0), Math.max(...ys).toFixed(0)],
    };
  }
  return res;
}

const browser = await chromium.launch({ channel: "chrome" });
const summary = {};
for (const s of SIZES) {
  const ctx = await browser.newContext({ viewport: s.viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => {
    sessionStorage.setItem("caremesa_loaded", "1");
    localStorage.setItem("cm_consent", "essential");
    window.__figProbe = true;
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`${BASE}/`, { waitUntil: "load" });
  await page.waitForTimeout(2500);
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await page.mouse.move(s.viewport.width / 2, s.viewport.height / 2);
  for (const sc of scenes) {
    const range = await page.evaluate(`(${RANGES[sc]})()`);
    if (!range) {
      summary[`${s.name}-${sc}`] = "not on this page / size";
      continue;
    }
    const [from, to] = range;
    // Start a screen before the range: a jump lands with whatever is on screen settled (scroll-clock.ts),
    // so the jump must land where the scene is still off screen, and real wheel ticks bring it in.
    const lead = from > 0 ? s.viewport.height : 0;
    await page.evaluate((y) => window.scrollTo(0, y), Math.max(0, from - lead));
    await page.waitForTimeout(1200);
    for (let i = 0; i < Math.ceil(lead / TICK); i++) {
      await page.mouse.wheel(0, TICK);
      await page.waitForTimeout(EVERY);
    }
    // Land without easing: Lenis follows the native scroll position.
    await page.waitForTimeout(1200);
    await page.evaluate(`(${sampler})()`);
    let n = 0;
    // At least 30 pictures: small scenes get smaller ticks (never under 20px), a picture every k ticks.
    const tick = Math.max(20, Math.min(TICK, Math.floor((to - from) / 36)));
    const ticks = Math.ceil((to - from) / tick);
    const every = Math.max(1, Math.floor(ticks / 36));
    const shoot = async () => page.screenshot({ path: join(OUT, `${s.name}-${sc}-${String(++n).padStart(2, "0")}.jpg`), type: "jpeg", quality: 70 });
    for (let i = 0; i < ticks; i++) {
      await page.mouse.wheel(0, tick);
      await page.waitForTimeout(EVERY);
      if (i % every === 0) await shoot();
    }
    await page.waitForTimeout(1200);
    await shoot();
    const down = await page.evaluate(() => {
      window.__rec = false;
      return window.__log;
    });
    // And back up.
    await page.evaluate(`(${sampler})()`);
    for (let i = 0; i < ticks; i++) {
      await page.mouse.wheel(0, -tick);
      await page.waitForTimeout(EVERY);
    }
    await page.waitForTimeout(1200);
    const up = await page.evaluate(() => {
      window.__rec = false;
      return window.__log;
    });
    writeFileSync(join(OUT, `log-${s.name}-${sc}.json`), JSON.stringify({ range, down, up }));
    summary[`${s.name}-${sc}`] = { range, tick, pictures: n, down: analyse(down), up: analyse(up) };
  }
  summary[`${s.name}-errors`] = errors;
  await ctx.close();
}
writeFileSync(join(OUT, "summary.json"), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
await browser.close();
