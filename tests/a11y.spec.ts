import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { ROUTES } from "./routes";

/*
 * axe on every route, at desktop and mobile widths (the two Playwright projects). Any violation
 * fails, best-practice rules included. Each page is checked twice: as loaded, and after scrolling
 * to the bottom, so anything the figure layer touched on the way is checked at rest too.
 */

/** Skip the preloader (it has its own test below): returning-session behavior. */
async function skipPreloader(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem("caremesa_loaded", "1"));
}

async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const step = Math.round(innerHeight * 0.8);
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 400));
  });
  await revealed(page);
}

/** Let fonts and the figure layer settle. */
async function revealed(page: Page) {
  await page.waitForTimeout(800);
  // The home hero's entrance (under 1.8s) leaves no inline style behind once it has finished.
  await page.waitForFunction(() => ![...document.querySelectorAll("[data-enter]")].some((e) => (e as HTMLElement).style.opacity));
}

function summarize(violations: Awaited<ReturnType<AxeBuilder["analyze"]>>["violations"]) {
  return violations.map((v) => `${v.id} (${v.impact}): ${v.help}\n  ${v.nodes.map((n) => n.target.join(" ")).join("\n  ")}`).join("\n");
}

for (const route of ROUTES) {
  test(`axe: ${route}`, async ({ page }) => {
    await skipPreloader(page);
    await page.goto(route, { waitUntil: "load" });
    await revealed(page);

    const top = await new AxeBuilder({ page }).analyze();
    expect(top.violations, summarize(top.violations)).toEqual([]);

    await scrollThrough(page);
    const bottom = await new AxeBuilder({ page }).analyze();
    expect(bottom.violations, summarize(bottom.violations)).toEqual([]);
  });
}

test("skip to content is the first focusable element and lands on main", async ({ page }) => {
  await skipPreloader(page);
  await page.goto("/about");
  await page.keyboard.press("Tab");
  const first = page.locator(":focus");
  await expect(first).toHaveText("Skip to content");
  await expect(first).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.locator(":focus")).toHaveAttribute("id", "main");
});

test("Pause animations: second with the keyboard, seen only then, and at the start of the footer", async ({ page }) => {
  await skipPreloader(page);
  await page.goto("/about");
  await page.waitForTimeout(400);
  const first = page.getByRole("button", { name: "Pause animations" }).first();
  expect((await first.boundingBox())!.width).toBeLessThanOrEqual(1);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(first).toBeFocused();
  expect((await first.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveClass(/cm-still/);
  await expect(page.locator(".site-header").getByRole("button", { name: /animations/ })).toHaveCount(0);
  const foot = page.locator("footer button, footer a").first();
  await expect(foot).toHaveText("Play animations");
  await foot.click();
  await expect(page.locator("html")).not.toHaveClass(/cm-still/);
});

test("header: four links, a plain phone number and one button, at the widths they belong to", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "sets its own viewport sizes");
  await skipPreloader(page);
  for (const [w, links, phone] of [[1440, true, true], [1100, true, true], [1099, true, false], [900, true, false], [899, false, false], [320, false, false]] as const) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto("/");
    const h = page.locator(".site-header");
    expect((await h.boundingBox())!.height, `${w}`).toBe(60);
    await expect(h.getByRole("button", { name: "Services" }), `${w}`).toBeVisible({ visible: links });
    for (const n of ["Caregivers", "Cost", "About"]) await expect(h.getByRole("link", { name: n, exact: true }), `${w}`).toBeVisible({ visible: links });
    await expect(h.locator('a[href^="tel:"]'), `${w}`).toBeVisible({ visible: phone });
    await expect(h.getByRole("link", { name: "Request care" }), `${w}`).toBeVisible();
    await expect(h.getByRole("button", { name: "Menu" }), `${w}`).toBeVisible({ visible: !links });
    await expect(h.getByRole("link", { name: "Contact" })).toHaveCount(0);
    // Nothing runs into anything else, and everything is on one center line.
    const boxes = await h.evaluate((e) => [...e.querySelectorAll("a,button")].map((x) => x.getBoundingClientRect()).filter((r) => r.width).map((r) => [r.left, r.right, (r.top + r.bottom) / 2]));
    boxes.forEach((b, i) => {
      if (i) expect(b[0], `${w}`).toBeGreaterThanOrEqual(boxes[i - 1][1]);
      expect(Math.abs(b[2] - 44), `${w}`).toBeLessThanOrEqual(1);
    });
  }
});

