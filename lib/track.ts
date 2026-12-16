/*
 * Analytics, vendor-free for now. Every event goes through track(). In development it logs to the
 * console; in production it dispatches a `cm:track` DOM event that a vendor adapter can listen to
 * later (only after the visitor accepts analytics cookies, see CookieBanner.hasConsent).
 *
 * No personal data: props are limited to the keys and value types below, and anything else is
 * dropped. Never pass names, phone numbers, emails, messages or free text.
 */

export type TrackEvent =
  | "call_click" // { location }
  | "request_start" // { source, service? }
  | "request_step" // { step: 1 | 2 | 3, source? }
  | "request_submit" // { services, count, form? }
  | "caregiver_apply_submit" // {}
  | "scene_skip"; // { scene }

type Props = {
  location?: string;
  source?: "request_page" | "inline" | "service_page" | "hero";
  service?: string;
  services?: string;
  count?: number;
  step?: 1 | 2 | 3;
  scene?: string;
  /** Which form sent a request: the full flow has none. */
  form?: "callback";
};

const ALLOWED = new Set<keyof Props>(["location", "source", "service", "services", "count", "step", "scene", "form"]);

export function track(event: TrackEvent, props: Props = {}) {
  if (typeof window === "undefined") return;
  const clean: Props = {};
  for (const [k, v] of Object.entries(props) as [keyof Props, unknown][]) {
    // Short machine values only: ids, slugs, numbers. A guard against personal data slipping in.
    if (ALLOWED.has(k) && (typeof v === "number" || (typeof v === "string" && /^[a-z0-9_,-]{1,80}$/i.test(v)))) {
      (clean as Record<string, unknown>)[k] = v;
    }
  }
  if (process.env.NODE_ENV !== "production") console.info("[track]", event, clean);
  window.dispatchEvent(new CustomEvent("cm:track", { detail: { event, props: clean } }));
}
