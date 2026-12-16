"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Logo } from "./Logo";
import { CURVES } from "@/lib/motion";
import { createHop } from "./hop";
import {
  SKIP_CLASS,
  getServerState,
  getState,
  hasSeenPreloader,
  markDone,
  markEntered,
  markRevealed,
  rememberPreloader,
  subscribe,
} from "./preloader-store";

type PreloaderProps = {
  /** Fired as the arms open and the overlay starts fading. Also fired at once when the overlay is skipped. */
  onReveal?: () => void;
  /** Fired when the logo has landed in the header and the overlay is gone. Also fired at once when skipped. */
  onDone?: () => void;
};

/**
 * The exit, as one 650ms move: the arms open and wave while the logo flies into the header logo's
 * exact place and size (FLIP), and the cream background fades over the same 650ms.
 */
const EXIT_MS = 650;
/** The wave is time-scaled to end just before the logo lands. */
const WAVE_MS = 600;
/** Reduced motion: the logo fades, then the background (half each). */
const FADE_MS = 600;
const MAX_EXTRA_WAIT_MS = 2500;
/** The page must be visible and usable within this long of the overlay starting (a11y budget). */
const MAX_BLOCK_MS = 4000;
const REDUCED_HOLD_MS = 400;
/** The hero starts its entrance once the background is under this opacity... */
const ENTER_BELOW = 0.2;
/** ...and the logo has covered this much of its way to the header (so the two never overlap). */
const ENTER_AFTER_MOVE = 0.68;
const EASE_IN_OUT = `cubic-bezier(${CURVES.inOut.join(",")})`;

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function windowLoaded() {
  if (document.readyState === "complete") return Promise.resolve();
  return new Promise<void>((r) => window.addEventListener("load", () => r(), { once: true }));
}

/** The visible header logo this overlay's logo lands on, if the page has one. */
const headerLogo = () => document.querySelector<SVGSVGElement>(".site-header .cm-logo");

export function Preloader(props: PreloaderProps) {
  // `run` changes only when the dev replay button is pressed; the key remounts the overlay.
  const { run } = useSyncExternalStore(subscribe, getState, getServerState);
  return <PreloaderRun key={run} {...props} />;
}

