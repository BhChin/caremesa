/* Server-safe pieces of the motion preference (lib/motion-pref.ts is client only). */

export const MOTION_KEY = "cm_motion";
/** Class on <html> whenever motion is off (reduced motion or paused). Set before first paint by STILL_SCRIPT. */
export const STILL_CLASS = "cm-still";

/**
 * Class on <html> whenever script runs, set before first paint. Without it (no JavaScript) the home
 * hero shows its settled window, as it does with motion off (globals.css).
 */
export const JS_CLASS = "cm-js";

/** Inline head script: mark script as on, then apply a stored pause, or reduced motion, before the first paint. */
export const STILL_SCRIPT = `document.documentElement.classList.add("${JS_CLASS}");try{if(localStorage.getItem("${MOTION_KEY}")==="paused"||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("${STILL_CLASS}")}catch(e){}`;
