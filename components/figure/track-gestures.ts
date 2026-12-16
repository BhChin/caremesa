/*
 * The home services track's gestures: one clear action per tile, from the rig's own poses, as a pure
 * function of the tile's signed distance from the middle of the track, d (in tiles): +1 one tile to
 * the right (coming in), 0 in the middle, -1 one tile to the left (going out). Past one tile either
 * way the figures are at rest. So the gesture runs backward as it runs forward, and stops where the
 * scroll stops.
 *
 *   companionship   the caregiver, seated, reaches an open hand toward the friend, who nods
 *   daily living    the figure takes two steps with the bag and arrives where the drawing has them
 *   dementia care   the kneeling caregiver and the seated person reach until their hands meet
 *   recovery        the client rises from a crouch to standing, the supporter's hands following
 *   live-in         the roof's two arms (the logo's) close over the pair
 *   transportation  the caregiver waves beside the car
 *
 * The tiles are drawn on the server (tiles.tsx). Here the same figures are written again from new
 * poses; restore() puts every attribute back exactly as the server drew it. Client only.
 */
import { S, mixP, walk, type Pose } from "@/components/figure/poses";
import { clamp, handsTo, type Hand } from "@/components/figure/rig";
import { PARTS, carryAttr, placeAttr, shape } from "@/components/figure/shape";
import { TILES } from "@/components/figure/tiles";
import type { ServiceId } from "@/lib/site";

/** 0 one tile or more from the middle, 1 in the middle. */
const near = (d: number) => 1 - Math.min(1, Math.abs(d));
/** Smoothstep: eased at both ends. */
const sm = (u: number) => u * u * (3 - 2 * u);

type Snapshot = [Element, string, string | null][];

function snapshot(els: Element[], attrs: string[]): Snapshot {
  const out: Snapshot = [];
  for (const el of els) for (const a of attrs) out.push([el, a, el.getAttribute(a)]);
  return out;
}
const restoreAll = (s: Snapshot) => s.forEach(([el, a, v]) => (v === null ? el.removeAttribute(a) : el.setAttribute(a, v)));

/** A tile's posed figure (by its index among the tile's items), redrawn from any pose and nudged sideways. */
function bindFigure(svg: SVGSVGElement, id: ServiceId, item: number) {
  const it = TILES[id].items[item];
  const g = svg.querySelector<SVGGElement>(`[data-item="${item}"]`);
  if (!it || !("pose" in it) || !g) return null;
  const paths = [...g.querySelectorAll<SVGPathElement>(":scope > path")];
  const head = g.querySelector<SVGCircleElement>(":scope > circle");
  const foot = g.querySelector<SVGEllipseElement>(":scope > ellipse");
  const carry = g.querySelector<SVGGElement>(":scope > [data-carry]");
  if (paths.length !== PARTS.length || !head) return null;
  const saved = snapshot([g, ...paths, head, ...(foot ? [foot] : []), ...(carry ? [carry] : [])], ["d", "cx", "cy", "transform"]);
  return {
    /** Its place in the tile (tile units) and scale, as tiles.tsx has it. */
    x: it.x,
    y: it.y,
    sc: it.sc,
    flip: !!it.flip,
    rest: it.pose,
    draw(pose: Pose, dx = 0) {
      const d = shape(pose);
      PARTS.forEach((part, i) => paths[i].setAttribute("d", d[part]));
      head.setAttribute("cx", String(d.hx));
      head.setAttribute("cy", String(d.hy));
      foot?.setAttribute("cx", String((pose[18] + pose[22]) / 2 + 8));
      carry?.setAttribute("transform", carryAttr(pose));
      g.setAttribute("transform", placeAttr(it.x + dx, it.y, it.sc, it.flip));
    },
    restore: () => restoreAll(saved),
  };
}
type Fig = NonNullable<ReturnType<typeof bindFigure>>;

/** A tile point (tile units) in a figure's own units. */
const toFig = (f: Fig, [x, y]: Hand): Hand => [((x - f.x) / f.sc) * (f.flip ? -1 : 1), (y - f.y) / f.sc];

/** A head nod: forward and down. */
function nod(a: Pose, k: number): Pose {
  const m = a.slice();
  m[0] += 12 * k;
  m[1] += 14 * k;
  return m as unknown as Pose;
}

/** One full stride (two steps) of the walk covers this many tile units at the tiles' scale: feet never slide. */
const STRIDE = 2 * 124 * 0.4;

type Draw = (d: number) => void;
type Binder = (svg: SVGSVGElement, id: ServiceId) => { draw: Draw; restore: () => void } | null;

