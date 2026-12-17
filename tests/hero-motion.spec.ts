import { expect, test, type Page, type Route } from "@playwright/test";
import { HERO_MEDIA_BASE } from "../lib/site";

/*
 * The home hero (full-bleed video, one clear action, the day-of-care marker) and the scroll motions (components/motion/ScrollMotion.tsx):
 * headline lines and the written word, rises, the embrace and the brush underline. Scroll is their clock:
 * data-bm-p mirrors how far each entrance is drawn, and there is no attribute and no inline style once it is
 * complete, with motion off, or without JavaScript.
 */

async function fresh(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem("caremesa_loaded", "1");
    localStorage.setItem("cm_consent", "essential");
  });
}

/** Scroll like a visitor (with wheel input), in steps, and let the easing finish. */
async function scrollTo(page: Page, to: number) {
  await page.evaluate(async (to) => {
    const end = Math.max(0, Math.min(to, document.documentElement.scrollHeight - innerHeight));
    while (Math.abs(scrollY - end) > 1) {
      window.dispatchEvent(new WheelEvent("wheel", { deltaY: 0 }));
      window.scrollTo({ top: scrollY + Math.sign(end - scrollY) * Math.min(60, Math.abs(end - scrollY)), behavior: "instant" });
      await new Promise((r) => setTimeout(r, 16));
    }
    await new Promise((r) => setTimeout(r, 900));
  }, to);
}

test("hero: full bleed to the bottom of the screen (600px at least; 80vh on phones), copy in the left 42% (headline 52%), two actions, trust row right after the hand-off", async ({ page }, info) => {
  await fresh(page);
  const desktop = info.project.name === "desktop";
  if (desktop) await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForTimeout(2500);
  const m = await page.evaluate(() => {
    const f = document.querySelector(".vhero-frame")!.getBoundingClientRect();
    const right = Math.max(...[...document.querySelectorAll(".vhero-title, .vhero-lede, .vhero-actions")].map((e) => e.getBoundingClientRect().right));
    const range = document.createRange();
    range.selectNodeContents(document.querySelector(".vhero-lede")!);
    const ledeLines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
    // The trust facts come directly after the partnership's opening, the hand-off's other half.
    const trustAfterHandoff = !!document.querySelector(".handoff-intro + .partners-trust #trust");
    return { top: f.top, left: f.left, width: f.width, h: f.height, vw: document.documentElement.clientWidth, vh: innerHeight, trustAfterHandoff, right, ledeLines };
  });
  expect(m.top).toBe(0);
  expect(m.left).toBe(0);
  expect(m.width).toBe(m.vw);
  const want = desktop ? Math.max(600, Math.round(m.vh)) : Math.round(m.vh * 0.8);
  expect(Math.abs(m.h - want)).toBeLessThanOrEqual(1);
  expect(m.trustAfterHandoff).toBe(true);
  if (desktop) {
    // The lede and the actions stop at 42% of the hero's width, the headline at 52%; the lede is one sentence in two lines.
    expect(m.right).toBeLessThanOrEqual(m.width * 0.52 + 0.5);
    expect(m.ledeLines).toBeLessThanOrEqual(2);
  }
  // One button, and the phone number as a link beside it. No service pills in the hero.
  const actions = page.locator("#hero .vhero-actions > *");
  await expect(actions).toHaveCount(2);
  await expect(actions.nth(0)).toHaveText("Request care");
  await expect(actions.nth(0)).toHaveAttribute("href", "/request");
  await expect(actions.nth(1)).toHaveText("or call 858-888-9632");
  await expect(actions.nth(1)).toHaveAttribute("href", /^tel:/);
  await expect(page.locator("#hero .vhero-actions .btn")).toHaveCount(1);
  await expect(page.locator("#hero [aria-pressed]")).toHaveCount(0);
  await expect(page.locator(".vhero-lede")).toHaveText("You tell us what you need, we suggest caregivers who fit, and you choose who comes to your home.");
});

