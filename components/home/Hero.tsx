"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { getState as preloaderState, subscribe as onPreloader } from "@/components/brand/preloader-store";
import { gsap } from "@/lib/gsap";
import { DUR, EASE, STAGGER, sec } from "@/lib/motion";
import { motionAllowed, subscribeMotion, useMotionAllowed } from "@/lib/motion-pref";
import { PHONE } from "@/lib/site";
import { HeroDay } from "./HeroDay";
import { HeroDecor } from "./HeroDecor";
import { HeroMedia } from "./HeroMedia";

/**
 * The cream curve the video ends in: one brush-like arc, low under the copy on the left, sweeping up
 * to the right like one of the logo's arms. Drawn in a 1440 x 120 box stretched to the hero's width.
 */
const CURVE = "M0 120V104C260 102 520 96 780 80C1010 66 1230 40 1440 0V120Z";

/**
 * Home hero. Two layouts, one markup:
 *
 * - The window (the default: no JavaScript, reduced motion, "Pause animations", and every screen under
 *   900px). The film sits in a window with an arched top beside the headline (under it on phones), on
 *   a green sill, with the orange pot on the sill's right end and the caregiver sitting on its left end.
 * - The film (900px and up, with script and motion on: html.cm-js, set before the first paint). The
 *   film is full-bleed from the top of the page to 86vh, the floating header over it, the copy bottom
 *   left over a scrim, the bottom edge a cream curve. Scrolling then hands it over (pinned): one
 *   caregiver carries the film into its window beside the partnership headline, sets it on the sill,
 *   levels it, places the pot and sits (components/motion/pins.ts).
 *
 * Bottom right of the film, in either: "a day of care", a caption and five marks that follow the
 * video's shots, and the pause button.
 *
 * Loading (HeroMedia): the poster image is the first and largest paint; the video starts after the
 * page has loaded, and is never requested with reduced motion or "Pause animations".
 *
 * Everything is in place in the server markup and painted from the first frame. Film first: after the
 * preloader's exit (or at once on a repeat visit) the video settles and the curve rises for 900ms
 * with nothing over the picture, then the headline's lines rise out of their masks, then the lede, the
 * actions and the marker. Only transform and opacity of pieces marked data-enter move. Skipped with
 * motion off, finished at once by focus, Tab or the video being paused.
 */
const FILM_FIRST = sec(DUR.slow);

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const motion = useMotionAllowed();
  // The visitor's own choice for this video; reduced motion and "Pause animations" also stop it.
  const [stopped, setStopped] = useState(false);
  const [failed, setFailed] = useState(false);
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const paused = stopped || !motion;
  const finishEntrance = useRef<() => void>(() => {});

  // A paused video (the visitor's button, or a browser that refused to autoplay) shows the copy at once.
  useEffect(() => {
    if (stopped) finishEntrance.current();
  }, [stopped]);

  // The entrance. Layout effect: the starting poses are set before the browser paints, so nothing
  // ever flashes in its final place first. (Before hydration, CSS holds the same poses: globals.css.)
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !motionAllowed() || window.scrollY > 40) return;
    const q = (s: string) => Array.from(el.querySelectorAll<HTMLElement | SVGElement>(`[data-enter="${s}"]`));
    const tl = gsap.timeline({ paused: true, defaults: { ease: EASE.enter } });
    // Film first: the video settles from 1.06 to 1 while the cream curve rises into place, 900ms with
    // nothing over the picture.
    tl.fromTo(q("media"), { scale: 1.06 }, { scale: 1, duration: FILM_FIRST }, 0);
    tl.fromTo(q("curve"), { yPercent: 100 }, { yPercent: 0, duration: FILM_FIRST, ease: EASE.move }, 0);
    // Then the headline's lines rise out of their masks (never faded), then the lede out of its own.
    tl.fromTo(q("line"), { yPercent: 140 }, { yPercent: 0, duration: 0.7, stagger: STAGGER }, FILM_FIRST);
    tl.fromTo(q("lede"), { yPercent: 140 }, { yPercent: 0, duration: 0.7 }, FILM_FIRST + 0.25);
    // Then the button, the phone link and the marker.
    tl.fromTo(q("after"), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: STAGGER }, FILM_FIRST + 0.4);
    // At the end every piece is left with no inline style at all: simply in place.
    tl.add(() => gsap.set(el.querySelectorAll("[data-enter]"), { clearProps: "all" }));

    let played = false;
    const play = () => {
      if (played || !preloaderState().entered) return;
      played = true;
      tl.play();
    };
    const finish = () => {
      if (tl.progress() < 1) tl.progress(1);
    };
    finishEntrance.current = finish;
    const unsubscribe = onPreloader(play);
    // Keyboard and motion off win: the hero is simply in place.
    const onKey = (e: KeyboardEvent) => e.key === "Tab" && finish();
    const unMotion = subscribeMotion(() => !motionAllowed() && finish());
    el.addEventListener("focusin", finish);
    window.addEventListener("keydown", onKey, { capture: true });
    play();
    // If the preloader never hands over (a script error elsewhere), the hero shows anyway.
    const failsafe = window.setTimeout(finish, 7000);
    return () => {
      finishEntrance.current = () => {};
      window.clearTimeout(failsafe);
      unsubscribe();
      unMotion();
      el.removeEventListener("focusin", finish);
      window.removeEventListener("keydown", onKey, { capture: true });
      tl.progress(1).kill();
    };
  }, []);

  return (
    <section ref={root} id="hero" aria-labelledby="hero-title" className="vhero">
      {/* The stage: sticks for the hand-off on wide screens with motion on (components/motion/pins.ts). */}
      <div className="vhero-stage">
        {/* The window: the film in its arch, the sill under it, the pot and the caregiver. On wide screens
            with motion on this box dissolves (display: contents) and the frame starts full-bleed. */}
        <div className="vhero-window">
          <div className="vhero-frame">
            <div className="vhero-media" data-enter="media">
              <div className="vhero-drift">
                <HeroMedia still={!motion} stopped={stopped} onBlocked={() => setStopped(true)} onFailed={() => setFailed(true)} onVideo={setVideo} />
              </div>
            </div>
            <div className="vhero-scrim" aria-hidden="true" />
            <svg className="vhero-curve" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" focusable="false" data-enter="curve">
              <path d={CURVE} />
            </svg>
          </div>
          <HeroDecor />
        </div>

        <div className="wrap vhero-copy">
          <h1 id="hero-title" className="display vhero-title">
            <span className="rise-mask">
              <span className="inline-block" data-enter="line">
                Care,
              </span>
            </span>{" "}
            <span className="rise-mask">
              <span className="inline-block" data-enter="line">
                designed
              </span>
            </span>{" "}
            <span className="rise-mask vhero-accent">
              <em className="inline-block" data-enter="line">
                together.
              </em>
            </span>
          </h1>
          <div className="rise-line">
            <p className="vhero-lede" data-enter="lede">
              You tell us what you need, we suggest caregivers who fit, and you choose who comes to your home.
            </p>
          </div>
          <div className="vhero-actions">
            <Link href="/request" className="btn" data-enter="after">
              Request care
            </Link>
            <a href={PHONE.href} data-track-location="hero" className="vhero-call" data-enter="after">
              or call <span className="text-link">{PHONE.display}</span>
            </a>
          </div>
        </div>

        <div className="wrap vhero-dayrow">
          <HeroDay video={motion && !failed ? video : null} paused={paused} canPause={motion && !failed} onToggle={() => setStopped((s) => !s)} />
        </div>
      </div>
    </section>
  );
}

export default Hero;