const BIND: Record<ServiceId, Binder> = {
  companionship(svg, id) {
    const care = bindFigure(svg, id, 1);
    const friend = bindFigure(svg, id, 2);
    if (!care || !friend) return null;
    // An open hand held out toward the friend across the table.
    const toward: Hand = [132, -58];
    return {
      draw(d) {
        const a = near(d);
        care.draw(handsTo(S.talkA, null, toward, sm(a)));
        // The nod comes on the way in and again on the way out: head up when the tile is in the middle.
        friend.draw(nod(S.sitTable, Math.sin(Math.PI * a) ** 2));
      },
      restore() {
        care.restore();
        friend.restore();
      },
    };
  },
  "daily-living"(svg, id) {
    const f = bindFigure(svg, id, 0);
    if (!f) return null;
    return {
      draw(d) {
        // Coming in: one stride behind, walking to the place the drawing has them; there from the middle on.
        const dx = -STRIDE * sm(clamp(d, 0, 1));
        f.draw(walk(2.2 + (2 * Math.PI * dx) / STRIDE, true), dx);
      },
      restore: f.restore,
    };
  },
  dementia(svg, id) {
    const care = bindFigure(svg, id, 2);
    const seated = bindFigure(svg, id, 1);
    if (!care || !seated) return null;
    // Where the hands meet, between the two, a little above the caregiver's resting hand (tile units).
    const meet: Hand = [193, care.y - 30];
    const careNear = toFig(care, meet);
    const careFar = toFig(care, [meet[0] - 6, meet[1] + 8]);
    const seatedNear = toFig(seated, [meet[0] + 4, meet[1] - 2]);
    return {
      draw(d) {
        const k = sm(near(d));
        care.draw(handsTo(S.kneel, careFar, careNear, k));
        seated.draw(handsTo(S.sitReach, null, seatedNear, k));
      },
      restore() {
        care.restore();
        seated.restore();
      },
    };
  },
  recovery(svg, id) {
    const client = bindFigure(svg, id, 0);
    const helper = bindFigure(svg, id, 1);
    if (!client || !helper) return null;
    const LOW = mixP(S.rise, S.sit, 0.4);
    const HIGH = mixP(S.rise, S.side, 0.7);
    const rest = S.rise;
    return {
      draw(d) {
        const pose = mixP(LOW, HIGH, sm(near(d)));
        client.draw(pose);
        // The helper's hands stay where they hold the client: they follow the client's shoulder.
        const ddx = (pose[2] - rest[2]) * (client.flip ? -1 : 1) * (client.sc / helper.sc) * (helper.flip ? -1 : 1);
        const ddy = (pose[3] - rest[3]) * (client.sc / helper.sc);
        const h = S.support;
        helper.draw(handsTo(h, [h[10] + ddx, h[11] + ddy], [h[14] + ddx, h[15] + ddy], 1));
      },
      restore() {
        client.restore();
        helper.restore();
      },
    };
  },
  "live-in"(svg) {
    // The two arms are the art's 2nd and 3rd items (tiles.tsx): open, they lean out from their feet.
    const art = svg.querySelector("[data-tile-art]");
    const left = art?.children[1];
    const right = art?.children[2];
    if (!left || !right) return null;
    const saved = snapshot([left, right], ["transform"]);
    const OPEN = 26;
    return {
      draw(d) {
        const t = OPEN * (1 - sm(near(d)));
        left.setAttribute("transform", `rotate(${(-t).toFixed(2)} 40 134)`);
        right.setAttribute("transform", `rotate(${t.toFixed(2)} 360 134)`);
      },
      restore: () => restoreAll(saved),
    };
  },
  transportation(svg, id) {
    const f = bindFigure(svg, id, 1);
    if (!f) return null;
    return {
      // Two waves on the way in, two on the way out; the hand up, as drawn, in the middle.
      draw: (d) => f.draw(mixP(S.waveA, S.waveB, (1 - Math.cos(4 * Math.PI * near(d))) / 2)),
      restore: f.restore,
    };
  },
};

/** A home track tile's gesture. draw(d) skips work when d has not changed enough to show. */
export function bindTrackGesture(svg: SVGSVGElement) {
  const id = svg.dataset.tile as ServiceId | undefined;
  const b = id && BIND[id]?.(svg, id);
  if (!b) return null;
  let at = NaN;
  return {
    draw(d: number) {
      const k = Math.round(clamp(d, -1.2, 1.2) * 300) / 300;
      if (k === at) return;
      at = k;
      b.draw(k);
    },
    restore() {
      at = NaN;
      b.restore();
    },
  };
}
