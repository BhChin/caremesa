/*
 * The figure layer: one SVG over the page, in page coordinates, so the caregiver scrolls with the
 * page and can never drift from what is being carried. It draws what moments.ts works out.
 *
 * Scroll is the clock (lib/scroll-clock.ts). Each scroll moment is a pure function of its element's
 * progress: it runs backward when the visitor scrolls back up, and holds still when they stop. Only
 * the walker on the request form's progress bar follows time: it answers the visitor's own Next and Back.
 *
 * Moments: home has three (the path, the cost band, the form card), a service page one, /request one.
 * See jobs.ts. Every scroll moment follows the scroll through the clock's eased value (lib/follow.ts),
 * the same easing as the hero's caregiver, and blends its poses joint by joint (one SVG per caregiver,
 * its parts redrawn from the pose's joints every frame: components/figure/shape.ts).
 *
 * Rules:
 * 1. Content is in place by default: the server markup has no transforms. With motion off (reduced
 *    motion, "Pause animations") the caregivers that stand on an edge (the cost band, the form card)
 *    are drawn once, still, in their final pose; nothing moves.
 * 2. Focus, Tab, anchors, find-in-page and the back button put a moment at its end at once (the clock
 *    does this). Flung past, the caregiver and whatever is carried fade out together, jump to where
 *    the scroll is, and fade back in there.
 * 3. One caregiver at a time. If two moments overlap (a short screen), the later one on the page
 *    waits, faded out, until the earlier one has gone.
 * 4. The caregiver never takes pointer events, and is never over a heading, a card or text.
 */
import { C } from "@/lib/brand";
import { DUR, ease } from "@/lib/motion";
import { STILL_CLASS, motionAllowed, subscribeMotion } from "@/lib/motion-pref";
import { FADE_MS, addTrack, invalidate, layoutStamp, onFrame, pageBox, removeTrack, viewport, type Live, type Range } from "@/lib/scroll-clock";
import { S, mixP, walk, type Pose } from "@/components/figure/poses";
import { FAR, HEAD_R, PARTS, SHADOW, SOLE, placeAttr, shape, type FigureColors, type Part } from "@/components/figure/shape";
import { FEET, lerp, phase, seg } from "@/components/figure/rig";
import { attachLayer, type Job } from "./jobs";
import { HALF, POSE_H, arrive, cornerX, curvePath, makeCurve, setButton, walkPath, type Box, type Curve, type Frame } from "./moments";

const NS = "http://www.w3.org/2000/svg";
const GREEN: FigureColors = { body: C.green, far: C.greenFar };
const CREAM: FigureColors = { body: C.cream, far: C.creamFar };

/** The tallest the caregiver may stand, and the least that still reads as a person. */
const tallest = (W: number) => (W < 768 ? 110 : 160);
const SMALLEST = 56;

/*
 * The button's scroll range. (The path's is its own: the tip is where the middle of the screen is.)
 * The button is set only once
 * the closing block has finished widening and its content has risen (ScrollMotion.tsx), and is done
 * with the card's top edge still well down the screen.
 */
const SET_RANGE: Range = { start: 0.72, span: 0.42 };
/** The cost band's: in from 85% down the screen, standing by the time its top is 40% down. */
const STAND_RANGE: Range = { start: 0.85, span: 0.45 };
/** The path's caregiver: 150px tall, 96 under 900px wide. */
const pathScale = (W: number) => (W < 900 ? 96 : 150) / POSE_H;
/** Only while the steps are laid out for the path (ScrollMotion.tsx sets it). */
const pathOn = () => document.documentElement.classList.contains("cm-path");
/**
 * The clear room above a box's top edge, over the page x span [a, b]: down from the top of `scope`, or
 * from the lowest line of text above the edge inside it that overlaps that span. Measured with the
 * geometry (when the layout may have changed), never per frame.
 */