test("header: the Services list opens by keyboard, and closes on Escape and when focus leaves", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "desktop menu");
  await skipPreloader(page);
  await page.goto("/about");
  await page.waitForTimeout(400);
  const button = page.locator(".site-header").getByRole("button", { name: "Services" });
  const last = page.locator(".site-header").getByRole("link", { name: "All services" });
  for (const key of ["Enter", "Space"]) {
    await button.focus();
    await page.keyboard.press(key);
    await expect(last).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(last).toBeHidden();
    await expect(button).toBeFocused();
  }
  await button.click();
  await last.focus();
  await page.keyboard.press("Tab");
  await expect(last).toBeHidden();
});

test("no eyebrows, chips or decorative dots, and at most two script words on any page", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "markup is the same at every width");
  test.setTimeout(120_000);
  await skipPreloader(page);
  for (const route of ROUTES) {
    await page.goto(route);
    const found = await page.evaluate(() => {
      const out: string[] = [];
      for (const e of document.querySelectorAll<HTMLElement>("main *, footer *")) {
        if (e.closest("svg") || !e.checkVisibility()) continue;
        const cs = getComputedStyle(e);
        const what = `${e.tagName} "${(e.textContent ?? "").trim().slice(0, 30)}"`;
        if (cs.textTransform === "uppercase") out.push(`uppercase ${what}`);
        for (const pseudo of [undefined, "::before", "::after"]) {
          const p = getComputedStyle(e, pseudo);
          if (pseudo && p.content === "none") continue;
          const orange = /^rgb\(24[23], 15[07], (31|47)\)$/.test(p.backgroundColor);
          if (orange && parseFloat(p.width) < 40 && !e.matches(".acc-mark")) out.push(`dot ${what}`);
        }
        const r = e.getBoundingClientRect();
        const pill = parseFloat(cs.borderTopLeftRadius) >= r.height / 2 && r.width > r.height * 1.3 && r.height > 12;
        if (pill && (cs.backgroundColor !== "rgba(0, 0, 0, 0)" || parseFloat(cs.borderTopWidth) > 0) && !e.matches(".btn, .vhero-pause")) out.push(`pill ${what}`);
      }
      const scripts = document.querySelectorAll("main .display em").length;
      if (scripts > (location.pathname === "/" ? 2 : 1)) out.push(`${scripts} script words`);
      return out;
    });
    expect(found, route).toEqual([]);
  }
});

