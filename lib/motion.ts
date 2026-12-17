/*
 * Motion tokens, defined once: one easing and timing system for everything that moves. Three
 * durations (200, 400, 700ms) and two curves: ease-out for entering, ease-in-out for moving.
 *
 * - Scroll-linked motion is scrubbed: it follows the scroll with SCRUB seconds of smoothing (GSAP's
 *   `scrub: 0.8`; the figure layer's scroll clock smooths the same way, lib/scroll-clock.ts).
 * - Entrances ease with `power2.out`, moves with `power2.inOut`. CURVES are the same two curves as
 *   cubic-beziers for CSS (power2 is GSAP's cubic), and `ease` as functions for script.
 * - Groups stagger by STAGGER.
 * - Limits for this audience: nothing travels more than TRAVEL px, nothing rotates more than
 *   ROTATE degrees, and paragraphs get no parallax.
 *
 * The CSS custom properties are generated from these values (MOTION_CSS, injected by the root layout).
 */

export const DUR = {
  /** Small state changes: hover, pressed, fades of controls. */
  fast: 200,
  /** A figure hopping onto a card, a panel opening. */
  base: 400,
  /** The longest timed move: a figure walking along the request progress bar, the embrace, the hero. */
  slow: 700,
} as const;

/** Seconds of smoothing for every scroll-linked motion. */
export const SCRUB = 0.8;
/** GSAP eases: entrances and moves. */
export const EASE = { enter: "power2.out", move: "power2.inOut" } as const;
/** Seconds between the members of a group. */
export const STAGGER = 0.08;
/** The furthest anything travels, in px, and the most anything turns, in degrees. */
export const TRAVEL = 48;
export const ROTATE = 2;

/** Cubic-bezier control points of the same two curves: `out` is power2.out, `inOut` power2.inOut. */
export const CURVES = {
  out: [0.33, 1, 0.68, 1],
  inOut: [0.65, 0, 0.35, 1],
} as const;

const css = (c: readonly number[]) => `cubic-bezier(${c.join(",")})`;

export const MOTION_CSS = `:root{--dur-fast:${DUR.fast}ms;--dur-base:${DUR.base}ms;--dur-slow:${DUR.slow}ms;--ease-out:${css(CURVES.out)};--ease-in-out:${css(CURVES.inOut)}}`;

/** A CSS cubic-bezier as a function of t in [0, 1], for script-driven tweens. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(t) - x;
      const d = dx(t);
      if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    // Newton can wander on flat stretches; fall back to bisection.
    if (t < 0 || t > 1 || Math.abs(sx(t) - x) > 1e-3) {
      let lo = 0;
      let hi = 1;
      t = x;
      for (let i = 0; i < 30; i++) {
        if (sx(t) < x) lo = t;
        else hi = t;
        t = (lo + hi) / 2;
      }
    }
    return sy(t);
  };
}

export const ease = {
  out: bezier(...CURVES.out),
  inOut: bezier(...CURVES.inOut),
} as const;

/** Seconds, for GSAP. */
export const sec = (ms: number) => ms / 1000;
