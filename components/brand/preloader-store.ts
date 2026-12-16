/*
 * Tiny shared state between the Preloader (in the root layout) and anything on the page that
 * waits for it, such as <RevealGroup>. Module scope, so every client component shares it.
 */

export const STORAGE_KEY = "caremesa_loaded";
/** Class set on <html> (before first paint, by the inline script in layout) to skip the overlay. */
export const SKIP_CLASS = "cm-skip";

/**
 * revealed: the overlay has started to fade (scroll is released).
 * entered: the page's own entrance may play (the overlay is under 20% opacity and the logo is
 *   nearly in the header, or there was no overlay). `enteredAt` is performance.now() at that moment.
 * done: the overlay is gone.
 */
type State = { run: number; revealed: boolean; entered: boolean; enteredAt: number; done: boolean };

const SERVER: State = { run: 0, revealed: false, entered: false, enteredAt: 0, done: false };
let state: State = SERVER;
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export const getState = () => state;
export const getServerState = () => SERVER;

export function markRevealed() {
  if (!state.revealed) set({ ...state, revealed: true });
}

/** The hero (or any page entrance) may start now. */
export function markEntered() {
  if (!state.entered) set({ ...state, revealed: true, entered: true, enteredAt: performance.now() });
}

/** The overlay is gone and the page can scroll. */
export function markDone() {
  if (!state.done) set({ ...state, revealed: true, entered: true, enteredAt: state.entered ? state.enteredAt : performance.now(), done: true });
}

export function hasSeenPreloader() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function rememberPreloader() {
  try {
    sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    /* storage unavailable (private mode, blocked): show again next time */
  }
}

/** Dev only: clear the session flag and remount the preloader. */
export function replayPreloader() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {}
  document.documentElement.classList.remove(SKIP_CLASS);
  set({ run: state.run + 1, revealed: false, entered: false, enteredAt: 0, done: false });
}

/** Inline, render-blocking script for <head>: hides the overlay before first paint on repeat visits. */
export const SKIP_SCRIPT = `try{if(sessionStorage.getItem(${JSON.stringify(STORAGE_KEY)})==="1")document.documentElement.classList.add(${JSON.stringify(SKIP_CLASS)})}catch(e){}`;
