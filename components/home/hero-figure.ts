/*
 * The hero hand-off's caregiver, as pure functions of the pin's progress p (0 to 1) and the measured
 * geometry: nothing here keeps state or reads a clock, so it runs backward exactly as it runs forward
 * and holds still wherever the visitor stops. components/motion/pins.ts measures, calls `scene` every
 * frame, and draws the result with `FigureView` (and the window itself).
 *
 *   0.00 to 0.40  the film shrinks toward the right into its window; she fades in at the window's
 *                 lower left corner, both hands on the frame's edge, and walks with it (her steps
 *                 follow the distance the corner travels). The window is tilted -3 degrees and held
 *                 4px up while carried.
 *   0.40 to 0.55  she sets it down: the tilt eases to 0 and it settles the 4px; her hands let go; the
 *                 sill draws under it, left to right.
 *   0.55 to 0.75  she reaches up and nudges the frame level (one small touch), then carries the pot
 *                 behind the window to the sill's right end, sets it there, and walks back. While her
 *                 body is in line with the window she is behind it, so she never crosses the film,
 *                 its marker or its pause button.
 *   0.75 to 1.00  she turns to the film and sits on the sill's left end, settled.
 *
 * The pin is one screen of scroll long (--handoff-len, globals.css). The partnership headline comes up
 * on the left from 0.42, once the film is in its window (components/motion/pins.ts).
 *
 * Positions are in the stage's pixels. Figure units are the rig's (a standing figure is 487 tall).
 */
import { S, mixP, walk, type Pose } from "@/components/figure/poses";
import { bendFor, bow, clamp, handsTo, lerp, type Hand } from "@/components/figure/rig";
import { FAR, HEAD_R, PARTS, shape, type Part } from "@/components/figure/shape";
import { C } from "@/lib/brand";
import { ease } from "@/lib/motion";
import { FIG_AT } from "./HeroDecor";

/** The tilt while carried, in degrees. Asked for explicitly: past lib/motion.ts's ROTATE (2) by one degree. */
const TILT = -3;
/** How far the window is held up while carried, in px. */
const LIFT = 4;
/** The nudge: the most the frame turns under her touch, in degrees, and back. */
const NUDGE = 0.5;
/** Her steps are longer than the rig's natural stride, so the legs stay calm. */
const STRIDE = 1.7;
/** Half her width, in figure units: what must clear the window's edge for her to be in front of it. */
const HALF = 50;

const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a), 0, 1);
const io = (v: number, a: number, b: number) => ease.inOut(span(v, a, b));
/**
 * A sine in-out, for the window's travel only. Its fastest point is 1.57 times its average speed
 * (the site's inOut curve peaks near 2.9 times), which keeps her walk, tied to that travel, calm.
 */
const glide = (v: number, a: number, b: number) => (1 - Math.cos(Math.PI * span(v, a, b))) / 2;

/** Measured on every refresh, with nothing transformed. */
export type HeroGeo = {
  /** The stage (the full-bleed frame). */
  W: number;
  H: number;
  /** The window's final place in the stage, from the slot. */
  X: number;
  Y: number;
  w: number;
  h: number;
  /** The frame's scale at the end, its translation, and the local inset (t r b l) that crops it to the window. */
  s: number;
  tx: number;
  ty: number;
  inset: readonly [number, number, number, number];
  /** Pixels per figure unit. */
  u: number;
  /** How far the sill runs past the window's sides, px. */
  sillOut: number;
  /** The furthest right her origin may go and keep her whole on screen. */
  maxX: number;
};

export type Win = {
  /** 0 full-bleed, 1 the window. */
  e: number;
  sc: number;
  tilt: number;
  lift: number;
  /** The window's rectangle (before the tilt) and its middle, which the tilt turns about. */
  left: number;
  top: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
  /** The frame's clip, in its own (unscaled) pixels. */
  clip: string;
};

export type FigFrame = {
  /** Her origin in stage px. */
  x: number;
  y: number;
  pose: Pose;
  /** Facing left. */
  flip: boolean;
  alpha: number;
  /** Behind the window (her body is in line with it). */
  behind: boolean;
  /** The pot: where its base is, in stage px, whether she holds it, and its opacity. */
  pot: { x: number; y: number; held: boolean; alpha: number };
};

