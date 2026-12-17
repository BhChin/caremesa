/*
 * The caregiver's moments, as pure functions of scroll progress: p and the page's geometry in, one
 * frame out. Nothing here keeps state or reads a clock, so every moment runs backward exactly as it
 * runs forward and holds still wherever the visitor stops.
 *
 * In each, the caregiver stands on something the visitor can see (the step line, the top edge of the
 * form card or the cost band), never leaves it, and fades in and stays whole: they are never cut off
 * by an edge. The soles of their feet (SOLE) are exactly on it in every frame.
 *
 * What is carried is placed FROM the hand: the pose is worked out first, then the element is put where
 * that pose's hand is. Positions are in page pixels.
 */
import { S, mixP, walk, type Pose } from "@/components/figure/poses";
import { bendFor, bow, clamp, handsTo, lerp, nearHand, seg, type Hand } from "@/components/figure/rig";
import { SOLE } from "@/components/figure/shape";

export type Box = { left: number; right: number; top: number; bottom: number };
/** An element away from its place. `held`: in the hand, rather than on its way from it. */
export type Moved = { el: HTMLElement; dx: number; dy: number; held: boolean };
export type Frame = {
  pose: Pose;
  x: number;
  y: number;
  /** Pixels per figure unit. */
  sc: number;
  flip: boolean;
  alpha: number;
  /** The button away from its place, if it is. */
  item?: Moved;
};

/** A standing caregiver is about this tall in figure units, and this wide either side of their middle. */
export const POSE_H = 487;
export const HALF = 62;

/** Steps are longer than the rig's natural stride, so the legs stay calm at scrolling speed. */
const STRIDE = 1.7;
const step = (x: number, sc: number) => (x / (sc * 124 * STRIDE)) * Math.PI;
const u01 = (p: number, a: number, b: number) => clamp((p - a) / (b - a), 0, 1);

/** Walking from x0 to x1 as u goes 0 to 1, out of a stand at the start and into one at the end. */
function stroll(u: number, x0: number, x1: number, sc: number) {
  const x = lerp(x0, x1, u);
  const ease = Math.min(0.3, (100 * sc) / Math.max(1, Math.abs(x1 - x0)));
  const k = Math.max(seg(u, 1 - ease, 1), 1 - seg(u, 0, ease));
  const w = walk(step(Math.abs(x - x0), sc));
  return { x, pose: k > 0 ? mixP(w, S.side, k) : w };
}

/* ---------- walk the path between the steps ---------- */

/**
 * The S-curve, sampled: page positions every SAMPLE px down, with the length along it so far. It
 * passes each anchor with an upright tangent, so between two anchors it is a half cosine: it crosses
 * the middle at its steepest and stands straight at each anchor (the start, every step, the end).
 */
export type Curve = { ys: number; xs: Float64Array; len: Float64Array; total: number; y0: number; y1: number };
const SAMPLE = 3;

export function makeCurve(anchors: [number, number][]): Curve {
  const y0 = anchors[0][1];
  const y1 = anchors[anchors.length - 1][1];
  const n = Math.max(2, Math.ceil((y1 - y0) / SAMPLE) + 1);
  const xs = new Float64Array(n);
  const len = new Float64Array(n);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const y = Math.min(y1, y0 + i * SAMPLE);
    while (k < anchors.length - 2 && y > anchors[k + 1][1]) k++;
    const [xa, ya] = anchors[k];
    const [xb, yb] = anchors[k + 1];
    const t = yb > ya ? clamp((y - ya) / (yb - ya), 0, 1) : 1;
    xs[i] = xa + (xb - xa) * (1 - Math.cos(Math.PI * t)) / 2;
    if (i) len[i] = len[i - 1] + Math.hypot(xs[i] - xs[i - 1], Math.min(y1, y0 + i * SAMPLE) - Math.min(y1, y0 + (i - 1) * SAMPLE));
  }
  return { ys: SAMPLE, xs, len, total: len[n - 1], y0, y1 };
}

/** The point on the curve at page height y: where it is, how far along, and which way it runs (unit x of the tangent). */
export function curveAt(c: Curve, y: number) {
  const n = c.xs.length;
  const f = clamp((y - c.y0) / c.ys, 0, n - 1);
  const i = Math.min(n - 2, Math.floor(f));
  const u = f - i;
  const x = c.xs[i] + (c.xs[i + 1] - c.xs[i]) * u;
  const s = c.len[i] + (c.len[i + 1] - c.len[i]) * u;
  const dx = c.xs[i + 1] - c.xs[i];
  const tx = dx / Math.max(1e-6, Math.hypot(dx, c.ys));
  return { x, y: Math.min(c.y1, Math.max(c.y0, y)), s, tx };
}

