import { expect, test, type Page } from "@playwright/test";
import { ROUTES } from "./routes";

/*
 * The caregiver's moments (components/figure-layer). Scroll is their clock: each is a pure function
 * of its element's progress (data-fig-p), forward and backward. Content is in place by default;
 * focus, Tab and jumps put a moment at its end; reduced motion and Pause remove the caregiver.
 * Each scrolled element mirrors its state as data-fig-job: before, live,
 * done, settled (by focus or a jump) or still (no room for it at this width).
 */

async function fresh(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem("caremesa_loaded", "1");
    localStorage.setItem("cm_consent", "essential");
  });
}

/** Scroll the way a visitor does (the clock looks for recent wheel input), evenly, at `v` px/s. */
const drive = (page: Page, to: number, v = 1500) =>
  page.evaluate(
    async ([to, v]) => {
      const end = Math.max(0, Math.min(to, document.documentElement.scrollHeight - innerHeight));
      const from = scrollY;
      const ms = (Math.abs(end - from) / v) * 1000 + 1;
      const t0 = performance.now();
      for (let u = 0; u < 1; ) {
        u = Math.min(1, (performance.now() - t0) / ms);
        window.dispatchEvent(new WheelEvent("wheel", { deltaY: 0 }));
        window.scrollTo({ top: from + (end - from) * u, behavior: "instant" });
        await new Promise((r) => requestAnimationFrame(r));
      }
      await new Promise((r) => setTimeout(r, 900));
    },
    [to, v],
  );

/** Put a moment at progress `p` by scrolling there. The clock publishes each moment's range as data-fig-range. */
async function at(page: Page, sel: string, p: number) {
  // A hair past the end for 1: fractional scroll positions.
  const y = await page.evaluate(
    ([sel, p]) => {
      const [a, b] = document.querySelector<HTMLElement>(sel as string)!.dataset.figRange!.split(",").map(Number);
      return a + (b - a) * (p as number) + (p === 1 ? 4 : 0);
    },
    [sel, p] as const,
  );
  await drive(page, y, 2500);
}

/** The button, where the caregiver has moved it. */
const displaced = (page: Page, onScreen = false) =>
  page.evaluate(
    (only) =>
      [...document.querySelectorAll<HTMLElement>(".fig-slot > *")]
        .filter((e) => e.style.transform && (!only || (e.parentElement!.getBoundingClientRect().top < innerHeight && e.parentElement!.getBoundingClientRect().bottom > 0)))
        .map((e) => `${e.textContent?.trim().slice(0, 30)}: ${e.style.transform}`),
    onScreen,
  );

/** Visible figures in the layer, as screen rectangles. */
const figures = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<SVGGElement>(".figure-layer > g")]
      .filter((g) => g.style.display !== "none" && g.style.opacity !== "0" && getComputedStyle(document.querySelector(".figure-layer")!).display !== "none")
      .map((g) => g.querySelector("g")!.getBoundingClientRect().toJSON() as DOMRect)
      .filter((r) => r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth),
  );
const drawing = (page: Page) => page.locator(".figure-layer > g").evaluateAll((gs) => gs.map((g) => g.outerHTML).join());

/** Text a figure at rest overlaps. Empty is good. */
async function textUnderFigures(page: Page) {
  const figs = await figures(page);
  return page.evaluate((figs) => {
    const hits = new Set<string>();
    const walker = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent?.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects())
        for (const f of figs)
          if (Math.min(r.right, f.right - 6) - Math.max(r.left, f.left + 6) > 2 && Math.min(r.bottom, f.bottom - 6) - Math.max(r.top, f.top + 6) > 2) hits.add(n.textContent.trim().slice(0, 40));
    }
    return [...hits];
  }, figs);
}

test.describe("content is in place without the figure", () => {
  test.use({ javaScriptEnabled: false });
  for (const route of ROUTES) {
    test(`no JavaScript: ${route}`, async ({ page }) => {
      await page.goto(route);
      expect(await displaced(page)).toEqual([]);
      for (const child of await page.locator(".fig-slot > *, [data-fig-badge]").all()) await expect(child).toBeVisible();
      await expect(page.locator("main h1")).toHaveCount(1);
      await expect(page.locator(".cm-preloader")).toBeHidden();
    });
  }
});