export type Scene = { win: Win; fig: FigFrame; sill: number };

/** The window at p. */
export function windowAt(p: number, g: HeroGeo): Win {
  const e = glide(p, 0, 0.4);
  const down = io(p, 0.4, 0.55);
  const nudge = NUDGE * Math.sin(Math.PI * span(p, 0.572, 0.6));
  const tilt = TILT * io(p, 0.04, 0.24) * (1 - down) + nudge;
  const lift = -LIFT * span(p, 0.02, 0.2) * (1 - down);
  const sc = lerp(1, g.s, e);
  const [t, r, b, l] = g.inset.map((v) => v * e);
  const lw = g.W - l - r;
  const lh = g.H - t - b;
  const left = g.tx * e + sc * l;
  const top = g.ty * e + sc * t + lift;
  const width = sc * lw;
  const height = sc * lh;
  // The arch: the top corners' radius is 38% of the window's width; the bottom ones 6px.
  const R = 0.38 * lw * e;
  const B = (6 * e) / sc;
  const f = (v: number) => v.toFixed(2);
  const clip = e > 0 ? `inset(${f(t)}px ${f(r)}px ${f(b)}px ${f(l)}px round ${f(R)}px ${f(R)}px ${f(B)}px ${f(B)}px)` : "";
  return { e, sc, tilt, lift, left, top, width, height, cx: left + width / 2, cy: top + height / 2, clip };
}

/** A point turned with the window. */
function turn(w: Win, x: number, y: number): Hand {
  const a = (w.tilt * Math.PI) / 180;
  const dx = x - w.cx;
  const dy = y - w.cy;
  return [w.cx + dx * Math.cos(a) - dy * Math.sin(a), w.cy + dx * Math.sin(a) + dy * Math.cos(a)];
}

/** Stage px to her figure units (facing right). */
const units = (x: number, y: number, ox: number, oy: number, u: number): Hand => [(x - ox) / u, (y - oy) / u];

/** Walking phase for an origin at x: tied to distance, so the feet do not slide. */
const phase = (x: number, u: number) => (x / (u * 124 * STRIDE)) * Math.PI;

/** Where the pot's base rests on the sill, and the point on its rim she holds it by. */
const POT_IN = 34;
const POT_GRIP = 42;

