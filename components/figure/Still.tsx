/*
 * Static illustrations drawn by the same rig: the prototype's still() helper. Server-rendered
 * paths only, no script. Use inside an <svg>.
 */
import { Fragment, type ReactNode } from "react";
import { C } from "@/lib/brand";
import { brush, type Pt } from "./brush";
import type { Pose } from "./poses";
import { FEET } from "./rig";
import { FAR, HEAD_R, PARTS, SHADOW, carryAttr, placeAttr, shape, type FigureColors } from "./shape";

export type StillItem =
  | {
      pose: Pose;
      x: number;
      y: number;
      sc: number;
      col: FigureColors;
      flip?: boolean;
      carry?: ReactNode;
    }
  | { brush: readonly [Pt, Pt, Pt, number, number, number?]; fill: string }
  | { svg: ReactNode };

/** A posed figure at a fixed place. */
export function StillFigure({
  pose,
  x,
  y,
  sc,
  col,
  flip,
  carry,
  shadow = true,
  item,
}: {
  pose: Pose;
  x: number;
  y: number;
  sc: number;
  col: FigureColors;
  flip?: boolean;
  carry?: ReactNode;
  /** The soft shadow under its feet, as wherever the caregiver stands. On by default. */
  shadow?: boolean;
  /** Its index among a still's items: a tile's gesture finds its figure by it (components/figure/gestures.ts). */
  item?: number;
}) {
  const d = shape(pose);
  return (
    <g transform={placeAttr(x, y, sc, flip)} data-item={item}>
      {shadow && <ellipse cx={(pose[18] + pose[22]) / 2 + 8} cy={FEET} rx={SHADOW.rx} ry={SHADOW.ry} fill={C.ink} opacity={SHADOW.opacity} />}
      {PARTS.map((k) => (
        <Fragment key={k}>
          {k === "aR" && carry && (
            <g transform={carryAttr(pose)} data-carry="">
              {carry}
            </g>
          )}
          <path d={d[k]} fill={FAR.has(k) ? (col.far ?? col.body) : col.body} />
        </Fragment>
      ))}
      <circle r={HEAD_R} cx={d.hx} cy={d.hy} fill={col.head ?? C.orange} />
    </g>
  );
}

/** A background fill, then each item in order. */
export function Still({ items, bg }: { items: readonly StillItem[]; bg?: string }) {
  return (
    <>
      {bg && <rect width="100%" height="100%" fill={bg} />}
      {/* The illustration over its background: it may shift a few pixels against it as the tile crosses the screen. */}
      <g data-tile-art="">
        {items.map((it, i) => {
          if ("svg" in it) return <g key={i}>{it.svg}</g>;
          if ("brush" in it) return <path key={i} d={brush(...it.brush)} fill={it.fill} />;
          return <StillFigure key={i} item={i} {...it} />;
        })}
      </g>
    </>
  );
}

/** The prototype's color pairs for figures. */
export const K = {
  cream: { body: C.cream, far: C.creamFar },
  green: { body: C.green, far: C.greenFar },
  deep: { body: C.deep, far: C.deepFar },
  peach: { body: C.peach, far: C.peachFar },
} as const satisfies Record<string, FigureColors>;
