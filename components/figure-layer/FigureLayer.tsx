"use client";

import { useEffect, useRef } from "react";
import { createLayer } from "./layer";

/**
 * The caregiver's layer: an SVG in page coordinates, above the page and below the header. Mounted
 * once in the root layout. Decorative only (aria-hidden, no pointer events); pages talk to it
 * through useFigureJob. With JavaScript off it is an empty SVG and every page is complete.
 */
export function FigureLayer() {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => (svg.current ? createLayer(svg.current) : undefined), []);
  return <svg ref={svg} className="figure-layer" aria-hidden="true" focusable="false" data-figure-layer="" />;
}

export default FigureLayer;