export function scene(p: number, g: HeroGeo): Scene {
  const win = windowAt(p, g);
  const u = g.u;
  const B = g.Y + g.h;
  // Her origin at rest, against the window's final lower left corner: she sits here at the end.
  const restX = g.X + FIG_AT.dx * u;
  const groundY = B + 2 + FIG_AT.dy * u;
  // Behind the window's right part, at the pot's end of the sill.
  const potX = g.X + g.w + g.sillOut - POT_IN * u;
  const potY = B + 1;
  const farX = Math.min(g.X + g.w - 70 * u, g.maxX);

  let x = restX;
  let pose: Pose = S.side;
  let flip = false;
  let behind = false;
  let pot = { x: potX, y: potY, held: false, alpha: 0 };
  const hold = (a: Pose, fx: number, fl: boolean) => {
    const hx = fx + (fl ? -1 : 1) * a[14] * u;
    return { x: hx, y: groundY + a[15] * u + POT_GRIP * u, held: true, alpha: span(p, 0.6, 0.615) };
  };

  if (p < 0.55) {
    // Carrying: she walks with the window's lower left corner, both hands on its edge.
    x = win.left + FIG_AT.dx * u;
    const ph = phase(x, u);
    const stop = io(p, 0.38, 0.47);
    const base = stop > 0 ? mixP(walk(ph), S.side, stop) : walk(ph);
    const grip = 1 - io(p, 0.42, 0.52);
    const bottom = win.top + win.height;
    const near = turn(win, win.left, bottom - 78);
    const far = turn(win, win.left, bottom - 44);
    pose = grip > 0 ? handsTo(base, units(far[0], far[1], x, groundY, u), units(near[0], near[1], x, groundY, u), grip) : base;
  } else if (p < 0.61) {
    // The touch: reach up the frame's edge, one small nudge, and back.
    const r = Math.sin(Math.PI * span(p, 0.555, 0.605));
    const a = mixP(S.side, S.reach, r * 0.6);
    const edge = units(g.X + 4, B - 92, x, groundY, u);
    pose = handsTo(a, null, edge, r);
    if (p > 0.6) pot = hold(pose, x, false);
  } else if (p < 0.665) {
    // To the pot's end, behind the window, the pot in her near hand.
    const k = io(p, 0.61, 0.665);
    x = lerp(restX, farX, k);
    const w = walk(phase(x, u), true);
    const still = Math.max(1 - span(p, 0.61, 0.62), span(p, 0.655, 0.665));
    pose = still > 0 ? mixP(w, S.side, still) : w;
    pot = hold(pose, x, false);
  } else if (p < 0.7) {
    // Sets the pot down on the sill's end, reaching out past the window's edge.
    x = farX;
    const k = Math.sin(Math.PI * span(p, 0.665, 0.7));
    const grip: Hand = units(potX, potY - POT_GRIP * u, x, groundY, u);
    const bent = bow(S.side, bendFor(grip) * k);
    pose = handsTo(bent, null, grip, k);
    const placed = p >= 0.6825;
    pot = placed ? { x: potX, y: potY, held: false, alpha: 1 } : hold(pose, x, false);
  } else if (p < 0.76) {
    // Turns (through facing us, so the turn never jumps) and walks back to the sill's left end.
    const turnK = span(p, 0.7, 0.712);
    const back = io(p, 0.712, 0.752);
    x = lerp(farX, restX, back);
    flip = turnK >= 0.5;
    const facing = 1 - Math.abs(turnK * 2 - 1);
    const w = walk(phase(x, u));
    const still = Math.max(1 - span(p, 0.712, 0.72), span(p, 0.745, 0.752));
    const walking = still > 0 ? mixP(w, S.side, still) : w;
    pose = turnK < 1 ? mixP(S.side, S.stand, facing) : walking;
    pot = { x: potX, y: potY, held: false, alpha: 1 };
  } else {
    // Turns to the film, and sits on the sill's end.
    const turnK = span(p, 0.76, 0.78);
    flip = turnK < 0.5;
    const facing = 1 - Math.abs(turnK * 2 - 1);
    pose = turnK < 1 ? mixP(S.side, S.stand, facing) : mixP(S.side, S.sit, io(p, 0.79, 0.9));
    pot = { x: potX, y: potY, held: false, alpha: 1 };
  }

  if (p >= 0.61 && p < 0.76) {
    // Behind the window while any of her is in line with it (the pot included).
    const reach = Math.max(HALF, (flip ? -pose[14] : pose[14]) + (pot.held ? 34 : 0));
    const front = flip ? x - HALF * u : x + reach * u;
    const backEdge = flip ? x + HALF * u : x - HALF * u;
    behind = flip ? backEdge > g.X : front > g.X;
  }

  return {
    win,
    fig: { x, y: groundY, pose, flip, alpha: span(p, 0.15, 0.3), behind, pot },
    sill: span(p, 0.42, 0.55),
  };
}

/* ---------------------------------------------------------------- drawing */

const NS = "http://www.w3.org/2000/svg";
/** Fade out and back in, and how long progress must be calm before she comes back, ms. */
const FADE_OUT = 140;
const FADE_IN = 220;
const QUIET = 120;

/**
 * Draws a FigFrame into the hero's figure svg (in place of its seated still), and the pot. On a jump
 * of more than 0.35 in one frame, or a fling too fast to follow pose by pose, she fades out where she
 * was, and fades back in at the matching pose once progress has slowed.
 */
export class FigureView {
  private g: SVGGElement;
  private parts = {} as Record<Part, SVGPathElement>;
  private head: SVGCircleElement;
  private still: SVGGElement | null;
  private last: Pose | null = null;
  private shown: FigFrame | null = null;
  /** Fading for a jump: out (to 0), then back in (to 1). */
  private jump = 1;
  private pending: FigFrame | null = null;
  private raf = 0;
  private t0 = 0;
  private phase: "none" | "out" | "wait" | "in" = "none";
  /** When progress last moved too fast to follow. */
  private lastFast = -Infinity;

