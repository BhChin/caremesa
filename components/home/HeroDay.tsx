"use client";

import { useEffect, useState } from "react";

/** The edit: five shots, hard cuts between them (seconds). scripts/hero-contrast.mjs uses the same cuts. */
export const HERO_CUTS = [2.83, 5.71, 9.0, 11.96] as const;
export const HERO_SHOTS = ["Morning light", "Morning tea", "A shared orange", "An afternoon walk", "Evening"] as const;

/**
 * The edit is 24fps and the cut times are rounded to hundredths (shot 3 starts on frame 137, 5.708s, not
 * 5.71s). Half a frame of slack puts every cut on its first frame.
 */
const HALF_FRAME = 0.5 / 24;
const shotAt = (t: number) => HERO_CUTS.filter((c) => t >= c - HALF_FRAME).length;

type HeroDayProps = {
  /** The hero's video, or null when there is none (motion off, failed, not mounted yet). */
  video: HTMLVideoElement | null;
  /** The visitor's pause, or motion off. */
  paused: boolean;
  /** Whether the hero has a video to pause at all (motion on and the video has not failed). */
  canPause: boolean;
  onToggle: () => void;
};

/**
 * "A day of care": bottom right of the hero, above the curve. A caption for the current shot, five
 * marks (one per shot, the current one a marigold disc) and the video's pause button at the end.
 * Driven by the video's own currentTime (each presented frame's media time where the browser reports
 * it), so it follows pauses, seeks and loops exactly. The same clock sets data-shot on the video.
 *
 * The caption and the marks are decorative (aria-hidden) and only show once the video has frames to
 * show (never with motion off or after a failure). The button shows whenever there is a video to pause,
 * so a visitor whose browser refused to autoplay can still press Play.
 */
export function HeroDay({ video, paused, canPause, onToggle }: HeroDayProps) {
  const [shot, setShot] = useState(0);
  /** The video that has frames to show, if any. */
  const [ready, setReady] = useState<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!video) return;
    /** The shot on screen: for the marker, and as data-shot on the video for its per-shot framing (globals.css). */
    const read = (t = video.currentTime) => {
      const s = shotAt(t);
      video.dataset.shot = String(s + 1);
      setShot(s);
    };
    // Where it exists, every presented frame reports its own media time, so the framing changes on the cut.
    let frame = 0;
    let raf = 0;
    const rvfc = typeof video.requestVideoFrameCallback === "function";
    const onFrame = (_: number, meta: VideoFrameCallbackMetadata) => {
      read(meta.mediaTime);
      frame = video.requestVideoFrameCallback(onFrame);
    };
    const loop = () => {
      read();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (rvfc) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      read();
    };
    const loaded = () => {
      setReady(video.readyState >= 2 ? video : null);
      read();
    };
    const gone = () => setReady(null);
    loaded();
    if (rvfc) frame = video.requestVideoFrameCallback(onFrame);
    else if (!video.paused) start();
    video.addEventListener("loadeddata", loaded);
    video.addEventListener("playing", start);
    video.addEventListener("pause", stop);
    video.addEventListener("seeked", stop);
    video.addEventListener("emptied", gone);
    return () => {
      cancelAnimationFrame(raf);
      if (rvfc) video.cancelVideoFrameCallback(frame);
      video.removeEventListener("loadeddata", loaded);
      video.removeEventListener("playing", start);
      video.removeEventListener("pause", stop);
      video.removeEventListener("seeked", stop);
      video.removeEventListener("emptied", gone);
    };
  }, [video]);

  const shown = canPause && !!video && ready === video;

  // The wrapper is always there (from the server markup on), so the hero's entrance includes it.
  return (
    <div className="vhero-day" data-enter="after">
      {shown && (
        <>
          <span className="vhero-day-caption" aria-hidden="true">
            {HERO_SHOTS.map((c, i) => (
              <span key={c} data-on={i === shot || undefined}>
                {c}
              </span>
            ))}
          </span>
          <span className="vhero-day-marks" aria-hidden="true" data-shot={shot + 1}>
            {HERO_SHOTS.map((c) => (
              <i key={c} />
            ))}
            <b />
          </span>
        </>
      )}
      {/* WCAG 2.2.2: the moving background can be paused. Gone when there is no video to pause. */}
      {canPause && (
        <button type="button" onClick={onToggle} aria-label={paused ? "Play video" : "Pause video"} className="vhero-pause">
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
            {paused ? <path d="M3 1l10 6-10 6z" fill="currentColor" /> : <path d="M2 1h3.5v12H2zM8.5 1H12v12H8.5z" fill="currentColor" />}
          </svg>
        </button>
      )}
    </div>
  );
}