function roomAbove(box: Box, a: number, b: number, scope: HTMLElement) {
  let floor = pageBox(scope).top;
  const sx = window.scrollX;
  const sy = window.scrollY;
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent?.trim()) continue;
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      if (r.width < 2 || r.height < 2) continue;
      const bottom = r.bottom + sy;
      if (bottom <= box.top + 1 && r.right + sx > a && r.left + sx < b) floor = Math.max(floor, bottom);
    }
  }
  return box.top - floor;
}
/** Scale for the room there is above the line or edge they stand on. Null: not enough room. */
const scaleFor = (room: number, W: number) => {
  const h = Math.min(room - 6, tallest(W));
  return h < SMALLEST ? null : h / POSE_H;
};

class LayerFigure {
  /** The outer group (shown); `g` inside it is placed and scaled. */
  readonly wrap: SVGGElement;
  readonly g: SVGGElement;
  private parts = {} as Record<Part, SVGPathElement>;
  private head: SVGCircleElement;
  /** Invisible points at the far and near hands: tests compare what is carried with them. */
  private grips: SVGCircleElement[] = [];
  /** The soft shadow under its feet (the still drawings have the same). */
  private foot: SVGEllipseElement;
  private pose: Pose | null = null;
  private at = "";
  private shown = false;
  private alpha = 1;

  constructor(svg: SVGSVGElement, col: FigureColors) {
    this.wrap = document.createElementNS(NS, "g");
    this.wrap.style.display = "none";
    this.g = document.createElementNS(NS, "g");
    this.wrap.appendChild(this.g);
    this.foot = document.createElementNS(NS, "ellipse");
    this.foot.setAttribute("cy", String(FEET));
    this.foot.setAttribute("rx", String(SHADOW.rx));
    this.foot.setAttribute("ry", String(SHADOW.ry));
    this.foot.setAttribute("fill", C.ink);
    this.foot.setAttribute("opacity", String(SHADOW.opacity));
    this.g.appendChild(this.foot);
    for (const k of PARTS) {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("fill", FAR.has(k) ? (col.far ?? col.body) : col.body);
      this.g.appendChild(p);
      this.parts[k] = p;
    }
    this.head = document.createElementNS(NS, "circle");
    this.head.setAttribute("r", String(HEAD_R));
    this.head.setAttribute("fill", col.head ?? C.orange);
    this.g.appendChild(this.head);
    for (const side of ["far", "near"]) {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("r", "1");
      c.setAttribute("fill", "none");
      c.dataset.hand = side;
      this.g.appendChild(c);
      this.grips.push(c);
    }
    svg.appendChild(this.wrap);
  }
  /** Rebuild the path strings only when the pose has really changed. */
  draw(a: Pose) {
    const b = this.pose;
    if (b && (a === b || a.every((v, i) => Math.abs(v - b[i]) < 0.05))) return;
    const d = shape(a);
    for (const k of PARTS) this.parts[k].setAttribute("d", d[k]);
    // For the figure pass's recordings only (scripts/figure-pass): the joints, when a recorder asks.
    if ((window as { __figProbe?: boolean }).__figProbe) this.g.dataset.pose = a.map((v) => v.toFixed(2)).join(",");
    this.head.setAttribute("cx", String(d.hx));
    this.head.setAttribute("cy", String(d.hy));
    this.foot.setAttribute("cx", String((a[18] + a[22]) / 2 + 8));
    this.grips.forEach((c, i) => {
      c.setAttribute("cx", a[10 + i * 4].toFixed(2));
      c.setAttribute("cy", a[11 + i * 4].toFixed(2));
    });
    this.pose = a;
  }
  opacity(o: number) {
    if (o === this.alpha) return;
    this.wrap.style.opacity = o >= 1 ? "" : o.toFixed(3);
    this.alpha = o;
  }
  place(x: number, y: number, sc: number, flip = false) {
    const t = placeAttr(x, y, sc, flip);
    if (t !== this.at) this.g.setAttribute("transform", t);
    this.at = t;
  }
  get visible() {
    return this.shown;
  }
  show(on: boolean) {
    if (on === this.shown) return;
    this.wrap.style.display = on ? "" : "none";
    this.shown = on;
  }
  remove() {
    this.wrap.remove();
  }
}

