/*
 * Contrast audit with real computed colors. Loads every route in Chrome at desktop and mobile
 * widths (preview build on :8787, or BASE), scrolls through so scroll-revealed copy is visible, and records
 * every visible text element's color against its effective background. Writes the unique pairs to
 * docs/contrast-pairs.json; docs/contrast.md summarizes them.
 *
 *   npm run preview   (in another terminal)
 *   node scripts/contrast-audit.mts
 */
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

type Sample = { fg: string; bg: string; size: number; weight: number; text: string; route: string; viewport: string };

const BASE = process.env.BASE ?? "http://localhost:8787";
const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 800 },
  { name: "mobile", width: 375, height: 812 },
];

function collect() {
  const parse = (c: string) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = "1"] = m[1].split(/[ ,/]+/).filter(Boolean);
    return { r: +r, g: +g, b: +b, a: +a };
  };
  type RGBA = NonNullable<ReturnType<typeof parse>>;
  const over = (top: RGBA, under: RGBA): RGBA => ({
    r: top.r * top.a + under.r * (1 - top.a),
    g: top.g * top.a + under.g * (1 - top.a),
    b: top.b * top.a + under.b * (1 - top.a),
    a: 1,
  });
  const hex = (c: RGBA) => "#" + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

  /** Effective background: composite every translucent layer up to the first opaque one. */
  const backgroundOf = (el: Element): string => {
    const layers: RGBA[] = [];
    for (let n: Element | null = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      // Text over a picture, video or gradient has no single background color: reviewed by hand.
      // Two background images are not pictures: the paper grain on the page (under 3% over cream,
      // measured as the cream under it) and a link's drawn underline (under the text, not behind it).
      const notPicture = n === document.body || n.classList.contains("text-link");
      // The home hero's copy sits over the video and its scrim (siblings, not parents): every line
      // of it is checked against the brightest frame by scripts/hero-contrast.mjs.
      if (n.classList.contains("vhero-copy")) return "image";
      if (cs.backgroundImage !== "none" && !notPicture) return "image";
      const c = parse(cs.backgroundColor);
      if (c && c.a > 0) {
        layers.push(c);
        if (c.a >= 1) break;
      }
    }
    let out: RGBA = { r: 255, g: 255, b: 255, a: 1 };
    for (const l of layers.reverse()) out = over(l, out);
    return hex(out);
  };

  const out: Omit<Sample, "route" | "viewport">[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set<Element>();
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    const el = t.parentElement;
    if (!el || seen.has(el) || !t.textContent?.trim()) continue;
    seen.add(el);
    if (el.closest("script,style,noscript,svg,.sr-only,.skip-link,[aria-hidden='true']")) continue;
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    let opacity = 1;
    for (let n: Element | null = el; n; n = n.parentElement) opacity *= parseFloat(getComputedStyle(n).opacity);
    if (opacity < 0.9) continue; // mid-animation; the scrolled pass catches it at rest
    const cs = getComputedStyle(el);
    const fg = parse(cs.color);
    if (!fg) continue;
    const bg = backgroundOf(el);
    const fgHex = bg === "image" || fg.a >= 1 ? hex(fg) : hex(over(fg, parse("rgb(" + bg.slice(1).match(/../g)!.map((x) => parseInt(x, 16)).join(",") + ")")!));
    out.push({ fg: fgHex, bg, size: parseFloat(cs.fontSize), weight: parseInt(cs.fontWeight, 10), text: t.textContent.trim().slice(0, 40) });
  }
  return out;
}

const lum = (h: string) => {
  const [r, g, b] = h.slice(1).match(/../g)!.map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
/** WCAG large text: 24px, or 18.66px (14pt) at 700 and up. */
const isLarge = (s: Sample) => s.size >= 24 || (s.size >= 18.66 && s.weight >= 700);

// Every page the site lists in its sitemap, plus the 404 page.
const sitemap = await (await fetch(BASE + "/sitemap.xml")).text();
const ROUTES = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/").concat("/this-page-does-not-exist");

const browser = await chromium.launch({ channel: "chrome" });
const samples: Sample[] = [];
for (const vp of VIEWPORTS) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  await context.addInitScript(() => sessionStorage.setItem("caremesa_loaded", "1"));
  const page = await context.newPage();
  for (const route of ROUTES) {
    await page.goto(BASE + route);
    await page.waitForTimeout(400);
    for (const s of await page.evaluate(collect)) samples.push({ ...s, route, viewport: vp.name });
    // Walk down in steps, sampling at each stop (the figure layer may have moved words and buttons on the way).
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += vp.height * 0.6) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(250);
      for (const s of await page.evaluate(collect)) samples.push({ ...s, route, viewport: vp.name });
    }
  }
  await context.close();
}
await browser.close();

type Pair = { fg: string; bg: string; large: boolean; ratio: number; pass: boolean; count: number; examples: string[]; routes: string[] };
const pairs = new Map<string, Pair>();
for (const s of samples) {
  const large = isLarge(s);
  const key = `${s.fg}|${s.bg}|${large}`;
  const r = s.bg === "image" ? NaN : ratio(s.fg, s.bg);
  const p = pairs.get(key) ?? { fg: s.fg, bg: s.bg, large, ratio: Math.round(r * 100) / 100, pass: s.bg === "image" ? false : r >= (large ? 3 : 4.5), count: 0, examples: [], routes: [] };
  p.count++;
  if (p.examples.length < 3 && !p.examples.includes(s.text)) p.examples.push(s.text);
  if (p.routes.length < 3 && !p.routes.includes(s.route)) p.routes.push(s.route);
  pairs.set(key, p);
}
const list = [...pairs.values()].sort((a, b) => Number(a.pass) - Number(b.pass) || a.ratio - b.ratio);
writeFileSync("docs/contrast-pairs.json", JSON.stringify(list, null, 2) + "\n");
console.log(`${samples.length} samples, ${list.length} unique pairs, ${list.filter((p) => !p.pass && p.bg !== "image").length} failing, ${list.filter((p) => p.bg === "image").length} over images`);
for (const p of list) console.log(`${p.pass ? "pass" : p.bg === "image" ? "img " : "FAIL"}  ${p.fg} on ${p.bg}  ${String(p.ratio).padEnd(6)} ${p.large ? "large" : "normal"}  x${p.count}  "${p.examples[0]}"  ${p.routes[0]}`);
