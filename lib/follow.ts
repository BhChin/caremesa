/*
 * How every live caregiver follows the scroll (the figure pass): one eased value per figure, moved
 * once per animation frame toward where the scroll is. Nothing is set from a scroll event itself, so a
 * mouse-wheel tick becomes a glide over several frames, and the value settles without overshoot.
 *
 * FOLLOW is the share of the remaining distance covered in one 60 fps frame (0.12). At any other frame
 * rate the same curve is kept: after dt ms the remaining distance is (1 - FOLLOW)^(dt / 16.67).
 *
 * The frames come from the GSAP ticker: the one requestAnimationFrame loop that Lenis and
 * ScrollTrigger already run on (components/motion/SmoothScroll.tsx).
 */

export const FOLLOW = 0.12;
const FRAME = 1000 / 60;
/** Closer than this (in progress), the value is there. */
const SNAP = 1e-4;

/** `cur` moved toward `to` for a frame of `dt` ms. */
export function follow(cur: number, to: number, dt: number) {
  const k = 1 - Math.pow(1 - FOLLOW, Math.max(0, Math.min(dt, 100)) / FRAME);
  const v = cur + (to - cur) * k;
  return Math.abs(to - v) < SNAP ? to : v;
}

/** Timed moves (sitting down, standing up): `t` (0 to 1) moved toward `to` at a rate of one per `ms`. */
export function toward(t: number, to: number, dt: number, ms: number) {
  const s = Math.max(0, Math.min(dt, 100)) / ms;
  return to > t ? Math.min(to, t + s) : Math.max(to, t - s);
}
