/*
 * The prototype's small helpers around the pose table, with the same numbers
 * (caremesa-figure-on-page.html): easing curves for scroll-scrubbed choreography, and walking
 * variants that give the arms a job.
 */
import { P, S, mixP, walk, type Pose } from "./poses";

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** The prototype's curves. Used only for positions along a scroll range (scrubbed, not timed). */
export const E = {
  lin: (u: number) => u,
  io: (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  o: (u: number) => 1 - Math.pow(1 - u, 3),
  i: (u: number) => u * u * u,
} as const;
export type Ease = keyof typeof E;

/** Progress of `t` through [a, b], eased. */
export const seg = (t: number, a: number, b: number, e: Ease = "io") => E[e](clamp((t - a) / (b - a), 0, 1));

/** Walking variants: the same generated walk, different jobs for the arms. Offsets are from the shoulder. */
export function arms(base: Pose, l: readonly number[], r: readonly number[], lean = 0): Pose {
  const a = base.slice();
  const sx = a[2] + lean;
  const sy = a[3];
  a[2] = sx;
  a[0] += lean * 1.5;
  a[8] = sx + l[0];
  a[9] = sy + l[1];
  a[10] = sx + l[2];
  a[11] = sy + l[3];
  a[12] = sx + r[0];
  a[13] = sy + r[1];
  a[14] = sx + r[2];
  a[15] = sy + r[3];
  return a as unknown as Pose;
}

/** Holding something overhead. */
const UP_L = [-34, -58, -16, -150] as const;
const UP_R = [36, -58, 24, -150] as const;

export const walkCarry = (ph: number) => arms(walk(ph), UP_L, UP_R);
/** Leaning forward, towing something behind. */
export const walkPull = (ph: number) => arms(walk(ph), [-44, 34, -96, 30], [-38, 22, -88, 14], 16);
/** Standing, still holding the thing overhead. */
export const carryStand = arms(S.side, UP_L, UP_R);

/** Where the raised hands are, and where the feet are, in figure units. */
export const HAND_Y = -275;
export const HAND_X = 4;
export const FEET = 222;

/** Walking phase for a figure at screen x, so feet do not slide. */
export const phase = (x: number, dir: number, scale: number) => ((dir * x) / (scale * 124)) * Math.PI;

/* ---------- hands that reach a point (the figure layer's jobs) ---------- */

export type Hand = readonly [x: number, y: number];

/** Upper arm and forearm, figure units. */
const UPPER = 68;
const LOWER = 84;
const REACH = UPPER + LOWER - 4;

/** Bowed low over bent knees, to set something down at its feet. */
const BEND: Pose = P({
  h: [98, -34],
  s: [62, 30],
  p: [-46, 95],
  aL: [[70, 100], [70, 170]],
  aR: [[84, 100], [84, 180]],
  lL: [[34, 130], [-12, 215]],
  lR: [[50, 128], [14, 215]],
});

/** How far to bow (0 to 1) for the near hand to reach `to`. */
export function bendFor(to: Hand): number {
  for (let b = 0; b < 1; b += 0.02) {
    const a = mixP(S.side, BEND, b);
    if (Math.hypot(to[0] - a[2], to[1] - (a[3] + 8)) <= REACH) return b;
  }
  return 1;
}
export const bow = (base: Pose, b: number): Pose => (b > 0 ? mixP(base, BEND, b) : base);

/** Where the elbow goes, hanging below the line from shoulder to hand. */
function elbow(sx: number, sy: number, [hx, hy]: Hand): Hand {
  const dx = hx - sx;
  const dy = hy - sy;
  const d = Math.max(Math.hypot(dx, dy), 1);
  const along = clamp((d * d + UPPER * UPPER - LOWER * LOWER) / (2 * d), -UPPER, d);
  const off = Math.sqrt(Math.max(0, UPPER * UPPER - along * along));
  // The perpendicular that points down and back.
  const s = dx >= 0 ? 1 : -1;
  return [sx + (dx / d) * along - (s * dy * off) / d, sy + (dy / d) * along + (s * dx * off) / d];
}

/** A pose with its hands moved `u` of the way from where they are to the given points (far, near). */
export function handsTo(a: Pose, far: Hand | null, near: Hand | null, u = 1): Pose {
  const m = a.slice();
  const put = (to: Hand, sw: number, i: number) => {
    const h: Hand = [lerp(a[i + 2], to[0], u), lerp(a[i + 3], to[1], u)];
    const e = elbow(a[2] + sw, a[3] + 8, h);
    m[i] = lerp(a[i], e[0], u);
    m[i + 1] = lerp(a[i + 1], e[1], u);
    m[i + 2] = h[0];
    m[i + 3] = h[1];
  };
  if (far) put(far, -a[6], 8);
  if (near) put(near, a[6], 12);
  return m as unknown as Pose;
}

/** The near hand's place in a pose. */
export const nearHand = (a: Pose): Hand => [a[14], a[15]];
/** Halfway between the hands (something held overhead in both). */
export const bothHands = (a: Pose): Hand => [(a[10] + a[14]) / 2, (a[11] + a[15]) / 2];
