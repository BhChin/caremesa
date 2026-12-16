/*
 * Home hero: every line of the copy sits over the video, behind the scrim. This loads the real page,
 * holds the real video on one frame from each of its five shots, hides the copy, finds the brightest
 * pixel behind each text element (headline words, lede, the phone link, the day-of-care caption) and checks
 * the text color against it: 4.5:1 for normal text, 3:1 for the display headline (large text). At
 * 1440 x 900 and 390 x 844. Request care sits on its own orange fill, so its label is checked against
 * that. The pause button needs its label at 4.5:1 on its own fill, and its edge at 3:1 against the
 * video around it: the cream ring or the deep fill, whichever stands out more, at the weakest pixel.
 *
 * Run against the preview:  node scripts/hero-contrast.mjs  (BASE=http://localhost:8787 by default)
 * DENSE=1 checks a frame every quarter second instead, and reports the worst of each shot.
 * Screenshots of each shot go to test-results/hero/. Re-run when the footage or the scrim changes.
 * SCRIM_CSS="..." adds CSS to the page first, to try a scrim without editing the site.
 */
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:8787";
const DENSE = !!process.env.DENSE;
/** SIZES=768x1024,1920x1080 checks other windows. */
const SIZES = (process.env.SIZES ?? "1440x900,390x844").split(",").map((s) => s.split("x").map(Number)).map(([w, h]) => ({ w, h }));
/** The edit: five shots, hard cuts between them (components/home/HeroDay.tsx has the same cuts and captions). */
const SHOTS = [
  { name: "1 curtains", from: 0, to: 2.83, at: 1.4, caption: "Morning light" },
  { name: "2 tea", from: 2.83, to: 5.71, at: 4.3, caption: "Morning tea" },
  { name: "3 orange", from: 5.71, to: 9.0, at: 7.3, caption: "A shared orange" },
  { name: "4 walking", from: 9.0, to: 11.96, at: 10.5, caption: "An afternoon walk" },
  { name: "5 blanket", from: 11.96, to: 15.04, at: 13.5, caption: "Evening" },
];
const lum = (r, g, b) => [r, g, b].map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const rgb = (s) => s.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);

mkdirSync("test-results/hero", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const reader = await browser.newPage();
let fail = false;
const rows = [];

/** Luminance of the brightest pixel in `box`, and the weakest edge contrast for a ring/fill pair. */
const read = (png, boxes) =>
  reader.evaluate(
    async ({ b64, boxes }) => {
      const img = new Image();
      img.src = "data:image/png;base64," + b64;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return boxes.map((b) => {
        const d = ctx.getImageData(Math.floor(b.x), Math.floor(b.y), Math.ceil(b.width), Math.ceil(b.height)).data;
        const all = [];
        for (let i = 0; i < d.length; i += 4) all.push(0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]));
        return b.all ? all : all.reduce((a, v) => Math.max(a, v), 0);
      });
    },
    { b64: png.toString("base64"), boxes },
  );

