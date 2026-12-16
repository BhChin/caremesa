/*
 * Whether decorative motion may run: off when the visitor prefers reduced motion, or when they
 * pressed "Pause animations" (remembered in localStorage). Paused means exactly the same as
 * reduced motion. Client only.
 */
"use client";

import { useSyncExternalStore } from "react";

import { MOTION_KEY, STILL_CLASS } from "./motion-script";

export { MOTION_KEY, STILL_CLASS };

const listeners = new Set<() => void>();
let paused: boolean | null = null;
let mq: MediaQueryList | null = null;

function readPaused() {
  try {
    return localStorage.getItem(MOTION_KEY) === "paused";
  } catch {
    return false;
  }
}

function query() {
  if (!mq && typeof window !== "undefined") {
    mq = matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", emit);
  }
  return mq;
}

function emit() {
  if (typeof document !== "undefined") document.documentElement.classList.toggle(STILL_CLASS, !motionAllowed());
  listeners.forEach((l) => l());
}

export function isPaused() {
  if (paused === null) paused = typeof window === "undefined" ? false : readPaused();
  return paused;
}

export function prefersReduced() {
  return !!query()?.matches;
}

/** True when decorative motion may run. */
export function motionAllowed() {
  if (typeof window === "undefined") return false;
  return !prefersReduced() && !isPaused();
}

export function setPaused(p: boolean) {
  paused = p;
  try {
    if (p) localStorage.setItem(MOTION_KEY, "paused");
    else localStorage.removeItem(MOTION_KEY);
  } catch {
    // Storage blocked: the choice still holds for this page view.
  }
  emit();
}

export function subscribeMotion(l: () => void) {
  query();
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** React: whether motion may run. False on the server and in the first client render. */
export function useMotionAllowed() {
  return useSyncExternalStore(subscribeMotion, motionAllowed, () => false);
}

/** React: whether the visitor pressed Pause (not reduced motion). */
export function usePaused() {
  return useSyncExternalStore(subscribeMotion, isPaused, () => false);
}

/** React: whether the OS asks for reduced motion. */
export function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, prefersReduced, () => false);
}
