import type { Ref } from "react";
import { ARM_L, ARM_R, CARE, GREEN, HEAD, MARK_VIEWBOX, MESA, ORANGE, VIEWBOX } from "./logo-paths";
import "./logo.css";

type LogoProps = {
  className?: string;
  /** Accessible name, rendered as the SVG <title>. */
  title?: string;
  /** Gentle idle sway on the figure (arms sway, head bobs). Off by default. */
  animate?: boolean;
  ref?: Ref<SVGSVGElement>;
};

/**
 * The figure: two arms and a head. Classes are the animation hooks.
 * An element, not a component: next/og (app/icon.tsx, app/opengraph-image.tsx) only accepts
 * intrinsic elements inside an <svg>.
 */
const FIGURE = (
  <g className="mark" fill={ORANGE}>
    <path className="arm arm-l" d={ARM_L} />
    <path className="arm arm-r" d={ARM_R} />
    <circle className="head" cx={HEAD.cx} cy={HEAD.cy} r={HEAD.r} />
  </g>
);

export function Logo({ className, title = "CareMesa", animate = false, ref }: LogoProps) {
  const classes = ["cm-logo", animate && "idle", className].filter(Boolean).join(" ");
  return (
    <svg ref={ref} className={classes} xmlns="http://www.w3.org/2000/svg" viewBox={VIEWBOX} role="img">
      <title>{title}</title>
      {FIGURE}
      <g className="care" fill={ORANGE}>
        {CARE.map((d, i) => (
          <path key={i} className={`l c${i}`} d={d} />
        ))}
      </g>
      <g className="mesa" fill={GREEN}>
        {MESA.map((d, i) => (
          <path key={i} className={`l m${i}`} d={d} />
        ))}
      </g>
    </svg>
  );
}

type MarkProps = Omit<LogoProps, "ref" | "title"> & {
  /** Accessible name. Pass null for a decorative mark (no <title>, hidden from assistive tech). */
  title?: string | null;
  width?: number;
  height?: number;
};

/** Only the figure, for the favicon and small uses. */
export function Mark({ className, title = "CareMesa", animate = false, width, height }: MarkProps) {
  const classes = ["cm-logo", animate && "idle", className].filter(Boolean).join(" ");
  return (
    <svg
      className={classes}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={MARK_VIEWBOX}
      width={width}
      height={height}
      {...(title === null ? { "aria-hidden": true } : { role: "img" })}
    >
      {title !== null && <title>{title}</title>}
      {FIGURE}
    </svg>
  );
}

export default Logo;
