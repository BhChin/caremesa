"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ResponsePromise } from "@/components/site/ResponsePromise";
import { PHONE } from "@/lib/site";

/**
 * Call and Request care, always in reach once the page has scrolled past the `afterId` marker
 * (the hero, or a page's intro). Mobile only: a sticky bar with two equal buttons, Call and Request
 * care. On wider screens the fixed header already carries both.
 * Hidden again while a request flow is open on screen: the inline step one (#start). The /request
 * page itself does not render this component.
 */
export function RequestCta({ afterId }: { afterId: string }) {
  const [past, setPast] = useState(false);
  const [flowOpen, setFlowOpen] = useState(false);
  const raf = useRef(0);
  const bar = useRef<HTMLDivElement>(null);
  const show = past && !flowOpen;

  useEffect(() => {
    const marker = document.getElementById(afterId);
    if (!marker) return;
    // The marker's place on the page, read on resize and when the page's height changes, never per scroll.
    let at = 0;
    const measure = () => {
      // The page keeps room for the bar on phones, shown or not, so nothing jumps when it slides in.
      const b = bar.current;
      if (b && getComputedStyle(b).display !== "none") document.documentElement.style.setProperty("--bar-room", `${b.offsetHeight}px`);
      else document.documentElement.style.removeProperty("--bar-room");
      at = marker.getBoundingClientRect().top + window.scrollY;
    };
    const check = () => {
      raf.current = 0;
      setPast(at - window.scrollY < window.innerHeight * 0.5);
    };
    const onScroll = () => {
      if (!raf.current) raf.current = requestAnimationFrame(check);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    check();
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf.current);
      document.documentElement.style.removeProperty("--bar-room");
    };
  }, [afterId]);

  // Step one of the request flow on screen: the bar would only duplicate it and cover it.
  useEffect(() => {
    const flow = document.getElementById("start");
    if (!flow) return;
    const io = new IntersectionObserver(([e]) => setFlowOpen(e.isIntersecting), { threshold: 0.05 });
    io.observe(flow);
    return () => io.disconnect();
  }, []);

  // While the mobile bar shows, reserve its height so focused elements scroll clear of it.
  useEffect(() => {
    const root = document.documentElement;
    const visible = show && bar.current && getComputedStyle(bar.current).display !== "none";
    if (visible) root.style.setProperty("--bar-h", `${bar.current!.offsetHeight}px`);
    else root.style.removeProperty("--bar-h");
    return () => {
      root.style.removeProperty("--bar-h");
    };
  }, [show]);

  return (
    <aside aria-label="Quick request">
      <div
        ref={bar}
        className={`fixed inset-x-0 bottom-0 z-50 border-t border-deep/20 bg-cream/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur transition-transform duration-(--dur-base) ease-(--ease-in-out) md:hidden ${
          show ? "translate-y-0" : "pointer-events-none translate-y-full"
        }`}
        aria-hidden={!show}
        inert={!show}
      >
        <ResponsePromise className="mb-2 text-center text-[16px]" />
        <div className="grid grid-cols-2 gap-3">
          <a
            href={PHONE.href}
            data-track-location="sticky_bar"
            aria-label={`Call ${PHONE.display}`}
            className="btn btn-ghost min-h-12 text-base text-deep"
          >
            Call
          </a>
          <Link href="/request" className="btn min-h-12 text-base">
            Request care
          </Link>
        </div>
      </div>
    </aside>
  );
}

export default RequestCta;