type Runtime = {
  job: Job;
  track?: Live;
  fig?: LayerFigure;
  /** This frame's drawing, and how visible the one-at-a-time rule lets it be (0 to 1). */
  frame?: Frame;
  turn: number;
  /** A fling is in progress that takes a carried element with it. */
  swept: boolean;
  /** What was last drawn, to skip identical frames. */
  sig: string;
  from: number;
  to: number;
  t0: number;
  facing: boolean;
  /** Page geometry, measured when the layout may have changed (layoutStamp), never per frame. */
  geo?: Geo;
  geoAt: number;
  /** The path's scroll range, kept in step with its geometry. */
  range?: Range;
};

type Geo = {
  el: Box;
  curve?: Curve;
  card?: Box;
  block?: Box;
  radius?: number;
  button?: HTMLElement;
  home?: Box;
  /** The steps: badge, its text, and the page height of the step's middle. */
  steps?: { badge: HTMLElement; text: HTMLElement | null; y: number }[];
  /** How far apart the steps are. */
  gap?: number;
  /** An edge to stand on (the cost band, the form card): the scale that fits above it, or null. */
  sc?: number | null;
  /** How far along that edge they walk in (px). */
  walk?: number;
};

export function createLayer(svg: SVGSVGElement) {
  let enabled = false;
  let stopFrames: (() => void) | undefined;
  const rts = new Map<Job, Runtime>();
  let figN = 0;
  const fig = (rt: Runtime) => {
    if (!rt.fig) {
      rt.fig = new LayerFigure(svg, rt.job.el.closest(".on-dark") ? CREAM : GREEN);
      rt.fig.wrap.dataset.figOf = `${rt.job.spec.type}#${++figN}`;
      rt.job.el.dataset.figIs = rt.fig.wrap.dataset.figOf;
    }
    return rt.fig;
  };
  /** An element's box on the page, from the layout (lib/scroll-clock.ts pageBox). */
  const box = (el: Element): Box => pageBox(el as HTMLElement);

  /** The runtime's geometry, measured again only when the clock has measured the layout again. */
  function geoOf(rt: Runtime): Geo {
    if (rt.geo && rt.geoAt === layoutStamp()) return rt.geo;
    const { el, spec } = rt.job;
    const g: Geo = { el: box(el) };
    if (spec.type === "walkPath") {
      if (pathOn()) {
        const { W, H } = viewport();
        const pad = parseFloat(getComputedStyle(el).paddingTop) || 0;
        const items = [...el.querySelectorAll<HTMLElement>(".steps > li")].map(box);
        const ol = box(el.querySelector(".steps")!);
        const w = g.el.right - g.el.left;
        // Wide: across the middle, out to the side away from each step's text. Narrow: in the strip
        // left of the steps.
        const c = W < 900 ? g.el.left + 48 : g.el.left + w / 2;
        const A = W < 900 ? 22 : w * 0.3;
        const y0 = g.el.top + pad;
        const mids = items.map((r) => (r.top + r.bottom) / 2);
        const anchors: [number, number][] = [[c, y0], ...mids.map((y, i): [number, number] => [c + (i % 2 ? -A : A), y]), [c, Math.max(ol.bottom, y0 + 1)]];
        g.curve = makeCurve(anchors);
        g.gap = mids.length > 1 ? mids[1] - mids[0] : H * 0.6;
        const badges = [...el.querySelectorAll<HTMLElement>("[data-fig-badge]")];
        g.steps = badges.map((badge, i) => ({ badge, text: badge.nextElementSibling as HTMLElement | null, y: mids[i] ?? y0 }));
        const svg = el.querySelector<SVGSVGElement>(".how-curve")!;
        const path = el.querySelector<SVGPathElement>("[data-fig-curve]")!;
        svg.setAttribute("viewBox", `0 0 ${w.toFixed(0)} ${(g.el.bottom - g.el.top).toFixed(0)}`);
        path.setAttribute("d", curvePath(g.curve, g.el.left, g.el.top));
        path.style.strokeDasharray = `${g.curve.total.toFixed(1)}`;
        // Progress 0 with the path's start at the middle of the screen, 1 with its end there.
        if (rt.range) {
          const start = 0.5 - pad / H;
          const span = Math.max(0.35, (g.curve.y1 - g.curve.y0) / H);
          if (Math.abs(rt.range.start - start) > 1e-4 || Math.abs(rt.range.span - span) > 1e-4) {
            rt.range.start = start;
            rt.range.span = span;
            invalidate();
          }
        }
      }
    } else if (spec.type === "standOn") {
      g.card = g.el;
      g.radius = parseFloat(getComputedStyle(el).borderTopRightRadius) || 0;
      Object.assign(g, fitOn(g.card, g.radius, el.closest("section") ?? el.parentElement!));
    } else if (spec.type === "setButton") {
      g.card = g.el;
      const blockEl = el.closest<HTMLElement>("[data-fig-block]")!;
      g.block = box(blockEl);
      g.radius = parseFloat(getComputedStyle(el).borderTopRightRadius);
      Object.assign(g, fitOn(g.card, g.radius, blockEl));
      const slot = el.querySelector<HTMLElement>("[data-fig-button]")!;
      g.button = slot.firstElementChild as HTMLElement;
      // The button's own place in its slot, from the layout: transforms never change it.
      const s = box(slot);
      const left = s.left + g.button.offsetLeft;
      const top = s.top + g.button.offsetTop;
      g.home = { left, top, right: left + g.button.offsetWidth, bottom: top + g.button.offsetHeight };
    }
    rt.geo = g;
    rt.geoAt = layoutStamp();
    return g;
  }

  /**
   * The scale for a caregiver standing at the right end of `card`'s top edge, from the clear room above
   * it, and how far in they can start. The span checked is where they stand and the walk in to it; where
   * text sits close above (the phone's contact column), a shorter walk keeps them in the clear corner.
   */
  function fitOn(card: Box, radius: number, scope: HTMLElement): { sc: number | null; walk: number } {
    const W = viewport().W || document.documentElement.clientWidth;
    const big = tallest(W) / POSE_H;
    const x = cornerX(card, radius, big);
    // The tallest they can be; for the same height, the longest walk.
    let best: { sc: number | null; walk: number } = { sc: null, walk: 0 };
    for (const walk of [260, 180, 120, 60, 0]) {
      const sc = scaleFor(roomAbove(card, x - walk - HALF * big - 8, x + HALF * big + 8, scope), W);
      if (sc && sc > (best.sc ?? 0) + 1e-6) best = { sc, walk };
    }
    return best;
  }

  /* ---------- the scroll moments ---------- */

  /** This moment's frame at progress `p`, or undefined where the layout has no room for it. */
  function frameOf(rt: Runtime, p: number): Frame | undefined {
    const { spec } = rt.job;
    const { W } = viewport();
    const g = geoOf(rt);
    if (spec.type === "walkPath") {
      if (!g.curve) return undefined;
      // The tip never runs ahead of the middle of the screen.
      const { y, H } = viewport();
      const c = g.curve;
      const tip = p >= 1 && rt.track?.settled ? c.y1 : Math.min(c.y0 + p * (c.y1 - c.y0), y + H / 2);
      return walkPath(p, c, tip, pathScale(W));
    }
    const sc = g.sc;
    if (!sc) return undefined;
    // The cost band; and the form card where there is no room beside the text to set its button.
    if (spec.type === "standOn" || W < 1024) return arrive(p, g.card!, g.radius!, sc, g.walk);
    // The form card, wide: beside the text, with its button under the caregiver.
    return setButton(p, g.button!, g.home!, g.card!, g.radius!, sc);
  }

  /*
   * How it works: the path is drawn (stroke-dashoffset) exactly to the caregiver's feet, and each step's
   * number and text come in as the path nears it, while the step is still in the lower part of the screen.
   */
  function drawSteps(rt: Runtime, p: number, f: (Frame & { s?: number }) | undefined) {
    const g = geoOf(rt);
    const c = g.curve;
    const el = rt.job.el;
    const path = el.querySelector<SVGPathElement>("[data-fig-curve]");
    if (!c || !path) return;
    const s = f?.s ?? c.total * p;
    const tipY = f ? f.y + SOLE * f.sc : c.y0 + p * (c.y1 - c.y0);
    path.style.strokeDashoffset = s >= c.total - 0.5 ? "0" : (c.total - s).toFixed(1);
    path.style.opacity = !f || p >= 1 ? "" : Math.min(1, f.alpha * 4).toFixed(3);
    el.dataset.figTip = f ? `${f.x.toFixed(1)},${tipY.toFixed(1)}` : "";
    const D = g.gap ?? 400;
    for (const st of g.steps ?? []) {
      const b = seg(tipY, st.y - 0.6 * D, st.y - 0.45 * D, "o");
      const u = seg(tipY, st.y - 0.55 * D, st.y - 0.3 * D, "o");
      setStyle(st.badge, b, `scale(${(0.6 + 0.4 * b).toFixed(4)})`);
      if (st.text) setStyle(st.text, u, `translateY(${(24 * (1 - u)).toFixed(2)}px)`);
    }
  }
  /** Opacity and transform while on the way; nothing at all once in place. (Small pieces: no layer promotion.) */
  function setStyle(el: HTMLElement, v: number, transform: string) {
    const s = el.style;
    if (v >= 1) {
      s.opacity = s.transform = "";
      return;
    }
    s.opacity = v.toFixed(3);
    s.transform = transform;
  }
  function clearSteps(rt: Runtime) {
    const el = rt.job.el;
    el.querySelectorAll<HTMLElement>("[data-fig-badge], [data-fig-badge] + *").forEach((e) => {
      e.style.opacity = e.style.transform = "";
    });
    const path = el.querySelector<SVGPathElement>("[data-fig-curve]");
    path?.removeAttribute("d");
    path?.removeAttribute("style");
    delete el.dataset.figTip;
  }

  function drawMoment(rt: Runtime, p: number, t: Live) {
    rt.frame = frameOf(rt, p);
    if (rt.job.spec.type === "walkPath") drawSteps(rt, t.settled ? 1 : p, rt.frame);
    // Flung: what is carried, before or after the jump, fades with the caregiver.
    if (t.flung) rt.swept ||= !!rt.frame?.item || !!frameOf(rt, t.raw)?.item;
    else if (t.fade >= 1) rt.swept = false;
    // Settled by focus or Tab: in place before the browser works out where to scroll.
    if (t.settled && rt.track) paint(rt);
  }

  /** The button in its place, with nothing left on it. */
  function release(rt: Runtime) {
    const slot = rt.job.el.querySelector<HTMLElement>("[data-fig-button]");
    const b = slot?.firstElementChild as HTMLElement | undefined;
    if (!slot || !b) return;
    if (b.style.transform) {
      b.style.transform = "";
      void b.offsetWidth;
      b.style.transition = "";
    }
    b.style.opacity = "";
    delete b.dataset.held;
    slot.style.removeProperty("--ghost");
  }

  function paint(rt: Runtime) {
    const { frame: f, track: t } = rt;
    if (!t) return;
    const { el } = rt.job;
    if (!f) {
      if (rt.sig) release(rt);
      rt.sig = "";
      el.dataset.figJob = "still";
      return rt.fig?.show(false);
    }
    const live = rt.turn * t.fade;
    const alpha = f.alpha * live;
    const i = f.item;
    const sig = [t.p.toFixed(4), alpha.toFixed(3), live.toFixed(3), f.x.toFixed(1), f.y.toFixed(1), rt.swept, i && `${i.dx.toFixed(1)},${i.dy.toFixed(1)}`].join();
    if (sig === rt.sig) return;
    rt.sig = sig;
    el.dataset.figP = t.p.toFixed(3);
    el.dataset.figJob = t.settled ? "settled" : t.p <= 0 ? "before" : t.p >= 1 ? "done" : "live";
    if (i) {
      const s = i.el.style;
      // Exactly with the hand: the button's hover transition would trail behind it.
      s.transition = "none";
      s.transform = `translate(${i.dx.toFixed(2)}px,${i.dy.toFixed(2)}px)`;
      const o = i.held ? alpha : rt.swept ? live : 1;
      s.opacity = o >= 1 ? "" : o.toFixed(3);
      i.el.dataset.held = i.held ? "hand" : "sliding";
      i.el.parentElement!.style.setProperty("--ghost", "1");
    } else {
      release(rt);
      const b = el.querySelector<HTMLElement>("[data-fig-button] > *");
      if (b && rt.swept && t.fade < 1) b.style.opacity = t.fade.toFixed(3);
    }
    if (alpha <= 0) return rt.fig?.show(false);
    const g = fig(rt);
    g.draw(f.pose);
    g.place(f.x, f.y, f.sc, f.flip);
    g.opacity(alpha);
    g.show(true);
  }

  /** Whether a frame's caregiver is somewhere on the screen. */
  function inView(f: Frame | undefined) {
    if (!f || f.alpha < 0.02) return false;
    const { H, y } = viewport();
    return f.y + FEET * f.sc > y && f.y - 265 * f.sc < y + H;
  }

  /** One at a time: the moment highest on the page has the turn, the others wait faded out. */
  function takeTurns(dt: number) {
    const all = [...rts.values()].filter((rt) => rt.track);
    all.sort((a, b) => a.track!.top - b.track!.top);
    const first = all.find((rt) => inView(rt.frame));
    for (const rt of all) {
      if (rt === first) {
        const clear = all.every((o) => o === rt || !inView(o.frame) || o.turn * o.track!.fade <= 0.1);
        if (clear) rt.turn = Math.min(1, rt.turn + dt / FADE_MS);
      } else if (first && inView(rt.frame)) rt.turn = Math.max(0, rt.turn - dt / FADE_MS);
      // Out of sight: ready for its next entrance.
      else rt.turn = 1;
      paint(rt);
    }
  }

  function setup(rt: Runtime) {
    const { spec, el } = rt.job;
    if (spec.type === "walkSteps") {
      rt.from = rt.to = spec.step;
      rt.t0 = -Infinity;
      return;
    }
    rt.turn = 1;
    // The path's range is its own object, set from its geometry (geoOf); the clock reads it live.
    rt.range = spec.type === "walkPath" ? { start: 0.5, span: 1 } : spec.type === "standOn" ? STAND_RANGE : SET_RANGE;
    rt.track = addTrack({ el, fades: true, range: rt.range, draw: (p, t) => drawMoment(rt, p, t) });
  }

  /** Everything back exactly in its place. */
  function teardown(rt: Runtime) {
    if (rt.track) {
      removeTrack(rt.track);
      rt.track = undefined;
      release(rt);
      if (rt.job.spec.type === "walkPath") clearSteps(rt);
    }
    delete rt.job.el.dataset.figJob;
    delete rt.job.el.dataset.figP;
    rt.frame = undefined;
    rt.sig = "";
    rt.fig?.show(false);
  }

  /* ---------- the small timed one ---------- */

  /** A small caregiver on top of the request form's progress bar walks to the current step. */
  function walkSteps(rt: Runtime, now: number) {
    if (rt.job.spec.type !== "walkSteps") return;
    const steps = rt.job.spec.steps;
    const bar = geoOf(rt).el;
    if (bar.right === bar.left) return rt.fig?.show(false);
    const f = fig(rt);
    const sc = 0.13;
    const xAt = (s: number) => bar.left + ((bar.right - bar.left) * (s + 0.5)) / steps;
    let s = rt.to;
    let pose: Pose = S.side;
    const t = (now - rt.t0) / DUR.slow;
    if (t < 1) {
      s = lerp(rt.from, rt.to, ease.inOut(t));
      const dir = rt.to >= rt.from ? 1 : -1;
      rt.facing = dir < 0;
      const w = walk(phase(xAt(s), dir, sc));
      pose = t > 0.85 ? mixP(w, S.side, (t - 0.85) / 0.15) : w;
    }
    f.draw(pose);
    f.place(xAt(s), bar.top - 3 - 215 * sc, sc, rt.facing);
    f.show(true);
  }

  function frame(now: number, dt: number) {
    takeTurns(dt);
    rts.forEach((rt) => walkSteps(rt, now));
  }

  /* ---------- motion off: the edge-standers, still, in their final pose ---------- */

  let stillRo: ResizeObserver | null = null;
  let stillRaf = 0;
  function paintStills() {
    stillRaf = 0;
    if (enabled) return;
    rts.forEach((rt) => {
      const t = rt.job.spec.type;
      if (t !== "standOn" && t !== "setButton") return rt.fig?.show(false);
      rt.geoAt = -1;
      const f = frameOf(rt, 1);
      if (!f) return rt.fig?.show(false);
      const g = fig(rt);
      g.draw(f.pose);
      g.place(f.x, f.y, f.sc, f.flip);
      g.opacity(1);
      g.show(true);
    });
  }
  const stillsLater = () => {
    if (!enabled && !stillRaf) stillRaf = requestAnimationFrame(paintStills);
  };
  function stills(on: boolean) {
    if (on) {
      stillRo ??= new ResizeObserver(stillsLater);
      stillRo.observe(document.body);
      window.addEventListener("resize", stillsLater);
      stillsLater();
    } else {
      stillRo?.disconnect();
      window.removeEventListener("resize", stillsLater);
      cancelAnimationFrame(stillRaf);
      stillRaf = 0;
    }
  }

  function setEnabled(on: boolean) {
    if (on === enabled) return;
    enabled = on;
    if (on) {
      stills(false);
      rts.forEach(setup);
      stopFrames = onFrame(frame);
    } else {
      rts.forEach(teardown);
      stopFrames?.();
      stills(true);
    }
  }

  const detach = attachLayer({
    add(job) {
      const rt: Runtime = { job, turn: 1, swept: false, sig: "", from: 0, to: 0, t0: -Infinity, facing: false, geoAt: -1 };
      rts.set(job, rt);
      if (enabled) setup(rt);
      else stillsLater();
    },
    remove(job) {
      const rt = rts.get(job);
      if (!rt) return;
      teardown(rt);
      rt.fig?.remove();
      rts.delete(job);
    },
    update(job) {
      const rt = rts.get(job);
      if (!rt || job.spec.type !== "walkSteps") return;
      const now = performance.now();
      // Walk from wherever the figure is now.
      const t = (now - rt.t0) / DUR.slow;
      rt.from = t < 1 ? lerp(rt.from, rt.to, ease.inOut(t)) : rt.to;
      rt.to = job.spec.step;
      rt.t0 = enabled ? now : -Infinity;
    },
  });
  const unsubscribe = subscribeMotion(() => setEnabled(motionAllowed()));
  // Hydration resets <html>'s classes, dropping the one the inline script set: restore it.
  document.documentElement.classList.toggle(STILL_CLASS, !motionAllowed());
  setEnabled(motionAllowed());
  if (!enabled) stills(true);

  return () => {
    setEnabled(false);
    stills(false);
    unsubscribe();
    detach();
    rts.forEach((rt) => rt.fig?.remove());
    rts.clear();
  };
}
