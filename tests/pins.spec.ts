import { expect, test, type Page } from "@playwright/test";

/*
 * Home's two pinned moments (components/motion/pins.ts): the hero hand-off and the services track.
 * The budget: two pins, on home only, each adding at most 150vh of scroll, each with a "Skip this
 * section" link before it. Keyboard focus inside a pin scrolls to where that thing is settled. With
 * motion off or without JavaScript, nothing pins and the page is a plain stack.
 */

async function fresh(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem("caremesa_loaded", "1");
    localStorage.setItem("cm_consent", "essential");
  });
}

const wideOnly = (name: string) => test.skip(name !== "desktop", "the pins are for wide screens");

test("budget: two pins on home, each 150vh at most, a skip link before each", async ({ page }, info) => {
  wideOnly(info.project.name);
  await fresh(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForTimeout(1500);
  await expect(page.locator("html")).toHaveClass(/\bcm-handoff\b/);
  await expect(page.locator("html")).toHaveClass(/\bcm-track\b/);
  const m = await page.evaluate(() => {
    const stage = document.querySelector<HTMLElement>(".vhero-stage")!;
    const hero = document.getElementById("hero")!;
    const svcPin = document.querySelector<HTMLElement>(".svc-pin")!;
    const svcStage = document.querySelector<HTMLElement>(".svc-stage")!;
    const sticky = [...document.querySelectorAll<HTMLElement>("main *")].filter((e) => getComputedStyle(e).position === "sticky").map((e) => e.className);
    return { vh: innerHeight, hand: hero.offsetHeight - stage.offsetHeight, track: svcPin.offsetHeight - svcStage.offsetHeight, sticky };
  });
  expect(m.hand).toBeGreaterThan(0);
  expect(m.hand).toBeLessThanOrEqual(1.5 * m.vh + 1);
  expect(m.track).toBeLessThanOrEqual(1.5 * m.vh + 1);
  // The two pins; besides them only things held while their own box scrolls by, adding no scroll:
  // the four partnership cards (a stack). (The cost summary no longer sits beside the questions: it is a
  // band above them since the figure pass.)
  expect(m.sticky.sort()).toEqual(["point-card", "point-card", "point-card", "point-card", "svc-stage", "vhero-stage"]);
  const skips = page.locator("main a.skip-link", { hasText: "Skip this section" });
  await expect(skips).toHaveCount(2);
  expect(await skips.nth(0).evaluate((a) => a.nextElementSibling?.id)).toBe("hero");
  expect(await skips.nth(1).evaluate((a) => a.nextElementSibling?.id)).toBe("services");
  // By keyboard, the second lands on what follows the track.
  await skips.nth(1).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#call-us")).toBeFocused();
  await expect(page.locator("#call-us")).toBeInViewport();
});

test("nothing pins on other pages", async ({ page }) => {
  await fresh(page);
  for (const route of ["/services/dementia-care", "/cost", "/about"]) {
    await page.goto(route);
    await page.waitForTimeout(800);
    await expect(page.locator("html")).not.toHaveClass(/\bcm-(handoff|track|swipe)\b/);
  }
});

test("hand-off: the film lands in the window beside the headline and leaves with it", async ({ page }, info) => {
  wideOnly(info.project.name);
  await fresh(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForTimeout(1500);
  // The pin's length: what the hero is taller than its stage by.
  const S = await page.evaluate(() => document.getElementById("hero")!.offsetHeight - document.querySelector<HTMLElement>(".vhero-stage")!.offsetHeight);
  const at = async (y: number) => {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
    await page.waitForTimeout(250);
    return page.evaluate(() => {
      const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const frame = document.querySelector<HTMLElement>(".vhero-frame")!;
      return { slot: r(".handoff-slot").toJSON(), day: r(".vhero-day").toJSON(), frame: r(".vhero-frame").toJSON(), clip: frame.style.clipPath, title: r("#model-title").toJSON(), copyOpacity: getComputedStyle(document.querySelector(".vhero-copy")!).opacity };
    });
  };
  const end = await at(S);
  // The window: arched, in the slot (about 42% of the content). The group (the window, the sill and the
  // seated caregiver's feet under it) is centered below the header, with 64px or more above and below.
  expect(end.clip).toMatch(/round/);
  expect(end.slot.width).toBeGreaterThan(1240 * 0.4);
  expect(end.slot.left).toBeGreaterThan(1440 / 2);
  const feet = 2 + (96 * Math.min(190, end.slot.width * 0.3647)) / 487;
  const above = end.slot.top - 92;
  const below = 900 - (end.slot.bottom + feet);
  expect(Math.abs(above - below)).toBeLessThan(4);
  expect(Math.min(above, below)).toBeGreaterThanOrEqual(63);
  // The film covers the slot, the marker is inside it, the copy has gone, the headline is on the left.
  expect(end.frame.left).toBeLessThanOrEqual(end.slot.left + 1);
  expect(end.frame.right).toBeGreaterThanOrEqual(end.slot.right - 1);
  expect(end.day.right).toBeLessThanOrEqual(end.slot.right);
  expect(end.day.bottom).toBeLessThanOrEqual(end.slot.bottom);
  expect(Number(end.copyOpacity)).toBe(0);
  expect(end.title.right).toBeLessThan(end.slot.left);
  // Unpinned: the window and the slot scroll away together.
  const later = await at(S + 300);
  expect(Math.abs(later.frame.top - end.frame.top + 300)).toBeLessThan(2);
  expect(Math.abs(later.slot.top - end.slot.top + 300)).toBeLessThan(2);
  // And back up, the hero is whole again.
  const top = await at(0);
  expect([top.frame.left, top.frame.top]).toEqual([0, 0]);
  expect(top.clip).toBe("");
  // Keyboard focus on the hero's button from part way through: back to the top, the copy in place.
  await at(S / 2);
  await page.keyboard.press("Tab");
  await page.locator("#hero .btn").focus();
  await page.waitForTimeout(150);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  expect(await page.locator(".vhero-copy").evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
});

test("services track: focus centers a tile at full size; arrows and buttons go tile by tile", async ({ page }, info) => {
  wideOnly(info.project.name);
  await fresh(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForTimeout(1500);
  const links = page.locator("#services .svc-track a");
  await expect(links).toHaveCount(6);
  const state = () =>
    page.evaluate(() => {
      const vp = document.querySelector(".svc-viewport")!.getBoundingClientRect();
      const lis = [...document.querySelectorAll<HTMLElement>(".svc-track > li")];
      const focused = lis.findIndex((li) => li.contains(document.activeElement));
      const r = lis[focused]?.getBoundingClientRect();
      return {
        count: document.querySelector(".svc-count")!.textContent,
        focused,
        offCenter: r ? Math.abs(r.left + r.width / 2 - (vp.left + vp.width / 2)) : NaN,
        scale: lis[focused] ? lis[focused].style.transform : "none",
        stageTop: document.querySelector(".svc-stage")!.getBoundingClientRect().top,
      };
    });
  // Keyboard into the track: the skip link, the two buttons under the counter, then the first tile.
  await page.locator("main a.skip-link").nth(1).focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
  let s = await state();
  expect(s.focused).toBe(0);
  expect(s.count).toBe("1 of 6");
  expect(s.offCenter).toBeLessThan(2);
  expect(s.stageTop).toBe(0);
  // Tab to the fourth tile.
  for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
  s = await state();
  expect([s.focused, s.count, s.scale]).toEqual([3, "4 of 6", ""]);
  expect(s.offCenter).toBeLessThan(2);
  // Arrow keys.
  await page.keyboard.press("ArrowRight");
  s = await state();
  expect([s.focused, s.count]).toEqual([4, "5 of 6"]);
  expect(s.offCenter).toBeLessThan(2);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  s = await state();
  expect([s.focused, s.count]).toEqual([2, "3 of 6"]);
  // The buttons, by keyboard.
  await page.getByRole("button", { name: "Next service" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".svc-count")).toHaveText("4 of 6");
  await page.getByRole("button", { name: "Previous service" }).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await expect(page.locator(".svc-count")).toHaveText("2 of 6");
});

test("services on phones: a swipe carousel that snaps, the counter following", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "phones");
  await fresh(page);
  await page.goto("/");
  await page.waitForTimeout(1500);
  await expect(page.locator("html")).toHaveClass(/\bcm-swipe\b/);
  await expect(page.locator("html")).not.toHaveClass(/\bcm-(handoff|track)\b/);
  const vp = page.locator(".svc-viewport");
  expect(await vp.evaluate((e) => getComputedStyle(e).scrollSnapType)).toMatch(/x mandatory/);
  await vp.scrollIntoViewIfNeeded();
  await vp.evaluate((v) => {
    const li = v.querySelectorAll<HTMLElement>(".svc-track > li")[2];
    v.scrollTo({ left: li.offsetLeft + li.offsetWidth / 2 - v.clientWidth / 2, behavior: "instant" });
  });
  await expect(page.locator(".svc-count")).toHaveText("3 of 6");
});

for (const mode of ["paused", "no JavaScript"] as const) {
  test.describe(mode, () => {
    if (mode === "no JavaScript") test.use({ javaScriptEnabled: false });
    test(`${mode}: a normal hero, then the partnership; points 2 x 2, services 3 x 2, steps stacked, closing full width; nothing pinned`, async ({ page }, info) => {
      await fresh(page);
      if (mode === "paused") await page.addInitScript(() => localStorage.setItem("cm_motion", "paused"));
      if (info.project.name === "desktop") await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/");
      await page.waitForTimeout(1000);
      await expect(page.locator("html")).not.toHaveClass(/\bcm-(handoff|track|swipe|stack|path)\b/);
      const m = await page.evaluate(() => ({
        hero: document.getElementById("hero")!.offsetHeight,
        stage: document.querySelector<HTMLElement>(".vhero-stage")!.offsetHeight,
        slot: getComputedStyle(document.querySelector(".handoff-slot")!).display,
        nav: getComputedStyle(document.querySelector(".svc-nav")!).display,
        cols: getComputedStyle(document.querySelector(".svc-track")!).gridTemplateColumns.split(" ").length,
        sticky: [...document.querySelectorAll<HTMLElement>("main *")].filter((e) => getComputedStyle(e).position === "sticky").length,
        points: getComputedStyle(document.querySelector(".partners")!).gridTemplateColumns.split(" ").length,
        steps: getComputedStyle(document.querySelector(".how .steps")!).gridTemplateColumns.split(" ").length,
        curve: getComputedStyle(document.querySelector(".how-curve")!).display,
        line: getComputedStyle(document.querySelector(".how .step")!, "::before").width,
        bleed: document.querySelector<HTMLElement>(".closing")!.offsetWidth - document.documentElement.clientWidth,
      }));
      expect(m.hero).toBe(m.stage);
      expect(m.slot).toBe("none");
      expect(m.nav).toBe("none");
      expect(m.sticky).toBe(0);
      expect(m.cols).toBe(info.project.name === "desktop" ? 3 : 1);
      expect(m.points).toBe(info.project.name === "desktop" ? 2 : 1);
      expect(m.steps).toBe(1);
      expect(m.curve).toBe("none");
      expect(m.line).toBe("2px");
      expect(m.bleed).toBe(0);
      await expect(page.locator("#services .svc-track a")).toHaveCount(6);
    });
  });
}
