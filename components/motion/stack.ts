/*
 * The partnership points as a card stack (home). Not a pin: each card is position: sticky inside its
 * own list, so the stack adds no scroll and leaves with the list. Each card settles 14px below the one
 * before it, slightly overlapping, and a card shrinks to 0.97 as the next one slides up over it.
 * Script only draws that scale, as a pure function of the scroll (no smoothing, like the pins, so it
 * never lags the sticky cards the browser moves).
 *
 * Built and torn down by ScrollMotion.tsx. Without it (no JavaScript, reduced motion, "Pause
 * animations") cm-stack is never set and the points are a plain 2 x 2 grid.
 */
import { ScrollTrigger } from "@/lib/gsap";

/** How far each card settles below the one before it, and how small a covered card gets. */
export const STACK_STEP = 14;
const SHRINK = 0.03;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function buildStack(): (() => void) | null {
  const list = document.querySelector<HTMLElement>("#how-caremesa-works [data-stack]");
  if (!list) return null;
  const cards = [...list.children] as HTMLElement[];
  if (cards.length < 2) return null;
  const root = document.documentElement;
  root.classList.add("cm-stack");

  /** Scroll positions at which each card reaches its sticky place, from the layout (never per frame). */
  let at: number[] = [];
  const measure = () => {
    for (const c of cards) c.style.transform = "";
    // The cards' natural places: the list's own top plus the cards above, since a stuck card's own box moves.
    const top = list.getBoundingClientRect().top + window.scrollY;
    const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
    let y = top;
    at = cards.map((c) => {
      const stick = parseFloat(getComputedStyle(c).top) || 0;
      const s = y - stick;
      y += c.offsetHeight + gap;
      return s;
    });
  };
  let last = "";
  // Phones (under 768px): no stack. The cards stay in normal flow (app/home-scroll.css), unscaled.
  const phone = matchMedia("(max-width: 767px)");
  const draw = (scroll: number) => {
    if (phone.matches) {
      if (last !== "phone") for (const c of cards) c.style.transform = "";
      last = "phone";
      return;
    }
    const sig = Math.round(scroll).toString();
    if (sig === last) return;
    last = sig;
    cards.forEach((c, i) => {
      if (i === cards.length - 1) return;
      // Covered as the next card travels from where this one stuck to its own place.
      const u = clamp01((scroll - at[i]) / Math.max(1, at[i + 1] - at[i]));
      const s = 1 - SHRINK * u;
      c.style.transform = u <= 0 ? "" : `scale(${s.toFixed(4)})`;
    });
  };
  const st = ScrollTrigger.create({
    trigger: list,
    start: "top bottom",
    end: "bottom top",
    onRefreshInit: () => cards.forEach((c) => (c.style.transform = "")),
    onRefresh: () => {
      measure();
      last = "";
      draw(window.scrollY);
    },
    onUpdate: (self) => draw(self.scroll()),
  });
  measure();
  draw(window.scrollY);

  return () => {
    st.kill();
    root.classList.remove("cm-stack");
    for (const c of cards) c.style.transform = "";
  };
}
