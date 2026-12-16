"use client";

import { setPaused, usePaused, useReducedMotion } from "@/lib/motion-pref";

/**
 * "Pause animations": stops the caregiver figure, the hero background and every transition, and
 * is remembered on this device. Paused means the same as the system's reduced motion setting.
 * It is right after the skip link (seen with keyboard focus), at the start of the footer, and on
 * /accessibility.
 */
export function MotionToggle({ className = "" }: { className?: string }) {
  const paused = usePaused();
  const reduced = useReducedMotion();
  return (
    <button
      type="button"
      onClick={() => setPaused(!paused)}
      disabled={reduced}
      className={`inline-flex min-h-11 items-center gap-2 text-left underline-offset-4 hover:underline disabled:no-underline ${className}`}
    >
      <svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
        {paused || reduced ? <path d="M4 2l12 7-12 7z" fill="currentColor" /> : <path d="M4 2h3.5v14H4zM10.5 2H14v14h-3.5z" fill="currentColor" />}
      </svg>
      {reduced ? "Animations off (device setting)" : paused ? "Play animations" : "Pause animations"}
    </button>
  );
}

export default MotionToggle;