const LINE = ".steps-line";
const CARD = ".callback-card";
const BAND = ".cost-band";

test("the path's walk follows the scroll forward and backward, and holds where it stops", async ({ page }) => {
  await fresh(page);
  await page.goto("/");
  await page.waitForTimeout(1000);
  const line = page.locator(LINE);
  await expect(line).toHaveAttribute("data-fig-job", "before");
  await at(page, LINE, 0.4);
  expect(Number(await line.getAttribute("data-fig-p"))).toBeCloseTo(0.4, 1);
  const there = (await figures(page))[0];
  const tipThere = (await line.getAttribute("data-fig-tip"))!.split(",").map(Number);
  const pose = await drawing(page);
  await page.waitForTimeout(1500);
  expect(await drawing(page)).toBe(pose);
  await at(page, LINE, 1);
  await expect(line).toHaveAttribute("data-fig-job", "done");
  // On the page, not the screen: the tip stays at the middle of the screen while it walks down the page.
  const tip = async () => (await line.getAttribute("data-fig-tip"))!.split(",").map(Number);
  expect((await tip())[1]).toBeGreaterThan(tipThere[1] + 40);
  await at(page, LINE, 0.4);
  expect(Math.abs((await figures(page))[0].x - there.x)).toBeLessThan(8);
  await drive(page, 0);
  await expect(line).toHaveAttribute("data-fig-job", "before");
});

/*
 * The rules every moment keeps, at every point of its scroll: the whole caregiver shows, at most 170px
 * tall (120 on phones), with their feet on a line or edge the visitor can see, over no heading, card
 * or text, and what they carry is in their hand.
 */
/* The path's caregiver stands on its tip (data-fig-tip, page px), which is never below the middle of the screen. */
const STANDS_ON: Record<string, string> = { [LINE]: LINE, [CARD]: CARD, [BAND]: BAND };
for (const [route, sel] of [["/", LINE], ["/", CARD], ["/", BAND], ["/services/dementia-care", CARD]] as const) {
  test(`figure rules: ${sel} on ${route}`, async ({ page }, info) => {
    test.setTimeout(180_000);
    await fresh(page);
    const phone = info.project.name === "mobile";
    for (const size of phone ? [null] : [{ width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 1920, height: 1080 }]) {
      if (size) await page.setViewportSize(size);
      await page.goto(route);
      await page.waitForTimeout(900);
      let shown = 0;
      for (let p = 0.05; p <= 1.001; p += 0.095) {
        await at(page, sel, p);
        const r = await page.evaluate(
          ([sel, on]) => {
            const g = document.querySelector<SVGGElement>(`.figure-layer > g[data-fig-of="${document.querySelector<HTMLElement>(sel)!.dataset.figIs}"]`);
            if (!g || g.style.display === "none") return null;
            const parts = [...g.querySelectorAll("path, circle:not([data-hand])")].map((e) => e.getBoundingClientRect());
            const f = { left: Math.min(...parts.map((r) => r.left)), right: Math.max(...parts.map((r) => r.right)), top: Math.min(...parts.map((r) => r.top)), bottom: Math.max(...parts.map((r) => r.bottom)) };
            const hits: string[] = [];
            const over = (b: DOMRect, what: string) => {
              if (Math.min(b.right, f.right) - Math.max(b.left, f.left) > 1 && Math.min(b.bottom, f.bottom) - Math.max(b.top, f.top) > 3) hits.push(what);
            };
            const walk = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT);
            for (let n = walk.nextNode(); n; n = walk.nextNode()) {
              if (!n.textContent!.trim() || n.parentElement!.closest(".fig-slot")) continue;
              const q = document.createRange();
              q.selectNodeContents(n);
              for (const b of q.getClientRects()) over(b, n.textContent!.trim().slice(0, 30));
            }
            for (const c of document.querySelectorAll(".card, .callback-card")) over(c.getBoundingClientRect(), "card");
            const ground = document.querySelector(on)!.getBoundingClientRect();
            const tip = document.querySelector<HTMLElement>(sel)!.dataset.figTip?.split(",").map(Number);
            const groundTop = tip?.length === 2 ? tip[1] - scrollY : ground.top;
            const b = document.querySelector<HTMLElement>(`${sel} [data-held="hand"]`)?.getBoundingClientRect();
            const h = g.querySelector('[data-hand="near"]')!.getBoundingClientRect();
            return {
              height: f.bottom - f.top,
              feet: f.bottom - groundTop,
              ahead: tip?.length === 2 ? groundTop - innerHeight / 2 : 0,
              inside: f.left >= ground.left - 2 && f.right <= ground.right + 2,
              hits,
              hand: b ? Math.hypot(b.right - 6 - h.left, (b.top + b.bottom) / 2 - h.top) : 0,
            };
          },
          [sel, STANDS_ON[sel]] as const,
        );
        if (!r) continue;
        shown++;
        const where = `${size?.width ?? "phone"} at ${p.toFixed(2)}`;
        expect(r.height, where).toBeLessThanOrEqual(phone ? 120 : 170);
        expect(Math.abs(r.feet), where).toBeLessThanOrEqual(6);
        expect(r.ahead, where).toBeLessThanOrEqual(2);
        expect(r.inside, where).toBe(true);
        expect(r.hits, where).toEqual([]);
        expect(r.hand, where).toBeLessThanOrEqual(6);
      }
      // Every size, phones too: on phones the form card's caregiver walks in and stands on its corner.
      expect(shown).toBeGreaterThan(8);
    }
  });
}

