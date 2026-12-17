import { expect, test, type Page } from "@playwright/test";

/*
 * The scroll-driven layer (components/motion/ScrollMotion.tsx, lib/scrub.ts) and its guardrails:
 * transform and opacity only, at most 48px of travel and 2 degrees of turn, will-change only while
 * moving, headlines split for sight but whole for screen readers, the footer reveal only where it fits,
 * Lenis only where it belongs, and nothing at all with motion off.
 */

async function fresh(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem("caremesa_loaded", "1");
    localStorage.setItem("cm_consent", "essential");
  });
}

/** Press Pause or Play animations with the keyboard (the control at the top, seen with keyboard focus). */
async function toggleMotion(page: Page, which: "Pause" | "Play") {
  await page.getByRole("button", { name: `${which} animations` }).first().focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
}

/** Scroll like a visitor, evenly, at `v` px/s, recording every inline style seen on the way. */
async function sweep(page: Page, to: number, v = 1500) {
  return page.evaluate(
    async ([to, v]) => {
      const seen = { props: new Set<string>(), travel: 0, turn: 0, clipOn: new Set<string>() };
      const read = () => {
        for (const e of document.querySelectorAll<HTMLElement | SVGElement>("header *, main *, footer *, header, main, footer")) {
          const st = e.style;
          if (!st || !st.length || e.closest(".figure-layer, .cm-preloader, .fig-slot")) continue;
          for (let i = 0; i < st.length; i++) seen.props.add(st[i]);
          if (st.clipPath) seen.clipOn.add(e.tagName.toLowerCase() + "." + (e.getAttribute("class") ?? ""));
          const t = st.transform;
          // The two pins move their own pieces further than 48px by design: the film into its window
          // (with its marker), and the services row. Everything else keeps the limit.
          if (!t || e.matches(".vhero-frame, .vhero-dayrow, .svc-track")) continue;
          for (const m of t.matchAll(/(-?[\d.]+)px/g)) seen.travel = Math.max(seen.travel, Math.abs(+m[1]));
          for (const m of t.matchAll(/rotate[^(]*\((-?[\d.]+)deg/g)) seen.turn = Math.max(seen.turn, Math.abs(+m[1]));
        }
      };
      const end = Math.max(0, Math.min(to, document.documentElement.scrollHeight - innerHeight));
      const from = scrollY;
      const ms = (Math.abs(end - from) / v) * 1000 + 1;
      const t0 = performance.now();
      for (let u = 0; u < 1; ) {
        u = Math.min(1, (performance.now() - t0) / ms);
        window.dispatchEvent(new WheelEvent("wheel", { deltaY: 0 }));
        window.scrollTo({ top: from + (end - from) * u, behavior: "instant" });
        await new Promise((r) => requestAnimationFrame(r));
        read();
      }
      await new Promise((r) => setTimeout(r, 1000));
      read();
      return { props: [...seen.props].sort(), travel: seen.travel, turn: seen.turn, clipOn: [...seen.clipOn].sort() };
    },
    [to, v] as const,
  );
}

const PAGES = ["/", "/services/dementia-care", "/cost", "/faq"];

for (const route of PAGES) {
  test(`transform and opacity only, 48px and 2 degrees at most: ${route}`, async ({ page }) => {
    await fresh(page);
    await page.goto(route);
    await page.waitForTimeout(1200);
    const down = await sweep(page, 1e6);
    const up = await sweep(page, 0);
    const props = [...new Set([...down.props, ...up.props])];
    // Set once and left alone: the progress line's and the closing block's display, the block's
    // own background while its green is on the layer that widens. Never animated. The How it works
    // path is drawn by its dash (stroke-dashoffset on one thin SVG line); --i is a card's place in its stack.
    const allowed = ["transform", "opacity", "will-change", "clip-path", "translate", "rotate", "scale", "--d", "--i", "display", "background-color", "transform-origin", "stroke-dasharray", "stroke-dashoffset"];
    expect(props.filter((p) => !allowed.includes(p))).toEqual([]);
    expect(Math.max(down.travel, up.travel)).toBeLessThanOrEqual(48.5);
    expect(Math.max(down.turn, up.turn)).toBeLessThanOrEqual(2);
    // clip-path only on small pieces (the script word, the brush stroke, the embrace's arcs) and the hand-off's window.
    for (const c of [...down.clipOn, ...up.clipOn]) expect(c).toMatch(/^(em\.|svg\.(brush-u-stroke|embrace-arc)|div\.vhero-frame$|div\.closing-bg$)/);
  });
}

test("will-change only while moving: none once the page is at rest", async ({ page }) => {
  await fresh(page);
  await page.goto("/");
  await page.waitForTimeout(1000);
  for (const y of [2200, 1e6, 0]) {
    await sweep(page, y);
    await page.waitForTimeout(600);
    const promoted = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("main *, header *, footer *")].filter((e) => e.style?.willChange).map((e) => e.className));
    expect(promoted, `at ${y}`).toEqual([]);
  }
});

test("headlines: split into lines for sight, whole for screen readers, put back with motion off", async ({ page }) => {
  await fresh(page);
  await page.goto("/");
  await page.waitForTimeout(1200);
  const h = page.locator("#services-title");
  await expect(h).toHaveAttribute("data-split", /\d/);
  await expect(h).toHaveAccessibleName("What do you need help with?");
  expect(await h.locator(".split-line").evaluateAll((ls) => ls.every((l) => l.getAttribute("aria-hidden") === "true"))).toBe(true);
  // Find-in-page and copying still read words, not run-together lines.
  expect((await h.textContent())!.replace(/\s+/g, " ").trim()).toBe("What do you need help with?");
  // No script accent here: home has one, on "together." in the hero (which is never split).
  await expect(page.locator("main :is(h1, h2, h3) em")).toHaveCount(1);
  await expect(page.locator("#hero-title em")).toHaveText("together.");
  await toggleMotion(page, "Pause");
  await expect(page.locator("[data-split]")).toHaveCount(0);
  await expect(h).not.toHaveAttribute("aria-label", /.*/);
  await expect(h).toHaveText("What do you need help with?");
});

