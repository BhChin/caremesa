"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/**
 * Site-wide click tracking that does not need each component to know about analytics:
 * - call_click: any tel: link, with the location from the nearest data-track-location.
 * - scene_skip: any "Skip animation" link, with the scene it skips.
 */
export function Analytics() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      if (a.getAttribute("href")?.startsWith("tel:")) {
        track("call_click", { location: a.closest("[data-track-location]")?.getAttribute("data-track-location") ?? "unknown" });
      } else if (a.dataset.skipScene) {
        track("scene_skip", { scene: slug(a.dataset.skipScene) });
      }
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}

export default Analytics;