function PreloaderRun({ onReveal, onDone }: PreloaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [gone, setGone] = useState(false);

  const callbacks = useRef({ onReveal, onDone });
  useEffect(() => {
    callbacks.current = { onReveal, onDone };
  });

  useEffect(() => {
    const overlay = overlayRef.current;
    const bg = bgRef.current;
    const svg = svgRef.current;
    if (!overlay || !bg || !svg) return;

    // Repeat visit in this session: the inline head script already hid the overlay before paint.
    if (hasSeenPreloader()) {
      document.documentElement.classList.add(SKIP_CLASS);
      overlay.dataset.entered = overlay.dataset.landed = "true";
      markRevealed();
      markEntered();
      markDone();
      callbacks.current.onReveal?.();
      callbacks.current.onDone?.();
      return;
    }

    let alive = true;
    let raf = 0;
    const hop = createHop(svg);
    const anims: Animation[] = [];
    const fade = (el: Element, duration: number, easing: string) => {
      const a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration, easing, fill: "forwards" });
      anims.push(a);
      return a;
    };

    /** Let the page's entrance start (once). */
    const enter = () => {
      if (overlay.dataset.entered) return;
      overlay.dataset.entered = "true";
      markEntered();
    };

    /** Reveal the page by fading `el`: the cream background only, or the whole overlay. Once only. */
    let revealing: Animation | null = null;
    const reveal = (el: Element, duration: number, easing: string) => {
      if (revealing) return revealing;
      rememberPreloader();
      overlay.style.pointerEvents = "none";
      overlay.dataset.revealed = "true"; // releases the scroll lock (globals.css)
      revealing = fade(el, duration, easing);
      markRevealed();
      callbacks.current.onReveal?.();
      return revealing;
    };

    /** The logo's move into the header logo, or null when there is none to land on. */
    let move: Animation | null = null;
    const flip = () => {
      const target = headerLogo();
      const from = svg.getBoundingClientRect();
      const to = target?.getBoundingClientRect();
      if (!to || !to.width || !from.width) return null;
      const s = to.width / from.width;
      svg.style.transformOrigin = "0 0";
      move = svg.animate(
        [{ transform: "none" }, { transform: `translate(${to.left - from.left}px,${to.top - from.top}px) scale(${s})` }],
        { duration: EXIT_MS, easing: EASE_IN_OUT, fill: "forwards" },
      );
      anims.push(move);
      return move;
    };

    /** Watch the fade (and the move) and start the page's entrance at the right frame. */
    const watchEntrance = () => {
      const tick = () => {
        if (!alive) return;
        const bgLow = Number(getComputedStyle(bg).opacity) < ENTER_BELOW;
        const t = move?.effect?.getComputedTiming().progress;
        const moved = !move || move.playState === "finished" || (t ?? 0) >= ENTER_AFTER_MOVE;
        if (bgLow && moved && move) return enter();
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    // Hard stop: whatever the logo is doing, the page starts fading in early enough to be fully
    // visible by MAX_BLOCK_MS. The hero still waits for the logo to be out of its way.
    const started = performance.now();
    const failsafe = window.setTimeout(() => {
      if (alive) reveal(bg, FADE_MS, "ease");
    }, MAX_BLOCK_MS - FADE_MS);

    const land = () => {
      // Same frame: the overlay's logo goes, the header's logo shows. Never two logos.
      svg.style.visibility = "hidden";
      overlay.dataset.landed = "true";
      enter();
      markDone();
      callbacks.current.onDone?.();
      setGone(true);
    };

    (async () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        overlay.dataset.state = "static";
        await wait(REDUCED_HOLD_MS);
        if (!alive) return;
        // No movement: the logo fades out first, then the background, so the logo is never seen
        // over the page. The header's logo shows once the overlay's is gone.
        await fade(svg, FADE_MS / 2, "ease").finished;
        if (!alive) return;
        overlay.dataset.landed = "true";
        enter(); // nothing animates in: the hero is simply there under the fading background
        await reveal(bg, FADE_MS / 2, "ease").finished;
        if (!alive) return;
        land();
        return;
      }

      overlay.dataset.state = "running";
      await hop.bounce();
      if (!alive) return;
      // Never cut the bounce short: the ending waits for window load, at most 2.5s extra.
      const budget = Math.max(0, MAX_BLOCK_MS - FADE_MS - (performance.now() - started));
      await Promise.race([windowLoaded(), wait(Math.min(MAX_EXTRA_WAIT_MS, budget))]);
      if (!alive) return;

      // The arms open, wave, and the logo flies into the header while the background fades.
      window.clearTimeout(failsafe);
      const bgFade = reveal(bg, EXIT_MS, EASE_IN_OUT);
      const moving = flip();
      const waved = hop.ending(WAVE_MS);
      if (!moving) {
        // No header logo to land on: the old exit, the logo fades after its wave.
        await waved;
        if (!alive) return;
        enter();
        await Promise.all([bgFade.finished, fade(svg, FADE_MS, "ease").finished]);
        if (!alive) return;
        land();
        return;
      }
      watchEntrance();
      await Promise.all([moving.finished, waved, bgFade.finished]);
      if (!alive) return;
      land();
    })().catch(() => {
      /* animations cancelled on unmount */
    });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(failsafe);
      hop.cancel();
      anims.forEach((a) => a.cancel());
      svg.style.transformOrigin = svg.style.visibility = "";
      overlay.style.pointerEvents = "";
      overlay.dataset.state = "pending";
      delete overlay.dataset.revealed;
      delete overlay.dataset.entered;
      delete overlay.dataset.landed;
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={overlayRef} className="cm-preloader" data-state="pending" role="status" aria-label="Loading CareMesa">
      <div ref={bgRef} className="cm-preloader-bg" />
      <Logo ref={svgRef} className="cm-preloader-logo" />
    </div>
  );
}

export default Preloader;
