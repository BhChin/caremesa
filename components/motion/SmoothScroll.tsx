"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { motionAllowed, subscribeMotion } from "@/lib/motion-pref";
import { getState, subscribe } from "@/components/brand/preloader-store";

let current: Lenis | null = null;

/**
 * Jump to a scroll position at once. Used for keyboard-initiated moves (skip links, focus inside a
 * pinned scene), which must land exactly and never animate.
 */
export function jumpTo(y: number) {
  if (current) current.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo({ top: y, behavior: "instant" });
  ScrollTrigger.update();
}

/** Glide to a scroll position (a mouse press on a control): Lenis where it runs, the browser's own smooth scroll otherwise. */
export function glideTo(y: number) {
  if (current) current.scrollTo(y, { duration: 0.9 });
  else window.scrollTo({ top: y, behavior: "smooth" });
}

/** Document position of an element's top, measured now (pin spacers included). */
const topOf = (el: Element) => el.getBoundingClientRect().top + window.scrollY;

/** Touch screens keep their own momentum scrolling. */
const TOUCH = "(hover: none) and (pointer: coarse)";

/**
 * Lenis smooth scroll, driven by the GSAP ticker so ScrollTrigger and Lenis share one clock
 * (lenis.on("scroll", ScrollTrigger.update), the ticker calls lenis.raf, lag smoothing off).
 * - Off with reduced motion, with "Pause animations", and on touch devices (native momentum there).
 *   Switched on and off as those change.
 * - Wheel and touch only: Lenis never animates keyboard scrolling (arrows, space, page keys and
 *   focus moves stay native and instant).
 * - Same-page links (#id) are handled here instead of by Lenis: mouse clicks glide, keyboard
 *   activation jumps. Both land exactly on the target and move focus to it.
 * - Held still while the preloader covers the page, started as soon as the page is revealed.
 */
export function SmoothScroll() {
  useEffect(() => {
    const touch = matchMedia(TOUCH);
    const tick = (time: number) => current?.raf(time * 1000);

    const start = () => {
      if (current || !motionAllowed() || touch.matches) return;
      current = new Lenis({ autoRaf: false, anchors: false });
      current.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      if (!getState().revealed) current.stop();
    };
    const stop = () => {
      gsap.ticker.remove(tick);
      current?.destroy();
      current = null;
    };

    let wasRevealed = getState().revealed;
    const unsubscribe = subscribe(() => {
      const { revealed, done } = getState();
      if (done) ScrollTrigger.refresh();
      if (revealed === wasRevealed) return;
      wasRevealed = revealed;
      if (revealed) {
        current?.start();
        ScrollTrigger.refresh();
      } else {
        current?.stop();
      }
    });

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href*='#']") as HTMLAnchorElement | null;
      if (!a || a.target) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      const keyboard = e.detail === 0; // Enter on a link fires a click with detail 0
      const land = () => {
        if (!target.matches("a,button,input,select,textarea,[tabindex]")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      };
      if (current && !keyboard) {
        current.scrollTo(target, { onComplete: land });
      } else {
        jumpTo(topOf(target));
        land();
      }
      history.pushState(null, "", url.hash);
    };

    const onChange = () => (motionAllowed() && !touch.matches ? start() : stop());
    const unMotion = subscribeMotion(onChange);
    touch.addEventListener("change", onChange);
    document.addEventListener("click", onClick);
    start();
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      unsubscribe();
      unMotion();
      touch.removeEventListener("change", onChange);
      document.removeEventListener("click", onClick);
      stop();
    };
  }, []);

  return null;
}

export default SmoothScroll;