test("loaded or reloaded part way down, or at an anchor: what is there is in place", async ({ page }) => {
  await fresh(page);
  await page.goto("/#start");
  await page.waitForTimeout(1500);
  expect(await displaced(page, true)).toEqual([]);
});

test.describe("the button on its way into the form", () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "not carried on phones");
    await fresh(page);
    await page.goto("/");
    await page.waitForTimeout(1000);
  });
  const button = (page: Page) => page.locator(`${CARD} .fig-slot button`);

  test("a jump the visitor did not scroll settles it, until it has left the screen", async ({ page }) => {
    await page.evaluate((s) => document.querySelector(s)!.scrollIntoView({ block: "center", behavior: "instant" }), CARD);
    await page.waitForTimeout(400);
    await expect(page.locator(CARD)).toHaveAttribute("data-fig-job", "settled");
    expect(await displaced(page)).toEqual([]);
    await drive(page, 0, 4000);
    await at(page, CARD, 0.3);
    await expect(page.locator(CARD)).toHaveAttribute("data-fig-job", "live");
  });

  test("focus wins: focusing anything in the form puts it in its place at once", async ({ page }) => {
    await at(page, CARD, 0.3);
    expect(await button(page).evaluate((b) => b.style.transform)).not.toBe("");
    await page.getByRole("form", { name: "Request a call" }).getByLabel("Name").click();
    expect(await button(page).evaluate((b) => b.style.transform)).toBe("");
    await expect(page.locator(CARD)).toHaveAttribute("data-fig-job", "settled");
  });

  test("a fling fades them out together, and it lands in its place", async ({ page }) => {
    await at(page, CARD, 0.3);
    await page.evaluate(() => {
      const w = window as unknown as { __min: number };
      w.__min = 2;
      const tick = () => {
        const g = document.querySelector<SVGGElement>('.figure-layer > g[data-fig-of^="setButton"]');
        const b = document.querySelector<HTMLElement>(".fig-slot button")!;
        if (g) w.__min = Math.min(w.__min, (g.style.display === "none" ? 0 : Number(g.style.opacity || 1)) + Number(b.style.opacity || 1));
        requestAnimationFrame(tick);
      };
      tick();
    });
    await drive(page, 1e6, 12_500);
    expect(await page.evaluate(() => (window as unknown as { __min: number }).__min)).toBeLessThan(0.1);
    expect(await displaced(page)).toEqual([]);
    expect(await button(page).evaluate((b) => b.style.opacity)).toBe("");
  });
});

test("resize: nothing replays, the moment is where the scroll is", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "sets its own viewport");
  await fresh(page);
  await page.goto("/");
  await page.waitForTimeout(1000);
  await at(page, LINE, 0.5);
  await page.setViewportSize({ width: 1100, height: 700 });
  await page.waitForTimeout(300);
  const [p, want] = await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>(".steps-line")!;
    const [a, b] = el.dataset.figRange!.split(",").map(Number);
    return [Number(el.dataset.figP), Math.max(0, Math.min(1, (scrollY - a) / (b - a)))];
  });
  expect(Math.abs(p - want)).toBeLessThan(0.02);
});