/** The curve as SVG path data, relative to (ox, oy). */
export function curvePath(c: Curve, ox: number, oy: number) {
  let d = "";
  for (let i = 0; i < c.xs.length; i++) d += `${i ? "L" : "M"}${(c.xs[i] - ox).toFixed(1)} ${(Math.min(c.y1, c.y0 + i * c.ys) - oy).toFixed(1)}`;
  return d;
}

/**
 * The caregiver at the curve's tip, `tipY` down the page. Walking where the curve runs sideways, facing
 * the way it runs; turning to face the visitor where it stands straight (at the start and at each step,
 * where the turn about is hidden), and opening their arms in the logo's pose at its end.
 */
export function walkPath(p: number, c: Curve, tipY: number, sc: number): Frame & { s: number } {
  const at = curveAt(c, tipY);
  const front = 1 - seg(Math.abs(at.tx), 0.06, 0.45);
  let pose = mixP(walk(step(at.s, sc)), S.stand, front);
  pose = mixP(pose, S.heart, seg(at.s / Math.max(1, c.total), 0.93, 1));
  return { pose, x: at.x, y: at.y - SOLE * sc, sc, flip: at.tx < 0, alpha: u01(p, 0, 0.04), s: at.s };
}

/* ---------- set the button into the form ---------- */

const HAND = 104;

/**
 * The caregiver fades in on the card's outer corner with the button, walks in along its top edge until
 * they are over the button's place, bows and lets it down over the edge. It slides down into the form,
 * and they walk back out to the corner and stand there. `radius` is the card's corner.
 */
export function setButton(p: number, el: HTMLElement, place: Box, card: Box, radius: number, sc: number): Frame {
  const IN = 0.34;
  const BOW = 0.44;
  const DOWN = 0.7;
  const y = card.top - SOLE * sc;
  const corner = card.right - radius - HALF * sc;
  const gx = place.right - 6;
  const gy = (place.top + place.bottom) / 2;
  const stop = Math.min(gx + HAND * sc, corner);
  // Carried just clear of the edge, and let down until it rests on it.
  const half = (place.bottom - place.top) / 2;
  const low: Hand = [HAND, (card.top - half - y) / sc];
  const high: Hand = [HAND, Math.min(low[1] - 10 / sc, -24)];
  const b = bendFor(low);
  const two = (pose: Pose, h: Hand) => handsTo(pose, [h[0] - 8, h[1] + 10], h);
  const alpha = u01(p, 0, 0.08);
  const hold = (pose: Pose, x: number): Frame => {
    const h = nearHand(pose);
    return { pose, x, y, sc, flip: true, alpha, item: { el, dx: x - h[0] * sc - gx, dy: y + h[1] * sc - gy, held: true } };
  };
  if (p < IN) {
    const s = stroll(u01(p, 0.08, IN), corner, stop, sc);
    return hold(two(s.pose, high), s.x);
  }
  if (p < BOW) {
    const u = seg(p, IN, BOW);
    return hold(two(bow(S.side, b * u), [HAND, lerp(high[1], low[1], u)]), stop);
  }
  if (p < DOWN) {
    const k = seg(p, BOW, DOWN);
    const pose = mixP(two(bow(S.side, b), low), S.side, seg(p, BOW, BOW + 0.1));
    const dx = stop - HAND * sc - gx;
    return { pose, x: stop, y, sc, flip: true, alpha, item: { el, dx: dx * (1 - k), dy: (y + low[1] * sc - gy) * (1 - k), held: false } };
  }
  const s = stroll(u01(p, DOWN, 0.94), stop, corner, sc);
  return { pose: p > 0.94 ? mixP(S.side, S.stand, seg(p, 0.94, 1)) : s.pose, x: s.x, y, sc, flip: false, alpha };
}

/* ---------- arrive: walk in along an edge and stand ---------- */

/** Where a caregiver stands at the right end of a box's top edge: clear of its rounded corner. */
export const cornerX = (box: Box, radius: number, sc: number) => box.right - radius - HALF * sc;

/**
 * The caregiver fades in on the box's top edge a short way in from where they will stand, walks along
 * it to the right end (clear of the rounded corner) and turns to face the visitor, standing. One
 * continuous move: the walk eases in and out, the turn blends through the poses. Used for the cost
 * band, and for the form card where it has no room beside the text to set its button (under 1024px).
 * `walk` (px) is how far in they start: less where text close above leaves room only at the corner.
 */
export function arrive(p: number, box: Box, radius: number, sc: number, walk = 260): Frame {
  const y = box.top - SOLE * sc;
  const x1 = cornerX(box, radius, sc);
  const x0 = Math.max(box.left + radius + HALF * sc, x1 - Math.min(walk, 0.45 * (box.right - box.left)));
  const s = stroll(u01(p, 0, 0.8), x0, x1, sc);
  const turn = seg(p, 0.84, 1);
  return { pose: turn > 0 ? mixP(S.side, S.stand, turn) : s.pose, x: s.x, y, sc, flip: false, alpha: u01(p, 0, 0.1) };
}