test("hero entrance: film first for 900ms, then the copy; transform and opacity only, done within 2.2s of the hand-off", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "one size is enough");
  for (const repeat of [false, true]) {
    await page.addInitScript((repeat) => {
      localStorage.setItem("cm_consent", "essential");
      if (repeat) sessionStorage.setItem("caremesa_loaded", "1");
      const w = window as unknown as { __hero: { start: number; last: number; firstLine: number; props: Set<string> } };
      w.__hero = { start: -1, last: 0, firstLine: -1, props: new Set() };
      const tick = () => {
        const pre = document.querySelector(".cm-preloader");
        const h = w.__hero;
        if (h.start < 0 && document.querySelector("#hero") && (!pre || pre.hasAttribute("data-entered"))) h.start = performance.now();
        for (const e of document.querySelectorAll<HTMLElement>("#hero [data-enter]")) {
          for (let i = 0; i < e.style.length; i++) h.props.add(e.style[i]);
          if (e.style.length && h.start >= 0) h.last = performance.now() - h.start;
        }
        // When the first headline line starts to come out of its mask.
        const line = document.querySelector<HTMLElement>('#hero [data-enter="line"]');
        if (line && h.start >= 0 && h.firstLine < 0) {
          const y = new DOMMatrix(getComputedStyle(line).transform).m42;
          if (y < line.offsetHeight * 1.35) h.firstLine = performance.now() - h.start;
        }
        if (performance.now() < 9000) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, repeat);
    await page.goto("/");
    await page.waitForTimeout(7000);
    const r = await page.evaluate(() => {
      const h = (window as unknown as { __hero: { start: number; last: number; firstLine: number; props: Set<string> } }).__hero;
      return { start: h.start, last: h.last, firstLine: h.firstLine, props: [...h.props] };
    });
    expect(r.start, `repeat ${repeat}`).toBeGreaterThan(0);
    // The film plays unobstructed for 900ms before the first line moves.
    expect(r.firstLine, `repeat ${repeat}`).toBeGreaterThan(850);
    expect(r.last, `repeat ${repeat}`).toBeGreaterThan(1500);
    expect(r.last, `repeat ${repeat}`).toBeLessThan(2200);
    // Transform and opacity only.
    expect(r.props.filter((p) => !["transform", "opacity", "translate", "rotate", "scale", "will-change"].includes(p))).toEqual([]);
  }
});

test("hero entrance: keyboard focus shows the copy at once", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "one size is enough");
  await fresh(page);
  await page.goto("/");
  await page.locator(".vhero-actions .btn").focus();
  // (The button's own 200ms hover transition may still be easing its last pixels.)
  await page.waitForTimeout(250);
  const held = await page.locator('#hero [data-enter="line"], #hero [data-enter="lede"], #hero [data-enter="after"]').evaluateAll((els) =>
    els.filter((e) => {
      const cs = getComputedStyle(e);
      return cs.opacity !== "1" || (cs.transform !== "none" && new DOMMatrix(cs.transform).m42 !== 0);
    }).length,
  );
  expect(held).toBe(0);
});

test("day of care: the marker follows the video's shots, decorative, with a pause button", async ({ page }, info) => {
  await fresh(page);
  await page.goto("/");
  const video = page.locator(".vhero-media video");
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 15_000 }).toBeGreaterThan(0);
  const day = page.locator(".vhero-day");
  await expect(day.locator(".vhero-day-marks > i")).toHaveCount(5);
  await expect(day.locator(".vhero-day-marks")).toHaveAttribute("aria-hidden", "true");
  await expect(day.locator(".vhero-day-caption")).toHaveAttribute("aria-hidden", "true");
  const phone = info.project.name === "mobile";
  await expect(day.locator(".vhero-day-caption")).toBeVisible({ visible: !phone });
  const names = ["Morning light", "Morning tea", "A shared orange", "An afternoon walk", "Evening"];
  for (const [i, at] of [1.4, 4.3, 7.3, 10.5, 13.5].entries()) {
    await video.evaluate(async (v: HTMLVideoElement, at) => {
      v.pause();
      await new Promise((r) => {
        v.addEventListener("seeked", r, { once: true });
        v.currentTime = at;
      });
    }, at);
    await expect(day.locator(".vhero-day-marks")).toHaveAttribute("data-shot", String(i + 1));
    await expect(day.locator(".vhero-day-caption [data-on]")).toHaveText(names[i]);
  }
  // One icon-only control, named for what it does.
  await page.getByRole("button", { name: "Pause video" }).click();
  await page.getByRole("button", { name: "Play video" }).click();
  await expect(page.getByRole("button", { name: "Pause video" })).toBeVisible();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
});

/** The hero files this page asks for, in order. The videos are answered by `video`. */
async function heroRequests(page: Page, video?: (route: Route) => unknown) {
  const files: string[] = [];
  page.on("request", (r) => r.url().startsWith(HERO_MEDIA_BASE) && files.push(r.url().slice(HERO_MEDIA_BASE.length + 1)));
  if (video) await page.route(/\/hero-(mobile|desktop)\.(webm|mp4)$/, video);
  return files;
}

test("hero media: one set only, the poster first and the video after load, held through a resize", async ({ page }, info) => {
  await fresh(page);
  const files = await heroRequests(page);
  const set = info.project.name === "mobile" ? "mobile" : "desktop";
  await page.goto("/");
  await expect.poll(() => page.locator(".vhero-media video").evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 15_000 }).toBeGreaterThan(0);
  await page.setViewportSize(set === "mobile" ? { width: 1100, height: 800 } : { width: 400, height: 800 });
  await page.waitForTimeout(800);
  expect([...new Set(files)]).toEqual([`hero-${set}.jpg`, `hero-${set}.webm`]);
});

