/*
 * The scroll clock: one loop that turns scroll position into progress for the figure layer's moments.
 * A track's progress is a pure function of where its element is on the page:
 *
 *   0 when the element's top is `start` of the way down the screen (85% unless the track says), 1 at
 *   the end of its range.
 *
 * - The range is at least 70% of the screen height and at least RANGE_PX, so on a normal screen it
 *   ends with the element near the top rather than at 35%. A track may set its own (`range`). Near the
 *   foot of the page it ends where the page stops scrolling, so every track can reach 1.
 * - Fully reversible, no timers. The drawn value follows the scroll exactly the way GSAP's
 *   `scrub: SCRUB` does (lib/motion.ts): every change of the scroll starts a power3.out catch-up of
 *   SCRUB seconds from wherever the drawn value is. Stopping holds that exact moment.
 * - On screen at the very top of the page: there is no scroll to drive it in, so it is simply in
 *   place, always.
 * - Settled: keyboard focus inside it, Tab, an anchor, find-in-page, the back button or a reload part way down
 *   put it at 1 at once. It stays there until it has left the screen.
 * - Flung: a track with `fades` whose progress moves more than FLING within 200ms does not race
 *   through. `fade` goes to 0 (FADE_MS), progress is set straight to the scroll, `fade` comes back.
 * - Resizing re-evaluates at the current scroll position, without easing there.
 *
 * Layout is never read per frame. Element positions are measured from the layout (offsets, so the
 * transforms of anything animating never skew them) when something can have moved them: a
 * ScrollTrigger refresh, a resize, a change in the page's height (an answer opening, fonts
 * arriving). Every frame then works from the cached page positions and scrollY alone.
 *
 * Client only. Nothing runs with motion off: its users remove their tracks.
 */
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { SCRUB } from "@/lib/motion";

export type Range = {
  /** Where the element's top is when progress is 0, as a share of the screen height from the top. */
  start: number;
  /** How far the page scrolls from 0 to 1, as a share of the screen height. */
  span: number;
};

export type Track = {
  /** Its top edge sets the range. */
  el: HTMLElement;
  fades?: boolean;
  /** Its own range, if not the default. */
  range?: Range;
  /** Called with the drawn progress whenever something may have changed. Never hold state in it. */
  draw(p: number, t: Live): void;
};

export type Live = Track & {
  /** Where the scroll is, and the eased value drawn. */
  raw: number;
  p: number;
  fade: number;
  flung: boolean;
  settled: boolean;
  /** Element box in the viewport, from the cached page position and the current scroll. */
  top: number;
  bottom: number;
  fresh: boolean;
  /** The cached page position and height. */
  pageTop: number;
  height: number;
  /** The scrub in progress: from `from` to `to`, started at `t0`. */
  from: number;
  to: number;
  t0: number;
};

export const START = 0.85;
const MIN_SCREENS = 0.7;
const RANGE_PX = 620;
const SCRUB_MS = SCRUB * 1000;
const scrubEase = gsap.parseEase("power3.out");
const FLING = 0.4;
const FLING_MS = 200;
export const FADE_MS = 150;
/** A scroll with no wheel, touch, key or pointer behind it that moves this far in one frame is a jump. */
const JUMP_PX = 120;
const INPUT_MS = 1500;
const SCROLL_KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const tracks = new Set<Live>();
const after = new Set<(now: number, dt: number) => void>();
let history: { t: number; y: number }[] = [];
let W = 0;
let H = 0;
let maxY = 0;
let lastY = 0;
let lastT = 0;
let lastInput = -Infinity;
let running = false;
/** Layout must be measured again before the next frame is drawn. */
let dirty = true;
/** Bumped on every measure: anything that caches page positions compares against it. */
let stamp = 0;
let ro: ResizeObserver | null = null;

/** An element's box on the page, from the layout: transforms (its own or its ancestors') never change it. */
export function pageBox(el: HTMLElement) {
  let left = 0;
  let top = 0;
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) {
    left += e.offsetLeft;
    top += e.offsetTop;
  }
  return { left, top, right: left + el.offsetWidth, bottom: top + el.offsetHeight };
}

