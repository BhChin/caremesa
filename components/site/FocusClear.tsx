"use client";

import { useEffect } from "react";
import { jumpTo } from "@/components/motion/SmoothScroll";

/**
 * The bar `el` belongs to, if any: a fixed or sticky ancestor that is a bar (the header pill, the
 * mobile bar, the request flow's nav). Pinned scene panels are fixed too while pinned, but they fill
 * the screen and are not bars: anything inside a pin spacer, or taller than 40% of the viewport, is not.
 */
function stuckAncestor(el: Element | null): HTMLElement | null {
  for (let n = el as HTMLElement | null; n && n !== document.body; n = n.parentElement) {
    if (n.classList.contains("pin-spacer")) return null;
    const pos = getComputedStyle(n).position;
    if ((pos === "fixed" || pos === "sticky") && n.getBoundingClientRect().height < innerHeight * 0.4) return n;
  }
  return null;
}

/**
 * WCAG 2.4.11: keep the focused element clear of fixed and sticky bars. The browser only scrolls
 * on focus when the element is off screen; one that is on screen but under the header pill or a
 * bottom bar stays hidden. When that happens, scroll it clear. Elements inside a bar, and the menu
 * dialog, are left alone.
 */
export function FocusClear() {
  useEffect(() => {
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      if (!(el instanceof HTMLElement) || stuckAncestor(el) || el.closest('[role="dialog"]')) return;
      requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        if (r.bottom <= 0 || r.top >= innerHeight) return;
        const x = Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1);
        for (const y of [r.top + 2, r.top + r.height / 2, r.bottom - 2]) {
          if (y < 0 || y >= innerHeight) continue;
          const bar = stuckAncestor(document.elementFromPoint(x, y));
          if (!bar || bar.contains(el)) continue;
          const b = bar.getBoundingClientRect();
          // A bar in the top half pushes the element down below it; one in the bottom half, up above it.
          const delta = b.top + b.height / 2 < innerHeight / 2 ? r.top - (b.bottom + 8) : r.bottom - (b.top - 8);
          jumpTo(window.scrollY + delta);
          return;
        }
      });
    };
    document.addEventListener("focusin", onFocus);
    return () => document.removeEventListener("focusin", onFocus);
  }, []);
  return null;
}

export default FocusClear;
