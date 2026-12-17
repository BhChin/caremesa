/*
 * A figure's path data for one pose: the prototype's Fig().draw, as a pure function so the same
 * code renders on the server (first frame, static illustrations) and redraws in the browser.
 */
import { brush } from "./brush";
import type { Pose } from "./poses";

/** Body color, the slightly darker shade for far-side limbs, and the head. */
export type FigureColors = { body: string; far?: string; head?: string };

/** Paint order: far arm, far leg, far foot, torso, near leg, near foot, near arm. The head is last. */
export const PARTS = ["aL", "lL", "fL", "torso", "lR", "fR", "aR"] as const;
export type Part = (typeof PARTS)[number];
export const FAR: ReadonlySet<Part> = new Set<Part>(["aL", "lL", "fL"]);

export const HEAD_R = 42;
/** The soft shadow under a figure's feet, in figure units: the still drawings and the figure layer draw the same. */
export const SHADOW = { rx: 92, ry: 13, opacity: 0.16 } as const;
/** The head is drawn this far above the pose's head point. */
export const HEAD_LIFT = 16;
/** Half the hip width of a figure facing us (poses.ts "stand"): the far foot points fully outward there. */
const FRONT_HW = 19;
/** The underside of the feet, in figure units: what rests on a line or an edge. */
export const SOLE = 227;

const foot = (fx: number, fy: number, dir: number) => brush([fx, fy], [fx + dir * 15, fy + 2], [fx + dir * 32, fy + 3], 25, 20);

export function shape(a: Pose): Record<Part, string> & { hx: number; hy: number } {
  const s = [a[2], a[3]] as const;
  const p = [a[4], a[5]] as const;
  const sw = a[6];
  const hw = a[7];
  const mid = [(s[0] + p[0]) / 2, (s[1] + p[1]) / 2] as const;
  // Feet: forward in profile, outward when facing us (hip width). The far foot turns between the two
  // through pointing at the viewer (foreshortened to a round toe), never flipping in one frame.
  const dl = Math.cos(Math.PI * Math.min(1, hw / FRONT_HW));
  return {
    torso: brush(s, mid, p, 100, 84),
    // slightly fuller at the hand
    aL: brush([s[0] - sw, s[1] + 8], [a[8], a[9]], [a[10], a[11]], 32, 16, 1.18),
    aR: brush([s[0] + sw, s[1] + 8], [a[12], a[13]], [a[14], a[15]], 32, 16, 1.18),
    lL: brush([p[0] - hw, p[1]], [a[16], a[17]], [a[18], a[19]], 46, 24),
    fL: foot(a[18], a[19], dl),
    lR: brush([p[0] + hw, p[1]], [a[20], a[21]], [a[22], a[23]], 46, 24),
    fR: foot(a[22], a[23], 1),
    hx: a[0],
    hy: a[1] - HEAD_LIFT,
  };
}

/** The group transform: the prototype's place(). */
export const placeAttr = (x: number, y: number, sc: number, flip?: boolean) =>
  `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${flip ? -sc : sc} ${sc})`;

/** Where a carried object hangs: the near hand. */
export const carryAttr = (a: Pose) => `translate(${a[14].toFixed(1)} ${a[15].toFixed(1)})`;