test("preloader never blocks content for more than 4 seconds and does not trap focus", async ({ page }) => {
  // Record, in the page's own clock (ms since navigation start), when the overlay is revealed.
  await page.addInitScript(() => {
    const w = window as unknown as { __revealedAt?: number };
    new MutationObserver((_, obs) => {
      const o = document.querySelector(".cm-preloader") as HTMLElement | null;
      if (o?.dataset.revealed === "true") {
        w.__revealedAt = performance.now();
        obs.disconnect();
      }
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-revealed"] });
  });
  await page.goto("/");
  await expect(page.locator(".cm-preloader")).toHaveCount(1);
  const revealedAt = await page.waitForFunction(() => (window as unknown as { __revealedAt?: number }).__revealedAt, undefined, { timeout: 6000 });
  expect(await revealedAt.jsonValue()).toBeLessThan(4000);

  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveText("Skip to content");

  // A second visit in the same session skips it.
  await page.goto("/about");
  await expect(page.locator("html")).toHaveClass(/cm-skip/);
  await expect(page.locator(".cm-preloader")).toBeHidden();
});

test("preloader exit: the logo lands on the header logo, never two logos, never over the headline", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "one size is enough; the sizes are in the frame report");
  await page.addInitScript(() => {
    localStorage.setItem("cm_consent", "essential");
    const w = window as unknown as { __bad: string[]; __seen: { header: boolean; overlay: boolean } };
    w.__bad = [];
    w.__seen = { header: false, overlay: false };
    const vis = (el: Element | null) => {
      let o = 1;
      for (let e = el; e; e = e.parentElement) {
        const cs = getComputedStyle(e);
        if (cs.display === "none" || cs.visibility === "hidden") return 0;
        o *= +cs.opacity;
      }
      return el ? o : 0;
    };
    const hit = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const check = () => {
      const pre = document.querySelector(".cm-preloader-logo");
      const head = document.querySelector(".site-header .cm-logo");
      const p = vis(pre);
      if (p > 0.02) w.__seen.overlay = true;
      if (vis(head) > 0.02) w.__seen.header = true;
      if (p > 0.02 && vis(head) > 0.02) w.__bad.push(`double logo at ${Math.round(performance.now())}`);
      // The headline is painted from the first frame (its paint is the LCP), under the overlay's
      // background and inside its line masks: it is seen only through what the background lets
      // through, and only the part of each word that is out of its mask.
      const bg = document.querySelector(".cm-preloader-bg");
      const through = bg ? 1 - vis(bg) : 1;
      for (const word of document.querySelectorAll("#hero-title [data-enter]")) {
        const r = word.getBoundingClientRect();
        const m = word.parentElement!.getBoundingClientRect();
        const shown = Math.max(0, Math.min(r.bottom, m.bottom) - Math.max(r.top, m.top)) / (r.height || 1);
        if (p > 0.02 && vis(word) * through * shown > 0.02 && hit(pre!.getBoundingClientRect(), r))
          w.__bad.push(`logo over headline at ${Math.round(performance.now())}`);
      }
      if (performance.now() < 7000) requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  });
  await page.goto("/");
  await expect(page.locator(".cm-preloader")).toHaveCount(0, { timeout: 7000 });
  await page.waitForTimeout(1500);
  const result = await page.evaluate(() => {
    const w = window as unknown as { __bad: string[]; __seen: { header: boolean; overlay: boolean } };
    return { bad: w.__bad, seen: w.__seen };
  });
  expect(result.seen).toEqual({ header: true, overlay: true });
  expect(result.bad).toEqual([]);
  await expect(page.locator("#hero-title")).toHaveCSS("opacity", "1");
});

test("hero background can be paused", async ({ page }) => {
  await skipPreloader(page);
  await page.goto("/");
  const pause = page.getByRole("button", { name: "Pause video" });
  await pause.click();
  await expect(page.getByRole("button", { name: "Play video" })).toBeVisible();
});

test("form errors are announced and focus moves to the first one", async ({ page }) => {
  await skipPreloader(page);
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("textbox", { name: "Your name" })).toBeFocused();
  await expect(page.getByRole("textbox", { name: "Your name" })).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator('[role="status"][aria-live="polite"]').filter({ hasText: "fields need attention" })).toHaveCount(1);
});

