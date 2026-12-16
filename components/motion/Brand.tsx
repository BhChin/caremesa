/*
 * Markup for the scroll motions that need their own pieces (see ScrollMotion.tsx). Server components:
 * everything here is in its final place without JavaScript.
 */
import type { ReactNode } from "react";
import { brush } from "@/components/figure/brush";
import { C } from "@/lib/brand";

/** A single brush stroke, thick in the middle third, in a 300 x 24 box. */
const STROKE = brush([4, 18], [150, 6], [296, 14], 9, 5);

/** One brush stroke under a key phrase, drawn on left to right as it comes into view. At most one per section. */
export function BrushUnderline({ children }: { children: ReactNode }) {
  return (
    <span className="brush-u" data-bm="underline">
      {children}
      <svg className="brush-u-stroke" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d={STROKE} fill={C.orange} />
      </svg>
    </span>
  );
}
