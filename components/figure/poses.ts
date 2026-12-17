/*
 * Poses: the `S` table from caremesa-figure-on-page.html, with the same numbers.
 *
 * A pose is a flat array of 24 numbers so two poses blend with one loop (mixP). Units are
 * figure-local: feet on y 215, head drawn 16 above h. +x is the way a figure faces; flip the
 * figure's group (place(..., flip)) to face the other way. `sw` and `hw` are half the shoulder
 * and hip widths: non-zero when the figure faces us, zero in profile.
 */
import type { Pt } from "./brush";

export type { Pt };
/** [joint, end] of an arm or leg. The limb starts at the shoulder or hip. */
export type Limb = readonly [Pt, Pt];

export type Pose = readonly [
  hx: number,
  hy: number,
  sx: number,
  sy: number,
  px: number,
  py: number,
  sw: number,
  hw: number,
  aLjx: number,
  aLjy: number,
  aLx: number,
  aLy: number,
  aRjx: number,
  aRjy: number,
  aRx: number,
  aRy: number,
  lLjx: number,
  lLjy: number,
  lLx: number,
  lLy: number,
  lRjx: number,
  lRjy: number,
  lRx: number,
  lRy: number,
];

/** The readable form a pose is written in. */
export type PoseSpec = {
  /** head point (the head is drawn 16 above it) */
  h: Pt;
  /** shoulder */
  s: Pt;
  /** hip */
  p: Pt;
  /** half shoulder width */
  sw?: number;
  /** half hip width */
  hw?: number;
  /** far arm */
  aL: Limb;
  /** near arm */
  aR: Limb;
  /** far leg */
  lL: Limb;
  /** near leg */
  lR: Limb;
};

/** Pose spec to flat array: h(2) s(2) p(2) sw hw aL(4) aR(4) lL(4) lR(4). */
export function P(o: PoseSpec): Pose {
  return [
    o.h[0],
    o.h[1],
    o.s[0],
    o.s[1],
    o.p[0],
    o.p[1],
    o.sw || 0,
    o.hw || 0,
    o.aL[0][0],
    o.aL[0][1],
    o.aL[1][0],
    o.aL[1][1],
    o.aR[0][0],
    o.aR[0][1],
    o.aR[1][0],
    o.aR[1][1],
    o.lL[0][0],
    o.lL[0][1],
    o.lL[1][0],
    o.lL[1][1],
    o.lR[0][0],
    o.lR[0][1],
    o.lR[1][0],
    o.lR[1][1],
  ];
}

/** Blend two poses: u 0 is a, 1 is b. */
export function mixP(a: Pose, b: Pose, u: number): Pose {
  const r = new Array<number>(24);
  for (let i = 0; i < 24; i++) r[i] = a[i] + (b[i] - a[i]) * u;
  return r as unknown as Pose;
}

/** A spec with some fields replaced. */
export const ext = (o: PoseSpec, x: Partial<PoseSpec>): PoseSpec => ({
  ...o,
  ...x,
});

/* ---------- the prototype's poses ---------- */

const front: PoseSpec = {
  h: [0, -207],
  s: [0, -125],
  p: [0, 30],
  sw: 34,
  hw: 19,
  aL: [
    [-60, -44],
    [-60, 34],
  ],
  aR: [
    [60, -44],
    [60, 34],
  ],
  lL: [
    [-21, 125],
    [-24, 215],
  ],
  lR: [
    [21, 125],
    [24, 215],
  ],
};
const side: PoseSpec = {
  h: [8, -207],
  s: [4, -125],
  p: [0, 30],
  aL: [
    [-10, -56],
    [-4, 26],
  ],
  aR: [
    [8, -56],
    [18, 26],
  ],
  lL: [
    [-6, 125],
    [-12, 215],
  ],
  lR: [
    [10, 125],
    [14, 215],
  ],
};
const sit: PoseSpec = {
  h: [-4, -140],
  s: [-8, -58],
  p: [0, 90],
  aL: [
    [14, 10],
    [52, 58],
  ],
  aR: [
    [22, 14],
    [66, 62],
  ],
  lL: [
    [66, 96],
    [66, 215],
  ],
  lR: [
    [80, 88],
    [84, 215],
  ],
};

