/*
 * The limb shape, ported unchanged from caremesa-home-polished.html.
 *
 * One clean closed contour per limb: offset both sides of a quadratic curve that passes through
 * the joint, drop any points that fold back on tight bends, add round ends, then run a smooth
 * curve through the midpoints so there are no facets. Do not replace this with SVG strokes or
 * lower the sample count: the fold removal and the smoothing are what keep the edges clean.
 */

export type Pt = readonly [number, number];

type Sample = {
  x: number;
  y: number;
  tx: number;
  ty: number;
  nx: number;
  ny: number;
  r: number;
};

const PI = Math.PI;
const N = 40;

/**
 * A tapered, curved brush shape from A through M to B.
 * @param w0 width at A
 * @param w1 width at B
 * @param bulb optional fullness at the B end (1.18 for a hand)
 * @returns SVG path data
 */
export function brush(A: Pt, M: Pt, B: Pt, w0: number, w1: number, bulb?: number): string {
  // control point so the quadratic passes through M at t = .5
  const cx = 2 * M[0] - (A[0] + B[0]) / 2;
  const cy = 2 * M[1] - (A[1] + B[1]) / 2;
  const S: Sample[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const m = 1 - t;
    const x = m * m * A[0] + 2 * m * t * cx + t * t * B[0];
    const y = m * m * A[1] + 2 * m * t * cy + t * t * B[1];
    let dx = 2 * m * (cx - A[0]) + 2 * t * (B[0] - cx);
    let dy = 2 * m * (cy - A[1]) + 2 * t * (B[1] - cy);
    let d = Math.hypot(dx, dy);
    if (d < 1e-4) {
      dx = B[0] - A[0];
      dy = B[1] - A[1];
      d = Math.hypot(dx, dy) || 1;
    }
    dx /= d;
    dy /= d;
    let r = (w0 + (w1 - w0) * t) / 2;
    if (bulb && t > 0.78) {
      const e = (t - 0.78) / 0.22;
      r *= 1 + (bulb - 1) * e * e * (3 - 2 * e);
    }
    S.push({ x, y, tx: dx, ty: dy, nx: -dy, ny: dx, r });
  }

  // one side of the outline, skipping points that step backwards along the curve
  const side = (sign: number) => {
    const out: [number, number][] = [];
    let last: [number, number] | null = null;
    for (let j = 0; j <= N; j++) {
      const o = S[j];
      const p: [number, number] = [o.x + sign * o.nx * o.r, o.y + sign * o.ny * o.r];
      if (!last || (p[0] - last[0]) * o.tx + (p[1] - last[1]) * o.ty > 0.02 || j === N) {
        out.push(p);
        last = p;
      }
    }
    return out;
  };

  const L = side(1);
  const R = side(-1);
  const f = S[0];
  const l = S[N];
  const pts: [number, number][] = L.slice();
  let a: number;
  for (let k = 1; k < 8; k++) {
    a = (k * PI) / 8;
    pts.push([l.x + l.r * (Math.cos(a) * l.nx + Math.sin(a) * l.tx), l.y + l.r * (Math.cos(a) * l.ny + Math.sin(a) * l.ty)]);
  }
  for (let k = R.length - 1; k >= 0; k--) pts.push(R[k]);
  for (let k = 1; k < 8; k++) {
    a = (k * PI) / 8;
    pts.push([f.x + f.r * (-Math.cos(a) * f.nx - Math.sin(a) * f.tx), f.y + f.r * (-Math.cos(a) * f.ny - Math.sin(a) * f.ty)]);
  }

  const n = pts.length;
  const F = (v: number) => v.toFixed(2);
  const mid = (p: readonly number[], q: readonly number[]) => F((p[0] + q[0]) / 2) + " " + F((p[1] + q[1]) / 2);
  let s = "M" + mid(pts[n - 1], pts[0]);
  for (let k = 0; k < n; k++) s += "Q" + F(pts[k][0]) + " " + F(pts[k][1]) + " " + mid(pts[k], pts[(k + 1) % n]);
  return s + "Z";
}
