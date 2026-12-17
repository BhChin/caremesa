"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { NAV, PHONE, SERVICES, serviceHref } from "@/lib/site";
import { ResponsePromise } from "./ResponsePromise";

/**
 * Site header: a floating cream pill, 60px high, fixed on every page. Logo; Services menu, Caregivers,
 * Cost, About in the center; the phone number as plain text and Request care on the right. Under 1100px
 * the number goes (it is in the hero, the closing block and the mobile bar); under 900px the links move
 * into a full-screen menu rendered in a portal. Over the home hero its shadow is soft; past the hero,
 * and on pages without one, a little stronger (data-over-hero). Nothing else changes.
 */
export function SiteHeader() {
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = document.getElementById("hero");
    const el = bar.current;
    if (!hero || !el) return;
    // "Over the hero" until the hero's end has passed under the header.
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-over-hero", e.isIntersecting), { rootMargin: "-74px 0px 0px 0px" });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  return (
    <header ref={bar} className="site-header bg-cream text-deep">
      {/* Fills with the page's scroll (components/motion/ScrollMotion.tsx). Not there with motion off. */}
      <span className="header-progress" aria-hidden="true" />
      <Link href="/" aria-label="CareMesa home" className="shrink-0 justify-self-start rounded-sm">
        <Logo title="CareMesa" className="w-[clamp(92px,28vw,120px)]" />
      </Link>

      <nav aria-label="Main" className="hidden items-center gap-2 min-[900px]:flex">
        <ServicesMenu />
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={navItem}>
            {n.label}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-1 justify-self-end min-[900px]:gap-3">
        <a
          href={PHONE.href}
          data-track-location="header"
          aria-label={`Call ${PHONE.display}`}
          className={`${navItem.replace("inline-flex ", "")} hidden whitespace-nowrap min-[1100px]:inline-flex`}
        >
          {PHONE.display}
        </a>
        <Link href="/request" className="btn hidden min-h-11 px-3 py-2 text-[15px] min-[360px]:px-4 min-[430px]:px-5 min-[430px]:text-[16px] md:inline-flex">
          Request care
        </Link>
        <MobileMenu />
      </div>
    </header>
  );
}

const navItem = "inline-flex min-h-11 items-center rounded-full px-3 text-[16px] font-medium underline-offset-4 hover:underline";

function ServicesMenu() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="relative"
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button ref={button} type="button" className={`${navItem} gap-1.5`} aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        Services
        <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true" className={`transition-transform duration-(--dur-fast) ease-(--ease-in-out) ${open ? "rotate-180" : ""}`}>
          <path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      <ul
        id={id}
        hidden={!open}
        className="absolute top-full left-0 mt-3 w-72 rounded-[22px] bg-cream p-2 text-deep shadow-[0_12px_40px_rgba(6,77,42,0.25)] ring-1 ring-deep/10"
      >
        {SERVICES.map((s) => (
          <li key={s.id}>
            <Link
              href={serviceHref(s)}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-xl px-4 text-[16px] font-medium hover:bg-deep/10"
            >
              {s.name}
            </Link>
          </li>
        ))}
        <li className="mt-1 border-t border-deep/15 pt-1">
          <Link href="/#services" onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-xl px-4 text-[16px] font-medium hover:bg-deep/10">
            All services
          </Link>
        </li>
      </ul>
    </div>
  );
}

function MobileMenu() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- portals need the DOM, so render after mount
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        requestAnimationFrame(() => button.current?.focus());
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => button.current?.focus());
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        className={`${navItem} min-w-11 justify-center px-0 min-[900px]:hidden`}
        aria-expanded={open}
        aria-controls={id}
        aria-label="Menu"
        onClick={() => setOpen(true)}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>
      {mounted &&
        createPortal(
          <div
            ref={panel}
            id={id}
            hidden={!open}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            data-lenis-prevent
            className="fixed inset-0 z-[80] overflow-y-auto bg-cream px-[clamp(20px,5vw,72px)] py-4 text-deep min-[900px]:hidden"
          >
            <div className="flex items-center justify-between">
              <Link href="/" onClick={() => setOpen(false)} aria-label="CareMesa home" className="rounded-sm">
                <Logo title="CareMesa" className="w-[104px]" />
              </Link>
              <button type="button" onClick={close} className={navItem}>
                Close
              </button>
            </div>
            <nav aria-label="Mobile" className="mt-8">
              <p id={`${id}-services`} className="text-[18px] text-muted">
                Services
              </p>
              <ul aria-labelledby={`${id}-services`}>
                {SERVICES.map((s) => (
                  <li key={s.id}>
                    <Link href={serviceHref(s)} onClick={() => setOpen(false)} className="flex min-h-12 items-center text-xl font-semibold">
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-6 border-t border-deep/15 pt-4">
                {NAV.map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center text-xl font-semibold">
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-8 grid gap-3 min-[400px]:grid-cols-2">
              <a href={PHONE.href} data-track-location="mobile_menu" className="btn btn-ghost min-h-12 text-deep">
                Call {PHONE.display}
              </a>
              <Link href="/request" onClick={() => setOpen(false)} className="btn min-h-12">
                Request care
              </Link>
            </div>
            <ResponsePromise className="mt-3" />
          </div>,
          document.body,
        )}
    </>
  );
}

export default SiteHeader;
