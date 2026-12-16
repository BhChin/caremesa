"use client";

import { useEffect, useRef, useState } from "react";
import { HERO_MEDIA_BASE } from "@/lib/site";

type MediaSet = "mobile" | "desktop";

const DESKTOP = "(min-width: 768px)";
const PHONE_ONLY = "not all and (min-width: 768px)";
const file = (set: MediaSet, ext: "webm" | "mp4" | "jpg") => `${HERO_MEDIA_BASE}/hero-${set}.${ext}`;

/** With nothing arriving and nothing playing for this long, the video is given up for good. */
const STALL_MS = 8000;

type HeroMediaProps = {
  /** Motion is off (reduced motion or "Pause animations"): the poster shows and no video is requested. */
  still: boolean;
  /** The visitor pressed the hero's own pause button: the video holds its frame. */
  stopped: boolean;
  /** The browser refused to autoplay (low power mode, for example): offer Play instead. */
  onBlocked: () => void;
  /** The video failed or stalled. The poster stays and nothing is retried. */
  onFailed: () => void;
  /** The video element while there is one (null once it has failed), for the day-of-care marker. */
  onVideo?: (v: HTMLVideoElement | null) => void;
};

/**
 * The hero's picture: a poster, then a muted loop over it. Files live on R2 (HERO_MEDIA_BASE), one set
 * for phones (portrait, reframed per shot) and one from 768px up.
 *
 * The poster is the LCP: a real image in the server markup, preloaded per breakpoint. The set is
 * chosen once, on mount, and the poster is then held to it, so turning or resizing the window never
 * fetches the other one. The video has no source until the window has loaded.
 */
export function HeroMedia({ still, stopped, onBlocked, onFailed, onVideo }: HeroMediaProps) {
  const video = useRef<HTMLVideoElement>(null);
  /** The chosen set, once the window has loaded. Null until then. */
  const [set, setSet] = useState<MediaSet | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const choice: MediaSet = matchMedia(DESKTOP).matches ? "desktop" : "mobile";
    const loaded = () => setSet(choice);
    if (document.readyState === "complete") {
      const raf = requestAnimationFrame(loaded);
      return () => cancelAnimationFrame(raf);
    }
    window.addEventListener("load", loaded, { once: true });
    return () => window.removeEventListener("load", loaded);
  }, []);

  const callbacks = useRef({ onBlocked, onFailed, onVideo });
  useEffect(() => {
    callbacks.current = { onBlocked, onFailed, onVideo };
  });

  useEffect(() => {
    callbacks.current.onVideo?.(failed || still ? null : video.current);
  }, [failed, still, set]);

  useEffect(() => {
    const v = video.current;
    if (!v || !set) return;
    if (still || stopped) {
      v.pause();
      return;
    }

    let timer = 0;
    const calm = () => {
      window.clearTimeout(timer);
      timer = 0;
    };
    const giveUp = () => {
      calm();
      v.replaceChildren();
      v.load(); // drops the request in flight
      setFailed(true);
      callbacks.current.onFailed();
    };
    const watch = () => {
      window.clearTimeout(timer);
      // Browsers hold back media in hidden tabs: that is not a stall.
      timer = window.setTimeout(() => (document.hidden ? watch() : giveUp()), STALL_MS);
    };
    /** Data is still arriving: a slow connection, not a stalled one. */
    const progress = () => {
      if (timer) watch();
    };
    /** A source that fails hands over to the next; only the last one failing ends it. */
    const sourceError = (e: Event) => {
      if (e.target === v || e.target === v.lastElementChild) giveUp();
    };

    v.addEventListener("waiting", watch);
    v.addEventListener("progress", progress);
    v.addEventListener("playing", calm);
    v.addEventListener("timeupdate", calm);
    v.addEventListener("error", sourceError, { capture: true }); // source errors do not bubble

    if (!v.childElementCount) {
      for (const ext of ["webm", "mp4"] as const) {
        const s = document.createElement("source");
        s.src = file(set, ext);
        s.type = `video/${ext}`;
        v.append(s);
      }
    }
    v.muted = true; // React leaves the attribute out of the server markup; autoplay needs it
    watch();
    v.play().catch((e: DOMException) => {
      if (e.name !== "NotAllowedError") return;
      calm();
      callbacks.current.onBlocked();
    });

    return () => {
      calm();
      v.removeEventListener("waiting", watch);
      v.removeEventListener("progress", progress);
      v.removeEventListener("playing", calm);
      v.removeEventListener("timeupdate", calm);
      v.removeEventListener("error", sourceError, { capture: true });
    };
  }, [set, still, stopped]);

  return (
    <>
      {/* React moves these into <head>. (ReactDOM.preload would only send them as a Link header.) */}
      <link rel="preconnect" href={HERO_MEDIA_BASE} />
      <link rel="preload" as="image" href={file("mobile", "jpg")} media={PHONE_ONLY} fetchPriority="high" />
      <link rel="preload" as="image" href={file("desktop", "jpg")} media={DESKTOP} fetchPriority="high" />
      <picture>
        <source media={set ? (set === "mobile" ? "all" : "not all") : PHONE_ONLY} srcSet={file("mobile", "jpg")} width={720} height={900} />
        {/* The LCP: a plain, eager, high-priority image. */}
        <img className="vhero-fill" data-set={set ?? undefined} src={file("desktop", "jpg")} width={1920} height={1080} alt="" fetchPriority="high" />
      </picture>
      {!failed && <video ref={video} className="vhero-fill" data-set={set ?? undefined} hidden={still} muted loop playsInline preload="none" aria-hidden="true" />}
    </>
  );
}
