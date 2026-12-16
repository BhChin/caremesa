"use client";

import { track } from "@/lib/track";

/**
 * "Skip this section", right before each of home's two pinned moments: visually hidden until it has
 * keyboard focus, then shown like Skip to content. It jumps to what follows the pin and moves focus
 * there (components/motion/SmoothScroll.tsx handles same-page links).
 */
export function SkipSection({ to, scene }: { to: string; scene: string }) {
  return (
    <a href={`#${to}`} className="skip-link" onClick={() => track("scene_skip", { scene })}>
      Skip this section
    </a>
  );
}

export default SkipSection;