test("keyboard focus snaps its section to its final state", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "one size is enough");
  await fresh(page);
  await page.goto("/");
  await page.waitForTimeout(1000);
  // Part way into the cost block's entrance.
  await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>(".cost-brief")!;
    window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.92, behavior: "instant" });
  });
  await page.waitForTimeout(1000);
  const moving = () =>
    page.evaluate(() => [...document.querySelectorAll<HTMLElement>("#cost, #cost *")].filter((e) => e.style.transform || e.style.opacity).length);
  expect(await moving()).toBeGreaterThan(0);
  await page.locator("#cost a").first().focus();
  expect(await moving()).toBe(0);
});

test("footer reveal: sticky behind the page on wide screens with room, a normal footer otherwise", async ({ page }, info) => {
  await fresh(page);
  await page.goto("/");
  await page.waitForTimeout(1000);
  const position = () => page.locator("footer#contact").evaluate((f) => getComputedStyle(f).position);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  if (info.project.name === "mobile") {
    expect(await position()).toBe("static");
    return;
  }
  expect(await position()).toBe("sticky");
  // The reveal itself adds no height (the pins do, and only they: see pins.spec.ts).
  const without = await page.evaluate(() => {
    const root = document.documentElement;
    root.classList.remove("cm-footer-reveal");
    const h = root.scrollHeight;
    root.classList.add("cm-footer-reveal");
    return h;
  });
  expect(without).toBe(height);
  // Paused: a normal footer.
  await toggleMotion(page, "Pause");
  expect(await position()).toBe("static");
  await toggleMotion(page, "Play");
  // Too short a screen for the whole footer: a normal footer.
  await page.setViewportSize({ width: 1280, height: 420 });
  await page.waitForTimeout(800);
  expect(await position()).toBe("static");
});

test("footer reveal: keyboard focus in the footer goes to where it is all in view", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "wide screens only");
  await fresh(page);
  await page.goto("/");
  await page.waitForTimeout(1000);
  await page.locator("footer#contact a").nth(3).focus();
  await page.waitForTimeout(300);
  const at = await page.evaluate(() => ({ y: scrollY, max: document.documentElement.scrollHeight - innerHeight }));
  expect(at.max - at.y).toBeLessThanOrEqual(2);
});

test("header progress line fills with the page, and is not there with motion off", async ({ page }) => {
  await fresh(page);
  await page.goto("/");
  await page.waitForTimeout(800);
  const line = page.locator(".header-progress");
  // Shown (it is 2px high and at scaleX(0) at the top of the page, so not "visible" yet by size).
  expect(await line.evaluate((e) => getComputedStyle(e).display)).toBe("block");
  await sweep(page, 1e6, 4000);
  await page.waitForTimeout(400);
  const scale = await line.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a);
  expect(scale).toBeGreaterThan(0.98);
  await toggleMotion(page, "Pause");
  expect(await line.evaluate((e) => getComputedStyle(e).display)).toBe("none");
});

for (const mode of ["paused", "touch"] as const) {
  test(`no smooth scrolling: ${mode}`, async ({ page }, info) => {
    await fresh(page);
    if (mode === "paused") await page.addInitScript(() => localStorage.setItem("cm_motion", "paused"));
    else test.skip(info.project.name !== "mobile", "the phone project has touch");
    await page.goto("/");
    await page.waitForTimeout(600);
    await expect(page.locator("html")).not.toHaveClass(/\blenis\b/);
  });
}

test("smooth scrolling on desktop, and an anchor lands exactly", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Lenis is desktop only");
  await fresh(page);
  await page.goto("/about");
  await page.waitForTimeout(600);
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  // The skip link, by keyboard: lands on <main> at once.
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

for (const mode of ["reduced motion", "paused", "no JavaScript"] as const) {
  test.describe(mode, () => {
    if (mode === "no JavaScript") test.use({ javaScriptEnabled: false });
    test(`${mode}: everything in its final place, nothing hidden`, async ({ page }) => {
      await fresh(page);
      if (mode === "reduced motion") await page.emulateMedia({ reducedMotion: "reduce" });
      if (mode === "paused") await page.addInitScript(() => localStorage.setItem("cm_motion", "paused"));
      await page.goto("/");
      await page.waitForTimeout(800);
      for (const y of [1800, 3600, 1e6]) {
        await page.evaluate((y) => window.scrollTo(0, y), y);
        await page.waitForTimeout(300);
        const bad = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>("main *, header *, footer *")]
            .filter((e) => e.style?.transform || e.style?.opacity || e.style?.clipPath || e.style?.willChange)
            .map((e) => e.className),
        );
        expect(bad).toEqual([]);
      }
      await expect(page.locator("[data-split], [data-bm-p]")).toHaveCount(0);
      await expect(page.locator(".header-progress")).toBeHidden();
      expect(await page.locator("footer#contact").evaluate((f) => getComputedStyle(f).position)).toBe("static");
      await expect(page.locator("html")).not.toHaveClass(/\blenis\b/);
    });
  });
}