test("no horizontal scrolling at 320px wide or at 200% zoom", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "sets its own viewport sizes");
  test.setTimeout(240_000);
  await skipPreloader(page);
  // 320 x 568: the smallest phone. 640 x 400: a 1280 x 800 window zoomed to 200%.
  for (const size of [{ width: 320, height: 568 }, { width: 640, height: 400 }]) {
    await page.setViewportSize(size);
    for (const route of ROUTES) {
      await page.goto(route);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${route} at ${size.width}x${size.height}`).toBeLessThanOrEqual(0);
    }
  }
});

/*
 * Keyboard walk: Tab through the whole page. Every stop must show a 3px outline, sit inside the
 * viewport at full opacity, and not be covered by anything else (fixed bars included).
 */
for (const route of ROUTES) {
  test(`keyboard: ${route}`, async ({ page }) => {
    test.setTimeout(120_000);
    await skipPreloader(page);
    await page.addInitScript(() => localStorage.setItem("cm_consent", "essential"));
    await page.goto(route);
    await page.waitForTimeout(300);

    const problems: string[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      await page.keyboard.press("Tab");
      await page.waitForTimeout(120);
      const measure = () => page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const r = el.getBoundingClientRect();
        let opacity = 1;
        for (let n: Element | null = el; n; n = n.parentElement) opacity *= parseFloat(getComputedStyle(n).opacity);
        const cs = getComputedStyle(el);
        const cx = Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1);
        const cy = Math.min(Math.max(r.top + r.height / 2, 0), innerHeight - 1);
        const hit = document.elementFromPoint(cx, cy);
        const label = (el.getAttribute("aria-label") || el.textContent || el.id || el.tagName).trim().replace(/\s+/g, " ").slice(0, 50);
        // Each focusable element gets a stable key from its position in the document.
        const key = Array.from(document.querySelectorAll("*")).indexOf(el) + ":" + label;
        return {
          key,
          label,
          inView: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && r.width > 0,
          opacity,
          outline: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 3,
          covered: !!hit && hit !== el && !el.contains(hit) && !hit.contains(el),
          // Nothing focused is ever being moved by the figure layer.
          moving: (() => {
            for (let n: HTMLElement | null = el; n; n = n.parentElement) if (n.style.transform && n.closest(".fig-slot")) return true;
            return false;
          })(),
          marker: el.tabIndex === -1, // skip-link targets: focused only by script
        };
      });
      let info = await measure();
      if (!info) continue;
      // Fixed bars fade (200ms): settle once, then judge.
      if (info.opacity < 0.9 || info.covered || !info.inView) {
        await page.waitForTimeout(800);
        info = (await measure()) ?? info;
      }
      if (seen.has(info.key)) break; // wrapped around
      seen.add(info.key);
      if (info.marker) continue;
      if (!info.outline) problems.push(`no 3px outline: ${info.label}`);
      if (!info.inView) problems.push(`off-screen: ${info.label}`);
      if (info.opacity < 0.9) problems.push(`not visible (opacity ${info.opacity.toFixed(2)}): ${info.label}`);
      if (info.covered) problems.push(`covered: ${info.label}`);
      if (info.moving) problems.push(`moving: ${info.label}`);
    }
    expect(seen.size, "found focusable elements").toBeGreaterThan(3);
    expect(problems, problems.join("\n")).toEqual([]);
  });
}

test("reduced motion: background still, no smooth scrolling, no figure, still axe-clean", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await skipPreloader(page);
  for (const route of ["/", "/services/dementia-care"]) {
    await page.goto(route);
    await page.waitForTimeout(300);
    await expect(page.locator("html")).not.toHaveClass(/\blenis\b/);
    await expect(page.locator("html")).toHaveClass(/cm-still/);
    // No live figure: only the still caregivers standing on the cost band and the form card.
    expect(await page.locator(".figure-layer > g[data-fig-of]").evaluateAll((gs) => gs.filter((g) => (g as SVGGElement).style.display !== "none").map((g) => (g as SVGGElement).dataset.figOf!.split("#")[0]).filter((t) => t !== "standOn" && t !== "setButton"))).toEqual([]);
    const result = await new AxeBuilder({ page }).analyze();
    expect(result.violations, summarize(result.violations)).toEqual([]);
  }
  await page.goto("/");
  await expect(page.locator(".vhero-media img")).toBeVisible();
  await expect(page.locator(".vhero-media video")).toBeHidden();
});

test("proof sits within two screen heights of the hero on mobile", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "mobile placement rule");
  await skipPreloader(page);
  await page.goto("/");
  const offsets = await page.evaluate(() => {
    const top = (el: Element | null) => (el ? el.getBoundingClientRect().top + scrollY : null);
    const heroEnd = top(document.getElementById("after-hero"))!;
    return {
      vh: innerHeight,
      trust: top(document.getElementById("trust"))! - heroEnd,
      // Reviews render nothing in production until real ones exist (REVIEWS in lib/site.ts).
      reviews: document.getElementById("reviews") ? top(document.getElementById("reviews"))! - heroEnd : null,
    };
  });
  expect(offsets.trust).toBeLessThan(2 * offsets.vh);
  if (offsets.reviews !== null) expect(offsets.reviews).toBeLessThan(2 * offsets.vh);
});

test("thank-you page links to the requested service", async ({ page }) => {
  await skipPreloader(page);
  await page.goto("/request/thanks?service=dementia");
  await expect(page.getByRole("link", { name: "Read more about dementia care" })).toHaveAttribute("href", "/services/dementia-care");
  await expect(page.getByRole("link", { name: "858-888-9632" }).first()).toBeVisible();
});

test("mobile bar: Call and Request care after the hero, hidden over the callback form", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "mobile bar");
  await skipPreloader(page);
  await page.goto("/");
  const bar = page.getByRole("complementary", { name: "Quick request" });
  const call = bar.getByRole("link", { name: /^Call/ });
  await expect(call).not.toBeInViewport();
  await page.evaluate(() => window.scrollTo(0, document.getElementById("after-hero")!.getBoundingClientRect().top + scrollY));
  await expect(call).toBeInViewport();
  await expect(bar.getByRole("link", { name: "Request care" })).toBeInViewport();
  const [c, r] = await Promise.all([call.boundingBox(), bar.getByRole("link", { name: "Request care" }).boundingBox()]);
  expect(Math.abs(c!.width - r!.width)).toBeLessThanOrEqual(1);
  await page.evaluate(() => document.getElementById("start")!.scrollIntoView());
  await expect(call).not.toBeInViewport();
});
