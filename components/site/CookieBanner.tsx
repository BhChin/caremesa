"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";

/*
 * Cookie consent, the equivalent of the old site's banner. Default: essential only. Nothing
 * non-essential is set until the visitor accepts; `hasConsent("analytics")` is what analytics
 * code must check before loading. The choice itself is kept in localStorage (essential).
 */

const KEY = "cm_consent";
type Choice = "all" | "essential";
const EVENT = "cm-consent";

function read(): Choice | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "all" || v === "essential" ? v : null;
  } catch {
    return null;
  }
}

let reopen = false;
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
const snapshot = () => (reopen ? "open" : (read() ?? "open"));
/* Rendered on the server too, so the banner paints with the page rather than after hydration.
   CONSENT_SCRIPT (inline in <head>) hides it before first paint when a choice is already stored,
   and the client snapshot then removes it. */
const serverSnapshot = () => "open";

/** Inline <head> script: mark the document when a consent choice exists, before first paint. */
export const CONSENT_SCRIPT = `try{var c=localStorage.getItem(${JSON.stringify(KEY)});if(c==="all"||c==="essential")document.documentElement.classList.add("cm-consented")}catch(e){}`;

function choose(c: Choice) {
  try {
    localStorage.setItem(KEY, c);
  } catch {}
  reopen = false;
  window.dispatchEvent(new Event(EVENT));
}

export function hasConsent(kind: "analytics") {
  return kind === "analytics" && read() === "all";
}

export function CookieBanner() {
  const state = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const open = state === "open";
  const box = useRef<HTMLElement>(null);

  // Reserve the banner's height as scroll padding, so a focused element is never hidden under it.
  useEffect(() => {
    const root = document.documentElement;
    const el = box.current;
    if (!open || !el) {
      root.style.removeProperty("--cookie-h");
      return;
    }
    const ro = new ResizeObserver(() => root.style.setProperty("--cookie-h", `${el.offsetHeight + 12}px`));
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--cookie-h");
    };
  }, [open]);

  if (!open) return null;
  return (
    <section
      ref={box}
      aria-labelledby="cookie-title"
      data-cookie-banner
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl rounded-2xl bg-ink p-5 text-cream shadow-[0_12px_40px_rgba(0,0,0,0.35)] sm:inset-x-auto sm:right-5 sm:bottom-5"
    >
      <h2 id="cookie-title" className="text-lg font-semibold">
        Cookies
      </h2>
      <p className="mt-1 text-[18px] leading-normal">
        We use essential cookies so the site works. With your OK we would also use analytics cookies to see how the site is used. Saying no will not
        stop anything on the site from working.{" "}
        <Link href="/privacy#cookies" className="underline underline-offset-4">
          Privacy and cookies
        </Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn min-h-11 text-base" onClick={() => choose("all")}>
          Accept
        </button>
        <button type="button" className="btn btn-ghost min-h-11 text-base" onClick={() => choose("essential")}>
          Essential only
        </button>
      </div>
    </section>
  );
}

/** Footer link that reopens the banner. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        reopen = true;
        // Otherwise the pre-paint hide (CONSENT_SCRIPT) would keep the reopened banner hidden.
        document.documentElement.classList.remove("cm-consented");
        window.dispatchEvent(new Event(EVENT));
      }}
    >
      Cookie settings
    </button>
  );
}

export default CookieBanner;
