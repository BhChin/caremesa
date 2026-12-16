/*
 * Checks for the home hero's hand-off, at 1440 x 900 unless noted:
 *   shots     the settled window on each of the five shots (the video seeked to the middle of each)
 *   keyboard  Tab reaches the pause button in the settled state, it is on screen, on top, and toggles
 *   axe       home, settled, WCAG 2.2 AA rules
 *   frames    requestAnimationFrame intervals while scrubbing slowly through the pin (no video recording)
 *   overlap   the caregiver's box against the hero copy, the headline and the marker, sampled through the pin
 *
 *   npx next start -p 3100   (or any server; BASE to point elsewhere)
 *   node scripts/handoff-checks.mjs [folder]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { AxeBuilder } from "@axe-core/playwright";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3100";
const OUT = process.argv[2] ?? "docs/hero-window/checks";
mkdirSync(OUT, { recursive: true });
const MIDS = [1.4, 4.3, 7.4, 10.5, 13.5];
const out = {};

const browser = await chromium.launch({ channel: "chrome" });
const open = async (vp = { width: 1440, height: 900 }) => {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => {
    sessionStorage.setItem("caremesa_loaded", "1");
    localStorage.setItem("cm_consent", "essential");
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: "load" });
  await page.waitForTimeout(2500);
  return { ctx, page };
};
const settle = (page) =>
  page.evaluate(async () => {
    window.scrollTo(0, document.querySelector(".vhero-stage").offsetHeight);
    await new Promise((r) => setTimeout(r, 1500));
  });

// Shots: settled, video paused on each shot's middle.
{
  const { ctx, page } = await open();
  await settle(page);
  out.shots = [];
  for (const [i, t] of MIDS.entries()) {
    await page.evaluate(async (t) => {
      const v = document.querySelector("video.vhero-fill");
      v.pause();
      v.currentTime = t;
      await new Promise((r) => v.addEventListener("seeked", r, { once: true }));
      v.dataset.shot = String([2.83, 5.71, 9.0, 11.96].filter((c) => t >= c).length + 1);
      await new Promise((r) => setTimeout(r, 300));
    }, t);
    const box = await page.locator(".handoff-slot").boundingBox();
    const file = `${OUT}/settled-shot-${i + 1}.png`;
    await page.screenshot({ path: file, clip: { x: box.x - 140, y: box.y - 20, width: box.width + 200, height: box.height + 110 } });
    out.shots.push(file);
  }
  await ctx.close();
}

// Keyboard, overlap and axe, settled.
{
  const { ctx, page } = await open();
  await settle(page);
  // From the first link after the hero (in the partnership section), Shift+Tab back to the pause button.
  await page.locator("#how-caremesa-works a").first().focus();
  await settle(page);
  let found = false;
  for (let i = 0; i < 6 && !found; i++) {
    await page.keyboard.press("Shift+Tab");
    found = await page.evaluate(() => document.activeElement?.classList.contains("vhero-pause"));
  }
  await page.waitForTimeout(600);
  const k = await page.evaluate(() => {
    const b = document.activeElement;
    const r = b.getBoundingClientRect();
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { focused: b.classList.contains("vhero-pause"), label: b.getAttribute("aria-label"), onScreen: r.top >= 0 && r.bottom <= innerHeight, onTop: b.contains(top), focusVisible: b.matches(":focus-visible"), scrollY, settledAt: document.querySelector(".vhero-stage").offsetHeight };
  });
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  k.afterEnter = await page.evaluate(() => ({ label: document.activeElement.getAttribute("aria-label"), paused: document.querySelector("video.vhero-fill").paused, scrollY }));
  await page.keyboard.press("Enter");
  await page.screenshot({ path: `${OUT}/keyboard-pause-focused.png` });
  out.keyboard = k;
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  out.axe = { violations: axe.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target.join(" ")) })) };
  await ctx.close();
}

// Overlap: sampled through the pin.
{
  const { ctx, page } = await open();
  out.overlap = await page.evaluate(async () => {
    const S = document.querySelector(".vhero-stage").offsetHeight;
    const hits = [];
    const box = (el) => el.getBoundingClientRect();
    const seen = (el) => { for (let n = el; n && n !== document.body; n = n.parentElement) if (+getComputedStyle(n).opacity < 0.02) return false; return true; };
    const meet = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    for (let p = 0; p <= 1.0001; p += 0.01) {
      window.scrollTo(0, Math.round(p * S));
      await new Promise((r) => setTimeout(r, 120));
      const fb = document.querySelector(".vhero-figbox");
      if (+getComputedStyle(fb).opacity < 0.02) continue;
      // The figure's drawn parts only (its svg box is larger than she is).
      const g = fb.querySelector("[data-live]");
      if (!g) continue;
      const f = g.getBoundingClientRect();
      const behind = getComputedStyle(fb).zIndex === "0";
      const texts = [...document.querySelectorAll(".vhero-copy > *, [data-handoff-text] > *")].filter(seen);
      for (const t of texts) if (meet(f, box(t))) hits.push({ p: +p.toFixed(2), with: t.className || t.tagName });
      for (const sel of [".vhero-day-caption", ".vhero-day-marks", ".vhero-pause"]) {
        const el = document.querySelector(sel);
        if (el && !behind && meet(f, box(el))) hits.push({ p: +p.toFixed(2), with: sel });
      }
    }
    return { samples: 101, hits };
  });
  await ctx.close();
}

// Frames while scrubbing: real wheel input, slow, through the pin and back.
{
  const { ctx, page } = await open();
  const cdp = await ctx.newCDPSession(page);
  const S = await page.evaluate(() => document.querySelector(".vhero-stage").offsetHeight);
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
  for (const dy of [-(S + 100), S + 100]) {
    await cdp.send("Input.synthesizeScrollGesture", { x: 720, y: 450, yDistance: dy, speed: 400, gestureSourceType: "mouse", preventFling: true });
    await page.waitForTimeout(1200);
  }
  const f = await page.evaluate(() => {
    window.__rec = false;
    return window.__f;
  });
  const inside = f.filter(([, y]) => y > 0 && y < S).map((x) => x[0]).sort((a, b) => a - b);
  out.frames = { framesInPin: inside.length, longestMs: +Math.max(...inside).toFixed(1), p99Ms: +inside[Math.floor(inside.length * 0.99)].toFixed(1), over20ms: inside.filter((x) => x > 20).length };
  await ctx.close();
}

writeFileSync(`${OUT}/checks.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