for (const vp of SIZES) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1 });
  await page.addInitScript(() => {
    sessionStorage.setItem("caremesa_loaded", "1");
    localStorage.setItem("cm_consent", "essential");
  });
  await page.goto(`${BASE}/`);
  if (process.env.SCRIM_CSS) await page.addStyleTag({ content: process.env.SCRIM_CSS });
  await page.waitForFunction(() => document.querySelector(".vhero-media video")?.currentTime > 0.1, null, { timeout: 20_000 });
  await page.waitForTimeout(2000); // the entrance
  const { targets, pause, primary } = await page.evaluate(() => {
    const box = (el) => {
      const r = el.getBoundingClientRect();
      const x = Math.max(0, r.x);
      return { x, y: r.y, width: Math.min(innerWidth, r.right) - x, height: r.height };
    };
    const pick = [
      ...[...document.querySelectorAll("#hero-title [data-enter]")].map((e) => [e.textContent.trim(), e, true]),
      ["lede", document.querySelector(".vhero-lede"), false],
      ["call link", document.querySelector(".vhero-call"), false],
      ...(document.querySelector(".vhero-day-caption")?.offsetWidth ? [["day caption", document.querySelector(".vhero-day-caption [data-on]"), false]] : []),
    ];
    const fill = (el) => ({ fg: getComputedStyle(el).color, bg: getComputedStyle(el).backgroundColor, ring: getComputedStyle(el).borderTopColor, box: box(el) });
    return {
      targets: pick.map(([name, el, large]) => ({ name, need: large ? 3 : 4.5, color: getComputedStyle(el).color, box: box(el) })),
      pause: fill(document.querySelector(".vhero-pause")),
      primary: fill(document.querySelector(".vhero-actions .btn")),
    };
  });

  for (const shot of SHOTS) {
    const times = DENSE ? Array.from({ length: Math.floor((shot.to - shot.from) / 0.25) }, (_, i) => shot.from + 0.08 + i * 0.25) : [shot.at];
    const worst = Object.fromEntries([...targets.map((t) => t.name), "pause edge"].map((n) => [n, 99]));
    for (const at of times) {
      await page.evaluate(async (at) => {
        const v = document.querySelector(".vhero-media video");
        v.pause();
        await new Promise((r) => {
          v.requestVideoFrameCallback(() => requestAnimationFrame(() => requestAnimationFrame(r)));
          v.currentTime = at;
        });
      }, at);
      // The day-of-care marker slides its disc and crossfades its caption over 300ms.
      await page.waitForTimeout(350);
      const caption = targets.find((t) => t.name === "day caption");
      if (caption) {
        // Measure the caption now on screen, and check it names this shot.
        const now = await page.evaluate(() => {
          const el = document.querySelector(".vhero-day-caption [data-on]");
          const r = el.getBoundingClientRect();
          return { text: el.textContent, box: { x: r.x, y: r.y, width: r.width, height: r.height } };
        });
        caption.box = now.box;
        if (now.text !== shot.caption) {
          fail = true;
          rows.push(`${vp.w}x${vp.h} ${shot.name.padEnd(11)} marker shows "${now.text}" at ${at}s FAIL`);
        }
      }
      if (!DENSE) await page.screenshot({ path: `test-results/hero/shot-${shot.name[0]}-${vp.w}.png` });
      // The caption keeps its text-shadow (the text itself transparent): that halo is part of its background.
      const hide = await page.addStyleTag({ content: ".vhero-copy,.vhero-pause,.vhero-day-marks,.site-header,.mobile-bar{visibility:hidden!important}.vhero-day-caption{color:transparent!important}" });
      const png = await page.screenshot();
      await hide.evaluate((s) => s.remove());
      const p = pause.box;
      const around = { x: p.x - 4, y: p.y - 4, width: p.width + 8, height: p.height + 8, all: true };
      const light = await read(png, [...targets.map((t) => t.box), around]);
      targets.forEach((t, i) => (worst[t.name] = Math.min(worst[t.name], ratio(lum(...rgb(t.color)), light[i]))));
      const [ring, fill] = [lum(...rgb(pause.ring)), lum(...rgb(pause.bg))];
      for (const l of light.at(-1)) worst["pause edge"] = Math.min(worst["pause edge"], Math.max(ratio(ring, l), ratio(fill, l)));
    }
    for (const t of [...targets, { name: "pause edge", need: 3 }]) {
      const ok = worst[t.name] >= t.need;
      // The day-of-care caption is decorative (aria-hidden): reported, but it does not fail the audit.
      const info = t.name === "day caption";
      if (!ok && !info) fail = true;
      rows.push(`${vp.w}x${vp.h} ${shot.name.padEnd(11)} ${t.name.padEnd(12)} ${worst[t.name].toFixed(2)}:1 (needs ${t.need}) ${ok ? "pass" : info ? "below (decorative)" : "FAIL"}`);
    }
  }
  for (const [name, b] of [["Request care", primary], ["pause label", pause]]) {
    const r = ratio(lum(...rgb(b.fg)), lum(...rgb(b.bg)));
    if (r < 4.5) fail = true;
    rows.push(`${vp.w}x${vp.h} ${"own fill".padEnd(11)} ${name.padEnd(12)} ${r.toFixed(2)}:1 (needs 4.5) ${r >= 4.5 ? "pass" : "FAIL"}`);
  }
  await page.close();
}
await browser.close();
console.log(rows.join("\n"));
process.exit(fail ? 1 : 0);
