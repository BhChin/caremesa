"use client";

/*
 * Scroll-driven motion for every page. Each motion is tied to the scroll (lib/scrub.ts: scrub 0.8),
 * runs backward as it runs forward, moves transform and opacity only (clip-path only on small
 * pieces: a script word, a brush stroke, the embrace's arcs), and stays inside the limits in
 * lib/motion.ts: at most 48px of travel, no paragraph parallax.
 *
 * Global
 *   progress     the header's thin marigold line fills with the page's scroll
 *   headlines    every h1 and h2 rises line by line out of masks; its script accent draws on after
 *                its line lands
 *   footer       on wide screens tall enough for it, the page slides up off the footer (CSS sticky,
 *                no pinning, no change in height)
 * Home
 *   hand-off     (pinned, wide screens: components/motion/pins.ts) a caregiver carries the film into
 *                its window beside the partnership headline, sets it on its sill, adds the pot and
 *                sits. Under 900px the window is already in place above the headline and only its
 *                sill draws, left to right
 *   trust        the statements rise in turn and their dividers draw down
 *   partnership  the sand block settles from 0.95; the four points stack as cards (stack.ts:
 *                sticky, not pinned), each covered card easing to 0.97
 *   services     (pinned, wide screens: pins.ts) the six cards move left in one row, each tile's
 *                figures acting as it crosses the middle. Phones: a swipe carousel
 *   how it works (html.cm-path) the steps spread out, alternating sides; the S-curve, numbers and
 *                steps are drawn by the figure layer with the caregiver walking the curve's tip
 *   cost         the block slides up 40px as it enters; the key fact's brush underline draws on;
 *                wide, it stays beside the questions (CSS sticky, app/home-scroll.css)
 *   questions    rows rise in turn
 *   let us help  home: the green block opens from an inset card (88%, 32px corners) to the full
 *                width; elsewhere it widens from an inset card. Then its content rises (the
 *                caregiver's hand-off starts only after: components/figure-layer/layer.ts)
 * Other pages
 *   the same headline, card and row rises; a service page's header tile makes its gesture on load
 *
 * Phones keep the headline rises, rises, the hero's sill and the step line, and drop the pins, the
 * block widening, the partnership's settle, the cost overlap and the footer reveal. Other pages' service
 * cards keep their tile parallax and gesture.
 *
 * Never on: without JavaScript, with reduced motion, with "Pause animations". Then nothing here runs
 * and nothing is styled. On a page's first screen at load nothing is hidden after it has been painted:
 * a page entrance plays only where the preloader covered the page, or on a route change.
 */
import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { getState as preloaderState, subscribe as onPreloader } from "@/components/brand/preloader-store";
import { bindGesture } from "@/components/figure/gestures";
import { buildHandoff, buildTrack, PIN_MEDIA } from "@/components/motion/pins";
import { buildStack } from "@/components/motion/stack";
import { jumpTo } from "@/components/motion/SmoothScroll";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { EASE, STAGGER, TRAVEL } from "@/lib/motion";
import { motionAllowed, subscribeMotion } from "@/lib/motion-pref";
import { listen, scrub, type Scrub, type ScrubOptions } from "@/lib/scrub";
import { splitLines } from "@/lib/split-lines";

const WIDE = "(min-width: 768px)";
/** Seconds a rise takes inside its own scroll window, and how far it travels. */
const RISE = 0.6;
const RISE_Y = 32;

/** The first build of the session is on the initial load; every later one is a route change. */
let initialLoad = true;

/** Resolves once the page's own entrance may play (the preloader has handed over). */
function entered() {
  return new Promise<void>((resolve) => {
    if (preloaderState().entered) return resolve();
    const failsafe = window.setTimeout(() => done(), 6000);
    const un = onPreloader(() => preloaderState().entered && done());
    function done() {
      window.clearTimeout(failsafe);
      un();
      resolve();
    }
  });
}
const wait = (p: Promise<void>, ms: number) => p.then(() => new Promise<void>((r) => window.setTimeout(r, ms)));

/** Members of a group laid out in rows: each one's place in its row, from the layout. */
function columns(items: HTMLElement[]) {
  const rows = new Map<number, HTMLElement[]>();
  for (const el of items) {
    const y = Math.round(el.offsetTop / 8);
    rows.set(y, [...(rows.get(y) ?? []), el]);
  }
  const col = new Map<HTMLElement, { i: number; n: number }>();
  rows.forEach((row) => row.sort((a, b) => a.offsetLeft - b.offsetLeft).forEach((el, i) => col.set(el, { i, n: row.length })));
  return col;
}