for (const mode of ["reduced motion", "paused animations"] as const) {
  test(`hero media: ${mode} never requests the video`, async ({ page }) => {
    await fresh(page);
    const files = await heroRequests(page);
    if (mode === "reduced motion") await page.emulateMedia({ reducedMotion: "reduce" });
    else await page.addInitScript(() => localStorage.setItem("cm_motion", "paused"));
    await page.goto("/");
    await page.waitForTimeout(2000);
    expect(files.filter((f) => !f.endsWith(".jpg"))).toEqual([]);
    await expect(page.locator(".vhero-media img")).toBeVisible();
    await expect(page.getByRole("button", { name: /video/ })).toBeHidden();
    await expect(page.locator(".vhero-day > *")).toHaveCount(0);
    // The copy is simply in place.
    expect(await page.locator("#hero [data-enter]").evaluateAll((els) => els.filter((e) => getComputedStyle(e).transform !== "none").length)).toBe(0);
  });
}

test("hero media: a failed WebM falls back to MP4", async ({ page }) => {
  await fresh(page);
  const files = await heroRequests(page, (r) => (r.request().url().endsWith(".webm") ? r.fulfill({ status: 404 }) : r.continue()));
  await page.goto("/");
  await expect.poll(() => files.some((f) => f.endsWith(".mp4"))).toBe(true);
  await expect(page.locator(".vhero-media video")).toHaveCount(1);
});

for (const [name, answer] of [
  ["fails", (r: Route) => r.abort()],
  ["stalls for 8 seconds", () => {}],
] as const) {
  test(`hero media: a video that ${name} leaves the poster, for good`, async ({ page }) => {
    await fresh(page);
    const files = await heroRequests(page, answer);
    await page.goto("/");
    await expect(page.locator(".vhero-media video")).toHaveCount(0, { timeout: 12_000 });
    await expect(page.locator(".vhero-media img")).toBeVisible();
    await expect(page.getByRole("button", { name: /video/ })).toBeHidden();
    await expect(page.locator(".vhero-day > *")).toHaveCount(0);
    const n = files.length;
    await page.waitForTimeout(1500);
    expect(files.length).toBe(n);
  });
}

test("scroll entrances follow the scroll both ways, never touch the hero's copy, and leave nothing behind", async ({ page }) => {
  await fresh(page);
  await page.goto("/");
  await page.waitForTimeout(1200);
  await expect(page.locator("#hero .vhero-copy [data-bm-p], #hero-title[data-bm-p]")).toHaveCount(0);
  const before = await page.locator("[data-bm-p]").count();
  // Headlines, rises, the underline and the trust facts (the services cards move with their track, the
  // steps come in along their path instead; the partnership points are plain rises).
  expect(before).toBeGreaterThanOrEqual(10);
  await scrollTo(page, 1e6);
  await expect(page.locator("[data-bm-p]")).toHaveCount(0);
  const styled = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("main .display em, .split-inner, [data-bm], [data-bm=rise] > *, .embrace-arc, .brush-u-stroke, .trust-row > li")]
      .filter((e) => !e.closest("#hero .vhero-copy") && (e.style.opacity || e.style.transform || e.style.clipPath || e.style.willChange))
      .map((e) => e.className || e.tagName),
  );
  expect(styled).toEqual([]);
  await scrollTo(page, 0);
  await expect(page.locator("[data-bm-p]")).toHaveCount(before);
});

for (const mode of ["reduced motion", "no JavaScript"] as const) {
  test.describe(mode, () => {
    if (mode === "no JavaScript") test.use({ javaScriptEnabled: false });
    for (const route of ["/", "/services/dementia-care", "/caregivers"]) {
      test(`${mode}: nothing styled, everything in place on ${route}`, async ({ page }) => {
        await fresh(page);
        if (mode === "reduced motion") await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(route);
        await page.waitForTimeout(800);
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await page.waitForTimeout(600);
        await expect(page.locator("[data-bm-p]")).toHaveCount(0);
      });
    }
  });
}

test("focus wins: focusing inside a group puts it in place at once", async ({ page }) => {
  await fresh(page);
  await page.goto("/");
  await page.waitForTimeout(1200);
  const row = page.locator("#questions [data-bm=rise] > *").first();
  await expect(row).toHaveAttribute("data-bm-p", "0.000");
  await page.locator("#questions summary").first().focus();
  await expect(row).not.toHaveAttribute("data-bm-p", /.*/);
  // The whole group is in place.
  await expect(page.locator("#questions [data-bm=rise] > [data-bm-p]")).toHaveCount(0);
});
