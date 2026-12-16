"use client";

import { ViewTransition } from "react";
import { usePathname } from "next/navigation";

/**
 * Route changes: a 300ms cream wipe, where the browser has the View Transitions API (nothing
 * otherwise). This empty marker changes with the path, which is what makes React run a navigation
 * inside a view transition; the wipe itself is the root's old and new snapshots in globals.css.
 * Off with reduced motion and "Pause animations" (globals.css).
 */
export function RouteWipe() {
  const pathname = usePathname();
  return (
    <ViewTransition key={pathname} default="cm-probe">
      <span className="vt-probe" aria-hidden="true" />
    </ViewTransition>
  );
}

export default RouteWipe;
