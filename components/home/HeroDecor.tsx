/*
 * The hero window's decor: the sill under it, the pot on the sill's right end and the caregiver sitting
 * on its left end. Server markup, already in its settled state, so it is right without JavaScript,
 * with reduced motion and with "Pause animations". With motion on, wide screens redraw the caregiver
 * and move all three (components/motion/pins.ts, ./hero-figure.ts); under 900px the sill draws on scroll.
 *
 * Decorative: aria-hidden, no pointer events. Sizes are in figure units (--u: one unit is
 * --fig-h / 487 px), set in globals.css, so the same markup serves the 190px and the 96px figure.
 */
import { C } from "@/lib/brand";
import { brush } from "@/components/figure/brush";
import { S } from "@/components/figure/poses";
import { StillFigure, K } from "@/components/figure/Still";

/** The figure's viewBox, in figure units: wide enough to walk, reach and carry either way. */
export const FIG_BOX = { x: -190, y: -340, w: 380, h: 580 } as const;
/**
 * Where the figure's origin sits against the window's lower left corner, in figure units: 52 to the
 * left (her back clears the window's edge), and 132 above the sill (the bottom of her torso, seated,
 * rests on it). globals.css places the svg with the same numbers.
 */
export const FIG_AT = { dx: -52, dy: -132 } as const;
/**
 * In the hand-off, the caregiver's standing height in px: 190, or less where the window is narrower
 * than 521px (short screens), in the same proportion, so the window, the sill, the pot and she scale
 * as one group. globals.css (--hw-fig) uses the same numbers.
 */
export const FIG_MAX = 190;
export const FIG_PER_W = 0.3647;
/** The sill: its thickness in px, and how far it runs past each side of the window (globals.css). */
export const SILL = { h: 10, out: 28 } as const;

/** The sill's brush, drawn in a 600 x 10 box stretched to the sill's length: a little thinner at the right end. */
const SILL_D = brush([4, 5], [300, 4.6], [596, 5], 8, 7);

/** The pot, drawn upward from the middle of its base (0, 0): an orange pot with a rim and two green leaves. */
export const POT_BOX = { x: -40, y: -100, w: 80, h: 100 } as const;
const POT_BODY = "M-23 0Q-26 -18 -29 -36H29Q26 -18 23 0Z";
const POT_RIM = "M-34 -34Q-34 -46 -30 -46H30Q34 -46 34 -34Z";
const LEAF_L = brush([-2, -44], [-12, -70], [-30, -88], 14, 5);
const LEAF_R = brush([2, -44], [14, -72], [32, -82], 14, 5);

export function Pot() {
  return (
    <>
      <path d={LEAF_L} fill={C.green} />
      <path d={LEAF_R} fill={C.greenFar} />
      <path d={POT_BODY} fill={C.orange} />
      <path d={POT_RIM} fill={C.orange} />
    </>
  );
}

export function HeroDecor() {
  return (
    <>
      <div className="vhero-decor" aria-hidden="true">
        <svg className="vhero-sill" viewBox="0 0 600 10" preserveAspectRatio="none" focusable="false">
          <path d={SILL_D} fill={C.green} />
        </svg>
        <svg className="vhero-pot" viewBox={`${POT_BOX.x} ${POT_BOX.y} ${POT_BOX.w} ${POT_BOX.h}`} focusable="false">
          <Pot />
        </svg>
      </div>
      <div className="vhero-figbox" aria-hidden="true">
        <svg className="vhero-fig" viewBox={`${FIG_BOX.x} ${FIG_BOX.y} ${FIG_BOX.w} ${FIG_BOX.h}`} focusable="false">
          {/* Seated, facing the film. Replaced by the live figure while the hand-off runs. */}
          <g data-still="">
            <StillFigure pose={S.sit} x={0} y={0} sc={1} col={K.green} shadow={false} />
          </g>
        </svg>
      </div>
    </>
  );
}
