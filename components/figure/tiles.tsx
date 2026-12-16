/*
 * The six service tiles from the prototype: static illustrations drawn by the rig (still()).
 * Tile units: 400 x 270, as in the prototype.
 */
import { C } from "@/lib/brand";
import { S, walk } from "@/components/figure/poses";
import { K, Still, type StillItem } from "@/components/figure/Still";
import type { ServiceId } from "@/lib/site";
import { CarTile } from "./car";
import { FEET } from "./rig";

/*
 * One camera for every tile: each figure drawn at the same scale (SC) and standing on the same
 * ground line (GROUND), where the rig puts a soft shadow under its feet. Brand colors only; orange
 * is for heads (the logo's dot) and never a background.
 */
const SC = 0.4;
const GROUND = 258;
/** The y that puts a figure's soles on the ground line. */
const FY = GROUND - FEET * SC;

export const TILES: Record<ServiceId, { bg: string; items: StillItem[] }> = {
  companionship: {
    bg: C.deep,
    items: [
      {
        svg: (
          <>
            <rect x="176" y="178" width="48" height="8" rx="4" fill={C.cream} />
            <rect x="196" y="184" width="8" height="74" rx="4" fill={C.sand} />
            <rect x="60" y="206" width="60" height="12" rx="6" fill={C.deepProp} />
            <rect x="280" y="206" width="60" height="12" rx="6" fill={C.deepProp} />
          </>
        ),
      },
      { pose: S.talkA, x: 92, y: FY, sc: SC, col: K.cream },
      { pose: S.sitTable, x: 308, y: FY, sc: SC, col: K.peach, flip: true },
    ],
  },
  "daily-living": {
    bg: C.peach,
    items: [
      {
        pose: walk(2.2, true),
        x: 190,
        y: FY,
        sc: SC,
        col: K.deep,
        // A bag of groceries in the near hand, in figure units.
        carry: (
          <>
            <path d="M-26 28V0h52v28" fill="none" stroke={C.deep} strokeWidth="10" />
            <rect x="-54" y="28" width="108" height="116" rx="12" fill={C.cream} />
            <circle cx="-14" cy="80" r="16" fill={C.green} />
            <circle cx="18" cy="100" r="12" fill={C.deep} />
          </>
        ),
      },
    ],
  },
  dementia: {
    bg: C.green,
    items: [
      {
        svg: (
          <>
            <rect x="262" y="150" width="34" height="108" rx="16" fill={C.greenProp} />
            <rect x="212" y="208" width="78" height="50" rx="14" fill={C.greenProp} />
          </>
        ),
      },
      { pose: S.sitReach, x: 250, y: FY, sc: SC, col: K.peach, flip: true },
      { pose: S.kneel, x: 132, y: FY, sc: SC, col: K.cream },
    ],
  },
  recovery: {
    bg: C.sand,
    items: [
      { pose: S.rise, x: 254, y: FY, sc: SC, col: K.deep, flip: true },
      { pose: S.support, x: 146, y: FY, sc: SC, col: K.green },
    ],
  },
  "live-in": {
    bg: C.deep,
    items: [
      {
        svg: <rect x="104" y="96" width="192" height="162" rx="16" fill={C.deepProp} />,
      },
      // The roof: the logo's arms, in green as over the home hero's arch (orange is for the dot and actions).
      { brush: [[40, 134], [118, 72], [200, 18], 40, 20], fill: C.green },
      {
        brush: [[360, 134], [282, 72], [200, 18], 40, 20],
        fill: C.greenFar,
      },
      { pose: S.holdR, x: 176, y: FY, sc: SC, col: K.cream },
      { pose: S.holdL, x: 224, y: FY, sc: SC, col: K.peach },
    ],
  },
  transportation: {
    bg: C.green,
    items: [
      {
        svg: (
          <g transform="translate(0 -4)">
            <CarTile glass={C.green} />
          </g>
        ),
      },
      { pose: S.waveA, x: 92, y: FY, sc: SC, col: K.deep },
    ],
  },
};

/** A service's tile as an SVG (decorative). */
export function ServiceTile({ id, className }: { id: ServiceId; className?: string }) {
  const t = TILES[id];
  return (
    <svg className={className} viewBox="0 0 400 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" data-tile={id}>
      <Still items={t.items} bg={t.bg} />
    </svg>
  );
}