/** Build every motion on the page. Returns the teardown. */
function build({ entrance }: { entrance: boolean }) {
  const wide = matchMedia(WIDE).matches;
  const handles: Scrub[] = [];
  const undo: (() => void)[] = [];
  const claimed = new Set<Element>();
  const add = (o: ScrubOptions) => handles.push(scrub(o));
  const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
  const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)];
  const pageEntered = entered();
  /** On the first screen of a page that may play its entrance: plays over time instead of the scroll. */
  const firstScreen = (el: Element, after = pageEntered) => (entrance && window.scrollY < 40 && el.getBoundingClientRect().top < innerHeight ? { after } : undefined);
  const tl = () => gsap.timeline({ paused: true });

  /* ---------- home: the two pins, first, since they change the layout everything else measures ---------- */
  const handoff = matchMedia(PIN_MEDIA).matches ? buildHandoff() : null;
  if (handoff) undo.push(handoff);
  const track = buildTrack();
  if (track) undo.push(track);
  // Not pins, but they change the layout too: the points stack, the steps spread out along their path.
  const stack = buildStack();
  if (stack) undo.push(stack);
  if (document.querySelector("#how-it-works .steps-line")) {
    document.documentElement.classList.add("cm-path");
    undo.push(() => document.documentElement.classList.remove("cm-path"));
  }

  /* ---------- global: the header's progress line ---------- */
  const bar = $(".header-progress");
  if (bar) {
    bar.style.display = "block";
    undo.push(() => bar.style.removeProperty("display"));
    add({ trigger: document.documentElement, start: 0, end: "max", kind: "pass", free: true, targets: [bar], tl: tl().fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 1 }) });
  }

  /* ---------- home: under 900px, the window's sill draws on scroll (the hand-off does the rest) ---------- */
  const hero0 = $("#hero");
  const sill = handoff ? null : $<SVGSVGElement>("#hero .vhero-sill");
  if (sill && hero0 && !matchMedia(PIN_MEDIA).matches) {
    // From the top of the page: undrawn at first, drawn over the first 240px of scroll.
    add({
      trigger: hero0,
      start: "top top",
      end: "+=240",
      kind: "pass",
      targets: [sill],
      draw: (p) => {
        if (p < 0) sill.style.removeProperty("clip-path");
        else sill.style.clipPath = p < 1 ? `inset(0 ${((1 - p) * 100).toFixed(2)}% 0 0)` : "";
      },
    });
  }
  {
    // Trust: the statements rise in turn, and each divider draws down once its statement has landed.
    const facts = $$("#trust .trust-row > li");
    if (facts.length) {
      const t = tl()
        .fromTo(facts, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: RISE, ease: EASE.enter, stagger: STAGGER }, 0)
        .fromTo(facts, { "--d": 0 }, { "--d": 1, duration: RISE, ease: EASE.move, stagger: STAGGER }, 0.2);
      const list = facts[0].parentElement!;
      add({ trigger: list, start: "top 98%", end: "top 82%", kind: "enter", targets: facts, tl: t, mark: list, timed: firstScreen(list, wait(pageEntered, 900)) });
      facts.forEach((f) => claimed.add(f));
    }
  }

  /* ---------- headlines ---------- */
  for (const h of $$("main h1.display, main h2.display")) {
    if (h.closest("#hero, form, dialog, [data-no-split]")) continue;
    // The partnership headline is the hand-off's: it rises in with the film (pins.ts).
    if (handoff && h.closest(".handoff-intro")) continue;
    const split = splitLines(h);
    if (!split) continue;
    undo.push(split.undo);
    const t = tl();
    split.lines.forEach((line, i) => {
      t.fromTo(line, { y: Math.min(TRAVEL, line.offsetHeight), opacity: 0 }, { y: 0, opacity: 1, duration: RISE, ease: EASE.enter }, i * STAGGER);
    });
    const targets: (HTMLElement | SVGElement)[] = [...split.lines];
    if (split.em) {
      // Past the box on every side, so the script's swashes are never cut.
      t.fromTo(split.em, { clipPath: "inset(-0.4em 100% -0.4em -0.3em)" }, { clipPath: "inset(-0.4em 0% -0.4em -0.3em)", duration: 0.5, ease: EASE.move }, split.emLine * STAGGER + RISE * 0.75);
      targets.push(split.em);
    }
    add({ trigger: h, start: "top 96%", end: "top 76%", kind: "enter", targets, tl: t, mark: h, timed: firstScreen(h) });
    claimed.add(h);
  }

  /* ---------- home: partnership ---------- */
  const sand = $("#how-caremesa-works .panel-sand");
  if (sand && wide) {
    add({ trigger: sand, start: "top bottom", end: "top 45%", kind: "enter", targets: [sand], tl: tl().fromTo(sand, { scale: 0.95 }, { scale: 1, ease: EASE.move, duration: 1 }) });
  }

  /* ---------- let us help: widening (home: opening to full width), then the content rises ---------- */
  const closing = $(".closing");
  if (closing) {
    const bg = $(".closing-bg", closing);
    const bleed = closing.matches(".closing-bleed");
    if (bleed && bg) {
      // From an inset card, 88% wide with 32px corners, to the page's full width.
      closing.style.backgroundColor = "transparent";
      bg.style.display = "block";
      undo.push(() => {
        closing.style.removeProperty("background-color");
        bg.style.removeProperty("display");
      });
      const t = tl().fromTo(bg, { clipPath: "inset(0% 6% 0% 6% round 32px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: EASE.move, duration: 1 });
      add({ trigger: closing, start: "top bottom", end: "top 72%", kind: "enter", targets: [bg], tl: t });
    } else if (wide && bg) {
      closing.style.backgroundColor = "transparent";
      bg.style.display = "block";
      undo.push(() => {
        closing.style.removeProperty("background-color");
        bg.style.removeProperty("display");
      });
      add({ trigger: closing, start: "top bottom", end: "top 80%", kind: "enter", targets: [bg], tl: tl().fromTo(bg, { scaleX: 0.92, scaleY: 0.97 }, { scaleX: 1, scaleY: 1, ease: EASE.move, duration: 1 }) });
    }
    const grid = $(".closing-grid", closing) ?? closing;
    const left = [...grid.children].find((e) => !e.matches(".closing-bg"));
    const parts = [...(left?.children ?? [])].filter((e) => !e.matches("h2")) as HTMLElement[];
    const card = $(".callback-card", closing);
    if (card) parts.push(card);
    if (parts.length) {
      const t = tl().fromTo(parts, { y: RISE_Y, opacity: 0 }, { y: 0, opacity: 1, duration: RISE, ease: EASE.enter, stagger: STAGGER });
      // Home: only once the block has opened. Done before the caregiver sets the button (figure-layer).
      const [a, z] = bleed ? (wide ? ["top 78%", "top 64%"] : ["top 88%", "top 66%"]) : wide ? ["top 86%", "top 70%"] : ["top 96%", "top 76%"];
      add({ trigger: closing, start: a, end: z, kind: "enter", targets: parts, tl: t });
      parts.forEach((p) => claimed.add(p));
    }
  }

  /* ---------- home: cost in brief ---------- */
  const cost = $(".cost-brief");
  if (cost && wide) {
    add({ trigger: cost, start: "top bottom", end: "top 70%", kind: "enter", targets: [cost], tl: tl().fromTo(cost, { y: 40 }, { y: 0, ease: EASE.enter, duration: 1 }) });
  }
  for (const u of $$('[data-bm="underline"]')) {
    const stroke = $<SVGElement>(".brush-u-stroke", u);
    if (!stroke) continue;
    const t = tl().fromTo(stroke, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: EASE.move, duration: 1 });
    add({ trigger: u, start: "center 75%", end: "center 50%", kind: "enter", targets: [stroke], tl: t, mark: u });
  }

  /* ---------- rises: lists, cards, rows ---------- */
  const rise = (items: HTMLElement[]) => {
    const col = columns(items);
    for (const el of items) {
      if (claimed.has(el)) continue;
      claimed.add(el);
      const { i, n } = col.get(el) ?? { i: 0, n: 1 };
      const t = tl().fromTo(el, { y: RISE_Y, opacity: 0 }, { y: 0, opacity: 1, duration: RISE, ease: EASE.enter }, i * STAGGER);
      // Every member of a row spans the same time, so they keep their stagger along one scroll window.
      t.set({}, {}, RISE + (n - 1) * STAGGER);
      add({ trigger: el, start: "top 98%", end: "top 80%", kind: "enter", targets: [el], tl: t, mark: el, timed: firstScreen(el) });
    }
  };
  for (const group of $$('main [data-bm="rise"]')) rise([...group.children] as HTMLElement[]);
  rise($$("main section:not(:first-of-type) .card:not(.svc)").filter((c) => !c.matches('[data-bm="rise"]') && !c.querySelector('[data-bm="rise"]') && !c.closest(".closing")));

  /* ---------- service cards elsewhere: tile parallax, gestures (home's are the track's) ---------- */
  if (wide) {
    for (const art of $$<SVGGElement>(".svc svg[data-tile] [data-tile-art]")) {
      if (art.closest("#services")) continue;
      const svg = art.ownerSVGElement!;
      add({ trigger: svg, start: "top bottom", end: "bottom top", kind: "pass", targets: [art], tl: tl().fromTo(art, { y: 6 }, { y: -6, ease: "none", duration: 1 }) });
    }
  }
  for (const svg of $$<SVGSVGElement>("svg[data-tile]")) {
    if (svg.closest("#services")) continue;
    const g = bindGesture(svg);
    if (!g) continue;
    const header = !svg.closest(".svc");
    if (header) {
      // A service page's header illustration: its one gesture as the page loads into view.
      if (!entrance) continue;
      const o = { g: 0 };
      const t = tl().to(o, { g: 1, duration: 1.6, ease: EASE.move, onUpdate: () => g.draw(o.g) });
      add({ trigger: svg, start: 0, end: 1, kind: "pass", targets: [], tl: t, timed: { after: wait(pageEntered, 300) } });
      undo.push(() => g.draw(0));
      continue;
    }
    // One gesture as the tile passes the middle of the screen, back at rest at both ends.
    add({ trigger: svg, start: "center 72%", end: "center 28%", kind: "pass", targets: [], draw: (p) => g.draw(p < 0 ? 0 : p) });
  }

  /* ---------- footer reveal ---------- */
  const footer = $<HTMLElement>("footer#contact");
  if (footer && wide) {
    const root = document.documentElement;
    // Only where the whole footer fits on the screen with room to spare; checked again on every resize.
    const fit = () => root.classList.toggle("cm-footer-reveal", footer.offsetHeight < innerHeight * 0.85);
    fit();
    // Keyboard focus in the footer while the page still covers it: go to the end, where it is all in view.
    const onFocus = (e: FocusEvent) => {
      const max = root.scrollHeight - innerHeight;
      if (root.classList.contains("cm-footer-reveal") && footer.contains(e.target as Node) && window.scrollY < max - 2) jumpTo(max);
    };
    document.addEventListener("focusin", onFocus);
    window.addEventListener("resize", fit);
    undo.push(() => {
      root.classList.remove("cm-footer-reveal");
      document.removeEventListener("focusin", onFocus);
      window.removeEventListener("resize", fit);
    });
  }

  const unlisten = listen();
  ScrollTrigger.refresh();

  return () => {
    unlisten();
    handles.forEach((h) => h.kill());
    // Last in, first out: headlines put back after their motions are gone.
    undo.reverse().forEach((u) => u());
    ScrollTrigger.refresh();
  };
}

export function ScrollMotion() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    // Where the preloader covered the first paint, the first screen may still play its entrance.
    const entrance = initialLoad ? !document.documentElement.classList.contains("cm-skip") : true;
    initialLoad = false;
    let teardown: (() => void) | null = null;
    let first = true;
    let width = window.innerWidth;
    let timer = 0;
    let dead = false;

    const on = () => {
      if (teardown || dead || !motionAllowed()) return;
      teardown = build({ entrance: entrance && first });
      first = false;
    };
    const off = () => {
      teardown?.();
      teardown = null;
    };
    // Lines are found from the layout: wait for the fonts, then split again on any change of width.
    if (document.fonts.status === "loaded") on();
    else document.fonts.ready.then(on);
    const onResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!teardown) return;
        off();
        on();
      }, 200);
    };
    window.addEventListener("resize", onResize);
    const un = subscribeMotion(() => (motionAllowed() ? on() : off()));
    return () => {
      dead = true;
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      un();
      off();
    };
  }, [pathname]);

  return null;
}

export default ScrollMotion;
