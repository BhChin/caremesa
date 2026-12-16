/*
 * Scroll-linked motion for the page itself (not the caregiver: that is lib/scroll-clock.ts). One
 * helper, `scrub`, used by every motion in components/motion/ScrollMotion.tsx:
 *
 * - The motion is a paused GSAP timeline (or a draw function). A ScrollTrigger with `scrub: SCRUB`
 *   moves a proxy from 0 to 1 between `start` and `end`, and the timeline is set to the proxy. So it
 *   runs forward and backward with the scroll, and stops where the scroll stops. ScrollTrigger
 *   measures its start and end on refresh only: nothing reads layout while scrolling.
 * - "enter" motions end in place: at progress 1 every inline style they set is removed again. What is
 *   on screen when the motion is built (a reload part way down, a resize) is simply in place, and
 *   stays so until it has left the screen.
 * - "pass" motions (parallax, gestures) are continuous: they have no hidden state.
 * - will-change is set only while a motion is between its ends, and removed at either end.
 * - Settled: keyboard focus inside a section, or an anchor to it, puts every motion in that section
 *   in its final state at once (no style at all) until it has left the screen.
 *
 * Client only.
 */
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { SCRUB } from "@/lib/motion";

type El = HTMLElement | SVGElement;

export type ScrubOptions = {
  trigger: Element;
  start: string | number;
  end: string | number;
  kind: "enter" | "pass";
  /** The motion, as a paused timeline over `targets`. */
  tl?: gsap.core.Timeline;
  /** Or as a function of progress. Called with 1 / nothing when settled or in place. */
  draw?: (p: number) => void;
  /** Elements whose inline styles the motion owns: cleared at rest, promoted while moving. */
  targets: El[];
  /** Mirror progress here as data-bm-p while not in place (tests read it). */
  mark?: HTMLElement;
  /** Never settled by focus or anchors (the header's progress line). */
  free?: boolean;
  /** Play once over time instead of following the scroll (page-load entrances at the top). */
  timed?: { after: Promise<void> };
};

export type Scrub = { trigger: Element; settle(): void; kill(): void; free: boolean };

const CLEAR = "transform,opacity,clipPath,willChange,visibility,--d";
const all = new Set<Scrub>();
const visible = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < innerHeight;
};

export function scrub(o: ScrubOptions): Scrub {
  const proxy = { p: 0 };
  let settled = false;
  let last = NaN;
  let promoted = false;
  let dead = false;

  const promote = (on: boolean) => {
    if (on === promoted) return;
    promoted = on;
    for (const t of o.targets) t.style.willChange = on ? "transform, opacity" : "";
  };
  // Promoted only while it is really moving: dropped once the scrub has come to rest.
  const idle = gsap.delayedCall(0.2, () => promote(false)).pause();
  const rest = () => {
    promote(false);
    if (o.tl) gsap.set(o.targets, { clearProps: CLEAR });
    else o.draw?.(o.kind === "enter" ? 1 : -1);
    if (o.mark) delete o.mark.dataset.bmP;
  };
  const render = () => {
    if (dead) return;
    const p = settled ? 1 : proxy.p;
    if (p === last) return;
    last = p;
    if (settled || (o.kind === "enter" && p >= 1)) return rest();
    promote(p > 0 && p < 1);
    if (!o.timed) idle.restart(true);
    if (o.tl) o.tl.progress(p);
    else o.draw?.(p);
    if (o.mark) o.mark.dataset.bmP = p.toFixed(3);
  };

  let tween: gsap.core.Tween | undefined;
  let watch: ScrollTrigger | undefined;

  if (o.timed) {
    // Hidden under the preloader or before the first paint of a new route; plays when the page enters.
    const tl = o.tl!;
    tl.progress(0);
    promote(true);
    if (o.mark) o.mark.dataset.bmP = "0.000";
    o.timed.after.then(() => {
      if (dead || settled) return;
      tl.eventCallback("onComplete", () => {
        settled = true;
        rest();
      });
      tl.play(0);
    });
  } else {
    tween = gsap.to(proxy, {
      p: 1,
      ease: "none",
      scrollTrigger: { trigger: o.trigger, start: o.start, end: o.end, scrub: SCRUB },
      onUpdate: render,
    });
    const st = tween.scrollTrigger!;
    // Straight to where the scroll is (no catch-up on build).
    proxy.p = st.progress;
    tween.progress(st.progress);
    if (o.kind === "enter" && st.start <= 0) {
      // On the first screen of the page: there is no scroll to bring it in, so it is simply in place, always.
      settled = true;
      tween.scrollTrigger?.kill();
      tween.kill();
      tween = undefined;
      render();
    } else {
      if (o.kind === "enter" && st.progress < 1 && visible(o.trigger)) settled = true;
      render();
    }
    // Settled lasts until it has left the screen.
    if (tween) watch = ScrollTrigger.create({
      trigger: o.trigger,
      start: "top bottom",
      end: "bottom top",
      onToggle: (s) => {
        if (!s.isActive && settled) {
          settled = false;
          render();
        }
      },
    });
  }

  const handle: Scrub = {
    trigger: o.trigger,
    free: !!o.free,
    settle() {
      if (settled || dead) return;
      settled = true;
      if (o.timed) o.tl!.progress(1);
      last = NaN;
      render();
      if (o.timed) rest();
    },
    kill() {
      if (dead) return;
      dead = true;
      all.delete(handle);
      tween?.scrollTrigger?.kill();
      tween?.kill();
      watch?.kill();
      idle.kill();
      o.tl?.kill();
      rest();
    },
  };
  all.add(handle);
  return handle;
}

/** Everything in the section around `el` (or inside `el` itself) in its final state. Returns whether any moved. */
export function settleAround(el: Element) {
  const section = el.closest("section, footer, [data-fx-section]") ?? el;
  let hit = false;
  all.forEach((s) => {
    if (s.free) return;
    if (section.contains(s.trigger) || s.trigger.contains(el)) {
      hit = true;
      s.settle();
    }
  });
  return hit;
}

let listening = 0;
const onFocus = (e: FocusEvent) => {
  const el = e.target as HTMLElement;
  // A mouse press focuses too, before its click: moving the thing then would make the click miss.
  if (!el.matches?.(":focus-visible")) return;
  if (settleAround(el)) requestAnimationFrame(() => el.scrollIntoView?.({ block: "nearest" }));
};
const settleHash = (hash: string) => {
  const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  if (target) settleAround(target);
};
const onHash = () => settleHash(location.hash);
const onClick = (e: MouseEvent) => {
  const a = (e.target as Element | null)?.closest?.("a[href*='#']") as HTMLAnchorElement | null;
  if (a && a.pathname === location.pathname) settleHash(a.hash);
};

/** Listen for focus and anchors while any motion is built. Returns the remover. */
export function listen() {
  if (!listening++) {
    document.addEventListener("focusin", onFocus);
    document.addEventListener("click", onClick, { capture: true });
    window.addEventListener("hashchange", onHash);
  }
  return () => {
    if (--listening) return;
    document.removeEventListener("focusin", onFocus);
    document.removeEventListener("click", onClick, { capture: true });
    window.removeEventListener("hashchange", onHash);
  };
}