export const POSE_SPECS = {
  stand: front,
  /** the logo: arms sweep up and curl in over the head */
  heart: ext(front, {
    aL: [
      [-126, -172],
      [-54, -304],
    ],
    aR: [
      [126, -172],
      [54, -304],
    ],
  }),
  waveA: ext(front, {
    h: [5, -207],
    aR: [
      [104, -150],
      [128, -262],
    ],
  }),
  waveB: ext(front, {
    h: [-3, -207],
    aR: [
      [108, -146],
      [70, -266],
    ],
  }),
  holdR: ext(front, {
    aR: [
      [58, -50],
      [62, 22],
    ],
  }),
  holdL: ext(front, {
    aL: [
      [-58, -50],
      [-62, 22],
    ],
  }),
  side,
  /** Not in the prototype: facing us beside a doorway, the near hand resting on its frame at
   *  shoulder height (hand at about x 124, y -120). The home hero's arch. */
  holdDoor: ext(front, {
    h: [6, -207],
    s: [4, -125],
    aL: [
      [-54, -44],
      [-52, 34],
    ],
    aR: [
      [84, -98],
      [124, -120],
    ],
  }),
  reach: {
    h: [54, -190],
    s: [32, -114],
    p: [0, 30],
    aL: [
      [90, -70],
      [142, -40],
    ],
    aR: [
      [96, -84],
      [150, -52],
    ],
    lL: [
      [-30, 122],
      [-74, 215],
    ],
    lR: [
      [36, 120],
      [42, 215],
    ],
  },
  support: ext(side, {
    h: [10, -207],
    s: [6, -125],
    aL: [
      [72, -72],
      [142, -50],
    ],
    aR: [
      [78, -86],
      [150, -60],
    ],
  }),
  sit,
  sitReach: ext(sit, {
    h: [6, -136],
    s: [0, -56],
    aL: [
      [54, -28],
      [108, -40],
    ],
    aR: [
      [60, -38],
      [118, -52],
    ],
  }),
  rise: {
    h: [34, -207],
    s: [30, -125],
    p: [26, 30],
    aL: [
      [66, -80],
      [108, -48],
    ],
    aR: [
      [72, -92],
      [118, -60],
    ],
    lL: [
      [20, 125],
      [14, 215],
    ],
    lR: [
      [32, 125],
      [36, 215],
    ],
  },
  sitLean: ext(sit, {
    h: [14, -136],
    s: [4, -56],
    aL: [
      [28, 6],
      [70, 40],
    ],
    aR: [
      [34, 4],
      [84, 30],
    ],
  }),
  talkA: ext(sit, {
    h: [16, -137],
    s: [4, -56],
    aL: [
      [28, 6],
      [70, 40],
    ],
    aR: [
      [52, -30],
      [92, -92],
    ],
  }),
  talkB: ext(sit, {
    h: [12, -135],
    s: [4, -56],
    aL: [
      [28, 6],
      [70, 40],
    ],
    aR: [
      [60, -22],
      [112, -70],
    ],
  }),
  sitTable: ext(sit, {
    aL: [
      [20, 6],
      [70, 30],
    ],
    aR: [
      [30, 0],
      [96, 28],
    ],
  }),
  sitNod: ext(sit, {
    h: [2, -132],
    aL: [
      [20, 6],
      [70, 30],
    ],
    aR: [
      [30, 0],
      [96, 28],
    ],
  }),
  kneel: {
    h: [34, -130],
    s: [22, -50],
    p: [0, 100],
    aL: [
      [64, -4],
      [116, 6],
    ],
    aR: [
      [70, -14],
      [126, -6],
    ],
    lL: [
      [-10, 196],
      [-96, 206],
    ],
    lR: [
      [70, 98],
      [74, 215],
    ],
  },

} satisfies Record<string, PoseSpec>;

export type PoseName = keyof typeof POSE_SPECS;

export const S = Object.fromEntries(Object.entries(POSE_SPECS).map(([k, v]) => [k, P(v)])) as Record<PoseName, Pose>;

/**
 * Walking is generated, not keyed: feet plant and lift, arms counter-swing, the body bobs.
 * One stride is a phase of 2 PI. The scene engine ties phase to distance travelled, so feet
 * do not slide. `carry` holds the near arm still (a bag in hand).
 */
export function walk(ph: number, carry?: boolean): Pose {
  const PI = Math.PI;
  // The head and body bob 4.6 units a step: 1 to 2px at the sizes the site draws a walking figure.
  const bob = -4.6 * Math.abs(Math.sin(ph));
  const s: Pt = [6, -125 + bob];
  const p: Pt = [0, 30 + bob];
  const leg = (a: number): Limb => {
    const x = 62 * Math.cos(a);
    const lift = Math.max(0, -Math.sin(a));
    const y = 215 - 34 * lift;
    return [
      [x / 2 + 16 + 24 * lift, (30 + bob + y) / 2 - 4],
      [x, y],
    ];
  };
  const arm = (a: number): Limb => {
    const c = Math.cos(a);
    return [
      [s[0] + 24 * c - 8, s[1] + 72],
      [s[0] + 50 * c, s[1] + 142 - 14 * Math.abs(c)],
    ];
  };
  return P({
    h: [11, -207 + bob],
    s,
    p,
    aL: arm(ph),
    aR: carry
      ? [
          [s[0] + 16, s[1] + 70],
          [s[0] + 30, s[1] + 138],
        ]
      : arm(ph + PI),
    lL: leg(ph + PI),
    lR: leg(ph),
  });
}
