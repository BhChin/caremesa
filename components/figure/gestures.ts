/*
 * One small gesture per service tile, from the rig's own poses: a nod, a step, a raised arm, a wave.
 * Each is a pure function of g in [0, 1]: g = 0 and g = 1 are both exactly the tile's still pose, so a
 * gesture scrubbed with the scroll is back at rest at both ends and runs backward as it runs forward.
 *
 * The tiles are drawn on the server (tiles.tsx, Still.tsx). Here the same figure's paths are written
 * again from a new pose, only when the pose has changed. Client only.
 */
import { S, mixP, walk, type Pose } from "@/components/figure/poses";
import { handsTo, nearHand } from "@/components/figure/rig";
import { PARTS, carryAttr, shape } from "@/components/figure/shape";
import type { ServiceId } from "@/lib/site";

/** 0 to 1 and back to 0, eased at both ends. */
const there = (g: number) => Math.sin(Math.PI * g) ** 2;

/** A nod: the head dips forward and comes back. */
const nod = (a: Pose, k: number): Pose => {
  const m = a.slice();
  m[0] += 6 * k;
  m[1] += 12 * k;
  return m as unknown as Pose;
};

type Gesture = { item: number; pose(g: number): Pose };

const KNEEL_HAND = nearHand(S.kneel);

export const GESTURES: Record<ServiceId, Gesture> = {
  // The friend at the table nods.
  companionship: { item: 2, pose: (g) => mixP(S.sitTable, S.sitNod, there(g)) },
  // One full stride in place with the groceries: the walk's own cycle, so both ends are the same pose.
  "daily-living": { item: 0, pose: (g) => walk(2.2 + 2 * Math.PI * (g < 0.5 ? 2 * g * g : 1 - (-2 * g + 2) ** 2 / 2), true) },
  // The caregiver kneeling raises their near hand toward the person seated.
  dementia: { item: 2, pose: (g) => handsTo(S.kneel, null, [KNEEL_HAND[0] + 16, KNEEL_HAND[1] - 44], there(g)) },
  // Helped up, they rise a little further.
  recovery: { item: 0, pose: (g) => mixP(S.rise, S.stand, 0.22 * there(g)) },
  // The one on the right nods.
  "live-in": { item: 4, pose: (g) => nod(S.holdL, there(g)) },
  // A wave: the hand goes over and back twice.
  transportation: { item: 1, pose: (g) => mixP(S.waveA, S.waveB, (1 - Math.cos(4 * Math.PI * g)) / 2) },
};

/** A tile's gesturing figure, ready to be drawn at any g. Null if the tile has no such figure. */
export function bindGesture(svg: SVGSVGElement) {
  const id = svg.dataset.tile as ServiceId | undefined;
  const gesture = id ? GESTURES[id] : undefined;
  const g = gesture && svg.querySelector<SVGGElement>(`[data-item="${gesture.item}"]`);
  if (!gesture || !g) return null;
  const paths = [...g.querySelectorAll<SVGPathElement>(":scope > path")];
  const head = g.querySelector<SVGCircleElement>(":scope > circle");
  const foot = g.querySelector<SVGEllipseElement>(":scope > ellipse");
  const carry = g.querySelector<SVGGElement>(":scope > [data-carry]");
  if (paths.length !== PARTS.length || !head) return null;
  // The rest pose must be the one the tile was drawn with (tiles.tsx): otherwise leave the tile alone.
  const rest = shape(gesture.pose(0));
  if (PARTS.some((part, i) => paths[i].getAttribute("d") !== rest[part])) return null;
  let at = -1;
  return {
    /** Draw the figure at g (0 and 1: at rest). Rounded, so the paths are rebuilt only when it changes. */
    draw(v: number) {
      const k = Math.round(Math.max(0, Math.min(1, v)) * 400) / 400;
      if (k === at) return;
      at = k;
      const pose = gesture.pose(k);
      const d = shape(pose);
      PARTS.forEach((part, i) => paths[i].setAttribute("d", d[part]));
      head.setAttribute("cx", String(d.hx));
      head.setAttribute("cy", String(d.hy));
      foot?.setAttribute("cx", String((pose[18] + pose[22]) / 2 + 8));
      carry?.setAttribute("transform", carryAttr(pose));
    },
  };
}