/** Scroll range [start, end] of an element whose top is at page position `top`. */
export function rangeOf(top: number, h = H, max = maxY, r?: Range): [number, number] {
  let start = top - (r?.start ?? START) * h;
  const len = r ? r.span * h : Math.max(MIN_SCREENS * h, Math.min(RANGE_PX, START * h - 80));
  let end = Math.min(start + len, max);
  if (end - start < 0.35 * h) start = end - 0.35 * h;
  end = Math.max(end, start + 1);
  return [start, end];
}

const progress = (t: Live, y: number) => {
  if (t.pageTop < H) return 1;
  const [a, b] = rangeOf(t.pageTop, H, maxY, t.range);
  return clamp01((y - a) / (b - a));
};

/** Read the layout. Only when it may have changed, never per frame. */
function measure() {
  const h = document.documentElement.clientHeight;
  const w = document.documentElement.clientWidth;
  const resized = h !== H || w !== W;
  H = h;
  W = w;
  maxY = document.documentElement.scrollHeight - h;
  tracks.forEach((t) => {
    const b = pageBox(t.el);
    t.pageTop = b.top;
    t.height = b.bottom - b.top;
    const [a, e] = rangeOf(t.pageTop, H, maxY, t.range);
    t.el.dataset.figRange = `${Math.round(a)},${Math.round(e)}`;
  });
  dirty = false;
  stamp++;
  return resized;
}

/** Ask for a fresh measure before the next frame. */
export function invalidate() {
  dirty = true;
}
/** Changes whenever positions are measured again. */
export const layoutStamp = () => stamp;

function place(t: Live) {
  t.top = t.pageTop - lastY;
  t.bottom = t.top + t.height;
}

const onScreen = (t: Live) => t.bottom > 0 && t.top < H;

function settle(t: Live) {
  t.settled = true;
  t.flung = false;
  t.raw = t.p = t.fade = t.from = t.to = 1;
  t.draw(1, t);
}

function tick() {
  const now = performance.now();
  const dt = Math.min(now - lastT, 100);
  lastT = now;
  const prevY = lastY;
  lastY = window.scrollY;
  const moved = lastY !== prevY;
  // Every frame, at rest too: a fling is measured from where the page was resting just before it,
  // so a first frame that already covers half a moment still counts.
  history.push({ t: now, y: lastY });
  history = history.filter((h) => now - h.t <= FLING_MS);
  const easing = !dirty && [...tracks].some((t) => t.fresh || t.p !== t.raw || t.fade < 1);
  if (!moved && !easing && !dirty) {
    after.forEach((f) => f(now, dt));
    return;
  }
  const resized = dirty ? measure() : false;
  const y0 = history[0].y;
  const jumped = Math.abs(lastY - prevY) > JUMP_PX && now - lastInput > INPUT_MS;

  tracks.forEach((t) => {
    place(t);
    const raw = progress(t, lastY);
    if (jumped && onScreen(t)) return settle(t);
    if (t.settled) {
      if (onScreen(t)) return t.draw(1, t);
      t.settled = false;
      t.p = t.from = t.to = raw;
    }
    t.raw = raw;
    if (t.fresh || resized) {
      t.fresh = false;
      t.p = t.from = t.to = raw;
    }
    const fast = !!t.fades && Math.abs(raw - progress(t, y0)) > FLING;
    if (fast) t.flung = true;
    if (t.flung) {
      t.fade = Math.max(0, t.fade - dt / FADE_MS);
      if (t.fade === 0) {
        t.p = t.from = t.to = raw;
        if (!fast) t.flung = false;
      }
    } else {
      t.fade = Math.min(1, t.fade + dt / FADE_MS);
      // The scrub: a new scroll position restarts the catch-up from where the drawn value is.
      if (raw !== t.to) {
        t.from = t.p;
        t.to = raw;
        // Started a frame ago, as a GSAP scrub tween would be by its first render: restarted at `now`,
        // a scroll that changes every frame would never move the drawn value at all.
        t.t0 = now - dt;
      }
      const k = Math.min(1, (now - t.t0) / SCRUB_MS);
      t.p = k >= 1 ? t.to : t.from + (t.to - t.from) * scrubEase(k);
      if (Math.abs(t.to - t.p) < 0.0005) t.p = t.to;
    }
    t.draw(t.p, t);
  });
  after.forEach((f) => f(now, dt));
}