  constructor(
    private svg: SVGSVGElement,
    private box: HTMLElement,
    private decor: HTMLElement,
    private potEl: SVGSVGElement,
    private rest: { x: number; y: number; potX: number; potY: number },
  ) {
    this.still = svg.querySelector("[data-still]");
    if (this.still) this.still.style.display = "none";
    this.g = document.createElementNS(NS, "g");
    this.g.dataset.live = "";
    for (const k of PARTS) {
      const path = document.createElementNS(NS, "path");
      path.setAttribute("fill", FAR.has(k) ? C.greenFar : C.green);
      this.g.appendChild(path);
      this.parts[k] = path;
    }
    this.head = document.createElementNS(NS, "circle");
    this.head.setAttribute("r", String(HEAD_R));
    this.head.setAttribute("fill", C.orange);
    this.g.appendChild(this.head);
    svg.appendChild(this.g);
  }

  setRest(rest: FigureView["rest"]) {
    this.rest = rest;
  }

  /**
   * The next frame. `fast`: progress jumped (more than 0.35 in a frame) or is moving faster than her
   * poses can be followed (a fling). She then holds her last pose and fades out, waits until progress
   * has slowed for QUIET ms, and fades back in at the pose for where it is then.
   */
  show(f: FigFrame, fast: boolean) {
    if (fast) this.lastFast = performance.now();
    if (fast && this.shown) {
      this.pending = f;
      if (this.phase !== "out" && this.phase !== "wait") this.start("out");
      return;
    }
    if (this.phase === "out" || this.phase === "wait") {
      this.pending = f;
      return;
    }
    this.paint(f);
  }

  private start(phase: "out" | "wait" | "in") {
    this.phase = phase;
    this.t0 = performance.now();
    cancelAnimationFrame(this.raf);
    const from = this.jump;
    const step = (now: number) => {
      if (phase === "wait") {
        // Hidden: back in only once progress has been calm for a moment.
        if (now - this.lastFast < QUIET) {
          this.raf = requestAnimationFrame(step);
          return;
        }
        if (this.pending) this.paint(this.pending);
        this.pending = null;
        this.start("in");
        return;
      }
      const k = Math.min(1, (now - this.t0) / (phase === "out" ? FADE_OUT : FADE_IN));
      this.jump = phase === "out" ? from * (1 - k) : from + (1 - from) * k;
      if (this.shown) this.applyAlpha(this.shown);
      if (phase === "out" && k >= 1) {
        // Out: everything else has already moved on. Wait for calm, then the matching pose, and back in.
        this.start("wait");
        return;
      }
      if (k < 1) this.raf = requestAnimationFrame(step);
      else this.phase = "none";
    };
    this.raf = requestAnimationFrame(step);
  }

  private applyAlpha(f: FigFrame) {
    const a = f.alpha * this.jump;
    this.box.style.opacity = a < 1 ? a.toFixed(3) : "";
    this.potEl.style.opacity = f.pot.held ? (f.pot.alpha * this.jump).toFixed(3) : f.pot.alpha < 1 ? f.pot.alpha.toFixed(3) : "";
  }

  private paint(f: FigFrame) {
    this.shown = f;
    const a = f.pose;
    const b = this.last;
    if (!b || a.some((v, i) => Math.abs(v - b[i]) > 0.05)) {
      const d = shape(a);
      for (const k of PARTS) this.parts[k].setAttribute("d", d[k]);
      this.head.setAttribute("cx", d.hx.toFixed(2));
      this.head.setAttribute("cy", d.hy.toFixed(2));
      this.last = a;
    }
    this.g.setAttribute("transform", f.flip ? "scale(-1 1)" : "");
    this.svg.style.transform = `translate3d(${(f.x - this.rest.x).toFixed(2)}px, ${(f.y - this.rest.y).toFixed(2)}px, 0)`;
    const z = f.behind ? "0" : "";
    this.box.style.zIndex = z;
    this.decor.style.zIndex = f.pot.held ? z : "";
    this.potEl.style.transform = f.pot.held ? `translate3d(${(f.pot.x - this.rest.potX).toFixed(2)}px, ${(f.pot.y - this.rest.potY).toFixed(2)}px, 0)` : "";
    this.applyAlpha(f);
  }

  kill() {
    cancelAnimationFrame(this.raf);
    this.g.remove();
    if (this.still) this.still.style.display = "";
    this.svg.style.transform = "";
    this.box.style.opacity = "";
    this.box.style.zIndex = "";
    this.decor.style.zIndex = "";
    this.potEl.style.transform = "";
    this.potEl.style.opacity = "";
  }
}