/** The still caregivers that stand on an edge with motion off (the cost band, the form card). */
const stills = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<SVGGElement>(".figure-layer > g[data-fig-of]")]
      .filter((g) => g.style.display !== "none")
      .map((g) => `${g.dataset.figOf!.split("#")[0]} ${g.querySelector("g")!.getAttribute("transform")}`)
      .sort(),
  );
for (const mode of ["reduced motion", "Pause animations"] as const) {
  test(`${mode}: no live figure, nothing displaced`, async ({ page }) => {
    await fresh(page);
    if (mode === "reduced motion") await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    if (mode === "Pause animations") {
      // Pressed part way through a moment: it is simply in place.
      await page.waitForTimeout(800);
      await at(page, LINE, 0.3);
      expect((await figures(page)).length).toBe(1);
      await page.getByRole("button", { name: "Pause animations" }).first().focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("html")).toHaveClass(/cm-still/);
      expect(await displaced(page)).toEqual([]);
      expect(await page.evaluate(() => localStorage.getItem("cm_motion"))).toBe("paused");
      await page.goto("/");
      await expect(page.getByRole("button", { name: "Play animations" }).first()).toBeVisible();
    }
    // Only the still caregivers on the cost band and the form card, in their final place: scrolling
    // moves none of them.
    const still = await stills(page);
    expect(still.every((s) => /^(standOn|setButton) /.test(s))).toBe(true);
    await drive(page, 1e6, 4000);
    expect(await displaced(page)).toEqual([]);
    expect(await stills(page)).toEqual(still);
    expect(await page.locator("[data-fig-p], [data-bm-p]").count()).toBe(0);
  });
}

test("request flow: the caregiver walks to the next step and stops, clear of text", async ({ page }) => {
  await fresh(page);
  await page.goto("/request?services=companionship");
  await page.waitForTimeout(800);
  const before = (await figures(page))[0];
  expect(before).toBeTruthy();
  await page.getByRole("button", { name: "Next" }).click();
  await page.waitForTimeout(1400);
  const after = (await figures(page))[0];
  expect(after.x).toBeGreaterThan(before.x + 40);
  await page.waitForTimeout(400);
  expect((await figures(page))[0].x).toBeCloseTo(after.x, 0);
  expect(await textUnderFigures(page)).toEqual([]);
});

/*
 * Which live moments each page has, scrolled top to bottom and back. No sideways scrolling, nobody
 * over text at the bottom, nothing left displaced at the bottom, and no console errors.
 */
/** The same at every size: the contact card arrives on phones, sets down at 1024 and up. */
const expected = (route: string): string[] => {
  if (route === "/") return ["setButton", "standOn", "walkPath"];
  if (route.startsWith("/services/")) return ["setButton"];
  if (route === "/request") return ["walkSteps"];
  return [];
};
for (const route of ROUTES) {
  test(`live moments: ${route}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await fresh(page);
    await page.goto(route);
    await page.evaluate(() => {
      const w = window as unknown as { __jobs: Set<string>; __wide: number };
      w.__jobs = new Set();
      w.__wide = 0;
      const tick = () => {
        for (const g of document.querySelectorAll<SVGGElement>(".figure-layer > g[data-fig-of]")) {
          if (g.style.display === "none") continue;
          const r = g.querySelector("g")!.getBoundingClientRect();
          if (r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight) w.__jobs.add(g.dataset.figOf!);
        }
        w.__wide = Math.max(w.__wide, document.documentElement.scrollWidth - document.documentElement.clientWidth);
        requestAnimationFrame(tick);
      };
      tick();
    });
    await page.waitForTimeout(1200);
    await drive(page, 1e6, 1000);
    expect(await displaced(page)).toEqual([]);
    expect(await textUnderFigures(page)).toEqual([]);
    const seen = await page.evaluate(() => {
      const w = window as unknown as { __jobs: Set<string>; __wide: number };
      return { jobs: [...w.__jobs].map((j) => j.split("#")[0]).sort(), wide: w.__wide };
    });
    expect(seen.jobs).toEqual(expected(route));
    expect(seen.wide).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}