const onInput = () => {
  lastInput = performance.now();
};
const onKey = (e: KeyboardEvent) => {
  // Moving focus: everything is in place before it moves, so the browser scrolls to where things
  // really are. What is off screen goes back to the clock on the next frame.
  if (e.key === "Tab") tracks.forEach(settle);
  else if (SCROLL_KEYS.has(e.key) && !(e.target as HTMLElement | null)?.closest?.("input,textarea,select,[contenteditable]")) onInput();
};
const onFocus = (e: FocusEvent) => {
  const el = e.target as HTMLElement;
  // A mouse press focuses too, before its click: moving the thing then would make the click miss.
  if (!el.matches(":focus-visible")) return;
  let hit = false;
  tracks.forEach((t) => {
    if (!t.el.contains(el)) return;
    hit ||= t.p < 1;
    settle(t);
  });
  if (hit) requestAnimationFrame(() => el.scrollIntoView?.({ block: "nearest" }));
};
const settleInside = (hash: string) => {
  const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  if (target) tracks.forEach((t) => target.contains(t.el) && settle(t));
};
const onHash = () => settleInside(location.hash);
const onClick = (e: MouseEvent) => {
  const a = (e.target as Element | null)?.closest?.("a[href*='#']") as HTMLAnchorElement | null;
  if (a && a.pathname === location.pathname) settleInside(a.hash);
};

function start() {
  if (running) return;
  running = true;
  lastT = performance.now();
  lastY = window.scrollY;
  history = [];
  dirty = true;
  window.addEventListener("wheel", onInput, { passive: true });
  window.addEventListener("touchmove", onInput, { passive: true });
  window.addEventListener("keydown", onKey, { capture: true });
  window.addEventListener("hashchange", onHash);
  window.addEventListener("resize", invalidate);
  document.addEventListener("focusin", onFocus);
  document.addEventListener("click", onClick, { capture: true });
  ScrollTrigger.addEventListener("refresh", invalidate);
  // The page's height changes when an answer opens, an error line appears or fonts arrive.
  ro = new ResizeObserver(invalidate);
  ro.observe(document.body);
  gsap.ticker.add(tick);
}
function stop() {
  running = false;
  gsap.ticker.remove(tick);
  window.removeEventListener("wheel", onInput);
  window.removeEventListener("touchmove", onInput);
  window.removeEventListener("keydown", onKey, { capture: true });
  window.removeEventListener("hashchange", onHash);
  window.removeEventListener("resize", invalidate);
  document.removeEventListener("focusin", onFocus);
  document.removeEventListener("click", onClick, { capture: true });
  ScrollTrigger.removeEventListener("refresh", invalidate);
  ro?.disconnect();
  ro = null;
}

/** Put an element on the clock. What is on screen when it joins, part way down a page, is in place. */
export function addTrack(track: Track): Live {
  const t: Live = { ...track, raw: 0, p: 0, fade: 1, flung: false, settled: false, top: 0, bottom: 0, fresh: true, pageTop: 0, height: 0, from: 0, to: 0, t0: 0 };
  tracks.add(t);
  start();
  lastY = window.scrollY;
  measure();
  place(t);
  if (onScreen(t)) settle(t);
  else {
    t.raw = t.p = t.from = t.to = progress(t, lastY);
    t.draw(t.p, t);
  }
  return t;
}

export function removeTrack(t: Live) {
  tracks.delete(t);
  delete t.el.dataset.figRange;
  if (!tracks.size && !after.size) stop();
}

/** Called every frame after the tracks, with the frame's time. Returns the remover. */
export function onFrame(f: (now: number, dt: number) => void) {
  after.add(f);
  start();
  return () => {
    after.delete(f);
    if (!tracks.size && !after.size) stop();
  };
}

export const viewport = () => ({ W, H, y: lastY });
