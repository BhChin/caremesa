/*
 * Home's two pinned moments, the only pins on the site. Each adds at most 150vh of scroll, has a
 * "Skip this section" link before it (app/page.tsx), and is held by CSS position: sticky, so the
 * browser keeps it still on its own scrolling thread. Script only draws the moment, as a pure function
 * of progress, drawn once per animation frame. The hand-off caregiver keeps pace with the scroll exactly
 * (the owner asked for the original speed; Lenis smooths the scroll), easing only to catch up after she
 * gets up from the sill. The services row eases toward the scroll (lib/follow.ts, 0.12 of the way per
 * 60 fps frame). The pin itself (CSS sticky) never lags.
 *
 *   hand-off   (desktop, 900px and up) The hero stage sticks for 150vh of scroll (--handoff-len). The copy
 *              lifts away and one caregiver carries the film, shrinking into an arched window, to the
 *              right; she sets it on a sill, levels it, puts the orange pot on the sill's far end and
 *              sits on its near end, while the partnership headline and its line rise in on the left
 *              (components/home/hero-figure.ts). The day-of-care marker travels with the film. The
 *              window lands exactly on a slot beside the headline, so the stage unpins with it in
 *              place and everything scrolls away together, the caregiver still seated.
 *   services   (desktop) The section's stage sticks for 150vh while the six tiles move left in one
 *              row. The tile nearest the middle is full size, its neighbours 0.92 and dimmed, and each
 *              tile's figures act as it crosses the middle (components/figure/track-gestures.ts).
 *              Under 900px nothing pins: the row is a native swipe carousel with scroll-snap, the
 *              counter follows the snap, and each tile plays its gesture once when it snaps to center.
 *
 * Keyboard: focus on anything inside a pin scrolls it to where that thing is on screen and settled
 * (the hero's copy: the top of the page; a tile: the tile in the middle), at once, never animated.
 * Arrow keys and the buttons under the counter move tile by tile.
 *
 * Built and torn down by ScrollMotion.tsx, so none of this runs without JavaScript, with reduced
 * motion or with "Pause animations": then the classes below are never set and the page is a plain stack.
 */
import { bindTrackGesture } from "@/components/figure/track-gestures";
import { glideTo, jumpTo } from "@/components/motion/SmoothScroll";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { ease, TRAVEL } from "@/lib/motion";
import { FIG_AT, FIG_MAX, FIG_PER_W, SILL } from "@/components/home/HeroDecor";
import { FigureView, SIT_AT, SIT_MS, scene, type HeroGeo } from "@/components/home/hero-figure";
import { follow, toward } from "@/lib/follow";

export const PIN_MEDIA = "(min-width: 900px)";

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** Progress of v through [a, b]. */
const span = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));

/** will-change on a set of elements only while they move: dropped 200ms after the last frame. */
function promoter(els: (HTMLElement | SVGElement)[]) {
  let on = false;
  const set = (v: boolean) => {
    if (v === on) return;
    on = v;
    for (const e of els) e.style.willChange = v ? "transform, opacity" : "";
  };
  const idle = gsap.delayedCall(0.2, () => set(false)).pause();
  return {
    poke() {
      set(true);
      idle.restart(true);
    },
    kill() {
      idle.kill();
      set(false);
    },
  };
}

/** Keyboard focus (not a mouse press, which focuses before its click lands) inside `root`. */
function onKeyboardFocus(root: Element, fn: (el: HTMLElement) => void) {
  const h = (e: FocusEvent) => {
    const el = e.target as HTMLElement;
    if (root.contains(el) && el.matches?.(":focus-visible")) fn(el);
  };
  document.addEventListener("focusin", h);
  return () => document.removeEventListener("focusin", h);
}

/* ---------------------------------------------------------------- hand-off */

/**
 * A jump of the scroll's progress of more than this in one frame (an anchor, the back button): the
 * eased progress lands there at once, and the caregiver fades out and back in at the new place.
 */
const JUMP = 0.35;
/** The hand-off caregiver's top speed, in figure units a second (about 2300px/s at 190px tall). */
const WALK = 6000;
/** And her joints never turn faster than this, in figure units a second (a quick turn, not a pop). */
const LIMB = 12000;

export function buildHandoff(): (() => void) | null {
  const hero = document.getElementById("hero");
  const stage = hero?.querySelector<HTMLElement>(".vhero-stage");
  const frame = hero?.querySelector<HTMLElement>(".vhero-frame");
  const scrim = hero?.querySelector<HTMLElement>(".vhero-scrim");
  const copy = hero?.querySelector<HTMLElement>(".vhero-copy");
  const dayrow = hero?.querySelector<HTMLElement>(".vhero-dayrow");
  const day = dayrow?.querySelector<HTMLElement>(".vhero-day");
  const decor = hero?.querySelector<HTMLElement>(".vhero-decor");
  const sill = decor?.querySelector<SVGSVGElement>(".vhero-sill");
  const pot = decor?.querySelector<SVGSVGElement>(".vhero-pot");
  const figbox = hero?.querySelector<HTMLElement>(".vhero-figbox");
  const fig = figbox?.querySelector<SVGSVGElement>(".vhero-fig");
  const intro = document.querySelector<HTMLElement>(".handoff-intro");
  const slot = intro?.querySelector<HTMLElement>(".handoff-slot");
  const text = intro ? [...intro.querySelectorAll<HTMLElement>("[data-handoff-text] > *")] : [];
  if (!hero || !stage || !frame || !scrim || !copy || !dayrow || !day || !decor || !sill || !pot || !figbox || !fig || !intro || !slot || !text.length) return null;

  const root = document.documentElement;
  root.classList.add("cm-handoff");

  let g: HeroGeo = { W: 1, H: 1, X: 0, Y: 0, w: 1, h: 1, s: 1, tx: 0, ty: 0, inset: [0, 0, 0, 0], u: 0.39, sillOut: 28, maxX: 0 };
  /** The marker's move to the window's bottom right, and the day row's own place in the stage. */
  let day0 = { dx: 0, dy: 0, ox: 0, oy: 0 };
  const moving = promoter([frame, dayrow, copy, decor, fig, ...text]);
  const placed = [decor, figbox];
  let view: FigureView | null = null;

  const clear = () => gsap.set([frame, dayrow, decor, sill, pot, fig], { clearProps: "transform,clipPath" });
  const measure = () => {
    clear();
    const W = frame.offsetWidth;
    const H = frame.offsetHeight;
    // The window: the slot's size, from CSS (42% of the content's width, 4:5, as tall as there is room for).
    const w = slot.offsetWidth;
    const h = slot.offsetHeight;
    // Where the slot is when the pin ends: the intro's top is then at the top of the screen, as is the stage's.
    const ir = intro.getBoundingClientRect();
    const sr = slot.getBoundingClientRect();
    const st = stage.getBoundingClientRect();
    const X = sr.left - st.left;
    const Y = sr.top - ir.top;
    // The film is scaled evenly until it covers the window, then cropped to it: a little more from the
    // left, where the footage has least (its subjects sit in the right 55%).
    const s = Math.max(w / W, h / H);
    const cx = (W * s - w) * 0.65;
    const cy = (H * s - h) / 2;
    // Her height scales with the window (globals.css, the hand-off's --hw-fig), so the window, the
    // sill, the pot and she shrink together on short screens.
    const u = Math.min(FIG_MAX, w * FIG_PER_W) / 487;
    for (const el of placed) el.style.setProperty("--u", `${u}px`);
    g = {
      W,
      H,
      X,
      Y,
      w,
      h,
      s,
      tx: X - cx,
      ty: Y - cy,
      inset: [cy / s, (W * s - w - cx) / s, (H * s - h - cy) / s, cx / s],
      u,
      sillOut: SILL.out,
      maxX: st.width - 8 - 70 * u,
    };
    // The decor sits on the window's final place; the caregiver and the pot move from their places there.
    for (const el of placed) Object.assign(el.style, { left: `${X}px`, top: `${Y}px`, width: `${w}px`, height: `${h}px` });
    const restX = X + FIG_AT.dx * u;
    const restY = Y + h + 2 + FIG_AT.dy * u;
    const pr = pot.getBoundingClientRect();
    const potRest = { potX: pr.left + pr.width / 2 - st.left, potY: pr.bottom - st.top };
    view?.setRest({ x: restX, y: restY, ...potRest });
    rest = { x: restX, y: restY, ...potRest };
    // The marker ends inside the window's bottom right corner, 16px in.
    const dr = day.getBoundingClientRect();
    const rr = dayrow.getBoundingClientRect();
    day0 = { dx: sr.left + w - 16 - dr.right, dy: Y + h - 16 - (dr.bottom - st.top), ox: rr.left - st.left, oy: rr.top - st.top };
  };
  let rest = { x: 0, y: 0, potX: 0, potY: 0 };

  const f = (v: number) => v.toFixed(2);
  let last = NaN;
  const draw = (p: number, sit: number) => {
    const sc = scene(p, g, ease.inOut(sit));
    const { win } = sc;
    const e = win.e;
    // The window: scaled and moved into place, tilted about its own middle while carried.
    const turn = (ox: number, oy: number) =>
      win.tilt ? `translate(${f(win.cx - ox)}px, ${f(win.cy - oy)}px) rotate(${win.tilt.toFixed(3)}deg) translate(${f(ox - win.cx)}px, ${f(oy - win.cy)}px) ` : "";
    frame.style.transform = e > 0 ? `${turn(0, 0)}translate3d(${f(g.tx * e)}px, ${f(g.ty * e + win.lift)}px, 0) scale(${win.sc.toFixed(4)})` : "";
    frame.style.clipPath = win.clip;
    dayrow.style.transform = e > 0 ? `${turn(day0.ox, day0.oy)}translate3d(${f(day0.dx * e)}px, ${f(day0.dy * e + win.lift)}px, 0)` : "";
    // The sill and the pot sit with the window as it settles, and the sill draws left to right.
    decor.style.transform = win.tilt || win.lift ? `translate3d(0, ${f(win.lift)}px, 0) rotate(${win.tilt.toFixed(3)}deg)` : "";
    sill.style.clipPath = sc.sill < 1 ? `inset(0 ${f((1 - sc.sill) * 100)}% 0 0)` : "";
    // The copy lifts away first, gone before the caregiver comes in; the scrim goes with it.
    const c = span(p, 0, 0.15);
    copy.style.transform = c > 0 ? `translate3d(0, ${f(-TRAVEL * c)}px, 0)` : "";
    copy.style.opacity = c > 0 ? String(1 - c) : "";
    scrim.style.opacity = p > 0 ? String(1 - span(p, 0, 0.3)) : "";
    hero.toggleAttribute("data-lifted", c > 0.5);
    // The headline and its line rise in on the left as she sits.
    text.forEach((el, i) => {
      const k = ease.out(span(p, 0.75 + i * 0.08, 0.92 + i * 0.08));
      el.style.opacity = k < 1 ? String(k) : "";
      el.style.transform = k < 1 ? `translate3d(0, ${f(24 * (1 - k))}px, 0)` : "";
    });
    // The caregiver: a jump fades her out, and back in at the pose for where the scroll landed.
    view ??= new FigureView(fig, figbox, decor, pot, rest);
    view.show(sc.fig, Math.abs(p - last) > JUMP);
    last = p;
  };

  /*
   * The one loop: the scroll's progress (target) is read from ScrollTrigger; the drawn progress (pe)
   * follows it. Sitting is timed: past SIT_AT she sits down over SIT_MS, and before she has got up
   * again the drawn progress waits just under SIT_AT, so scrolling back up plays it in reverse.
   */
  let target = 0;
  let pe = 0;
  let sitT = 0;
  let dirty = true;
  /** Catching up after getting up from the sill (see the loop). */
  let catching = false;
  const land = (p: number) => {
    target = pe = p;
    sitT = p >= SIT_AT ? 1 : 0;
    catching = false;
    dirty = true;
  };
  /** True where going from progress a to b in one frame is faster than she can walk or turn. */
  const tooFast = (fa: ReturnType<typeof scene>["fig"], b: number, s: number) => {
    const fb = scene(b, g, 0).fig;
    if (Math.abs(fb.x - fa.x) > WALK * g.u * s) return true;
    for (let i = 0; i < fa.pose.length; i++) if (Math.abs(fb.pose[i] - fa.pose[i]) > LIMB * s) return true;
    return false;
  };
  const loop = (_time: number, dt: number) => {
    let to = target;
    if (Math.abs(to - pe) > JUMP && Math.abs(to - last) > JUMP) {
      // Jumped (an anchor, the back button): there at once.
      land(to);
    } else {
      if (sitT > 0 && to < SIT_AT) {
        to = SIT_AT - 0.001;
        catching = true;
      }
      // She keeps pace with the scroll exactly, as before the figure pass (Lenis already smooths it),
      // except when catching up after getting up from the sill: then she eases there, never faster
      // than WALK and LIMB allow, so the scroll she missed while standing up is a glide, not a jump.
      let p = catching ? follow(pe, to, dt) : to;
      const secs = dt / 1000;
      // The caps always hold (a stalled frame, a fling): at the scroll's own pace they never bite.
      const from = p !== pe ? scene(pe, g, 0).fig : null;
      if (from && tooFast(from, p, secs)) {
        let lo = pe;
        let hi = p;
        for (let i = 0; i < 5; i++) {
          const mid = (lo + hi) / 2;
          if (tooFast(from, mid, secs)) hi = mid;
          else lo = mid;
        }
        // A true break in the scene (none is meant to be there) still moves on, a sliver a frame.
        p = lo === pe ? hi : lo;
      }
      if (catching && sitT === 0 && Math.abs(p - to) < 0.002) catching = false;
      const s = toward(sitT, p >= SIT_AT ? 1 : 0, dt, SIT_MS);
      if (p !== pe || s !== sitT) dirty = true;
      pe = p;
      sitT = s;
    }
    if (!dirty) return;
    dirty = false;
    moving.poke();
    draw(pe, sitT);
  };

  measure();
  const st = ScrollTrigger.create({
    trigger: hero,
    start: "top top",
    // The pin's length: what the hero is taller than its stage by (--handoff-len, globals.css).
    end: () => `+=${hero.offsetHeight - stage.offsetHeight}`,
    onRefreshInit: clear,
    onRefresh: (self) => {
      // Laid out again (a resize, fonts): in place for where the scroll is, without easing there.
      measure();
      last = NaN;
      land(self.progress);
      loop(0, 0);
    },
    onUpdate: (self) => {
      target = self.progress;
    },
  });
  land(st.progress);
  loop(0, 0);
  gsap.ticker.add(loop);

  // Keyboard focus on the hero's copy (Request care, the phone link): back to the top, where it is in place.
  const unFocus = onKeyboardFocus(copy, () => {
    if (window.scrollY > 0) jumpTo(0);
    last = NaN;
    land(0);
    loop(0, 0);
  });

  return () => {
    unFocus();
    gsap.ticker.remove(loop);
    st.kill();
    moving.kill();
    view?.kill();
    for (const el of placed) el.style.removeProperty("--u");
    root.classList.remove("cm-handoff");
    hero.removeAttribute("data-lifted");
    for (const el of placed) for (const k of ["left", "top", "width", "height"] as const) el.style.removeProperty(k);
    gsap.set([frame, dayrow, copy, scrim, decor, sill, pot, fig, ...text], { clearProps: "transform,opacity,clipPath,willChange,zIndex" });
  };
}

/* ---------------------------------------------------------------- services track */

export function buildTrack(): (() => void) | null {
  const section = document.getElementById("services");
  const pin = section?.querySelector<HTMLElement>(".svc-pin");
  const viewport = section?.querySelector<HTMLElement>(".svc-viewport");
  const track = section?.querySelector<HTMLElement>(".svc-track");
  const items = track ? ([...track.children] as HTMLElement[]) : [];
  const count = section?.querySelector<HTMLElement>(".svc-count-n");
  const bar = section?.querySelector<HTMLElement>(".svc-bar > i");
  const prev = section?.querySelector<HTMLButtonElement>("[data-svc-prev]");
  const next = section?.querySelector<HTMLButtonElement>("[data-svc-next]");
  if (!section || !pin || !viewport || !track || items.length < 2 || !count || !bar || !prev || !next) return null;

  const N = items.length;
  const gestures = items.map((li) => {
    const svg = li.querySelector<SVGSVGElement>("svg[data-tile]");
    return svg ? bindTrackGesture(svg) : null;
  });
  const links = items.map((li) => li.querySelector<HTMLAnchorElement>("a"));
  const indexOf = (el: Element) => items.findIndex((li) => li.contains(el));
  let shown = -1;
  const setCount = (i: number) => {
    if (i === shown) return;
    shown = i;
    count.textContent = String(i + 1);
    prev.setAttribute("aria-disabled", String(i === 0));
    next.setAttribute("aria-disabled", String(i === N - 1));
  };

  // Arrow keys move focus tile to tile; the focus then scrolls the track (pinned) or the carousel (native).
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = indexOf(e.target as Element);
    if (i < 0) return;
    const j = Math.max(0, Math.min(N - 1, i + (e.key === "ArrowRight" ? 1 : -1)));
    e.preventDefault();
    links[j]?.focus();
  };
  track.addEventListener("keydown", onKey);
  const common = () => {
    track.removeEventListener("keydown", onKey);
    gestures.forEach((g) => g?.restore());
  };

  const root = document.documentElement;
  if (matchMedia(PIN_MEDIA).matches) {
    root.classList.add("cm-track");
    let geo = { x0: 0, total: 1, step: 1, center: 0, offs: [] as number[], w: 0 };
    const moving = promoter([track, ...items]);
    const measure = () => {
      gsap.set([track, ...items], { clearProps: "transform" });
      // Everything along the track's own untransformed left edge.
      const tr = track.getBoundingClientRect();
      const vr = viewport.getBoundingClientRect();
      const offs = items.map((li) => {
        const r = li.getBoundingClientRect();
        return r.left - tr.left + r.width / 2;
      });
      const w = items[0].offsetWidth;
      const step = offs[1] - offs[0];
      const center = vr.left + vr.width / 2 - tr.left;
      geo = { x0: center - offs[0], total: offs[N - 1] - offs[0], step, center, offs, w };
    };
    const draw = (p: number) => {
      const x = geo.x0 - p * geo.total;
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      items.forEach((li, i) => {
        const d = (x + geo.offs[i] - geo.center) / geo.step;
        const far = Math.min(1, Math.abs(d));
        // Full size in the middle, 0.92 and slightly dimmed one tile away (text stays above 4.5:1).
        li.style.transform = far > 0.001 ? `scale(${(1 - 0.08 * far).toFixed(4)})` : "";
        li.style.opacity = far > 0.001 ? String(1 - 0.14 * far) : "";
        if (Math.abs(d) < 1.6) gestures[i]?.draw(d);
      });
      bar.style.transform = `scaleX(${p.toFixed(4)})`;
      setCount(Math.round(p * (N - 1)));
    };
    measure();
    // The same eased loop as the hand-off: the row and its tiles' figures follow the scroll's progress.
    let target = 0;
    let pe = 0;
    const land = (p: number) => {
      target = pe = p;
      draw(p);
    };
    const loop = (_time: number, dt: number) => {
      if (pe === target) return;
      pe = follow(pe, target, dt);
      moving.poke();
      draw(pe);
    };
    const st = ScrollTrigger.create({
      trigger: pin,
      start: "top top",
      end: "bottom bottom",
      onRefreshInit: () => track.style.removeProperty("transform"),
      onRefresh: (self) => {
        measure();
        land(self.progress);
      },
      onUpdate: (self) => {
        target = self.progress;
      },
    });
    gestures.forEach((g) => g?.draw(1.2));
    land(st.progress);
    gsap.ticker.add(loop);
    // Whole pixels, rounded up: the section above can end on a fraction, and a scroll rounded down
    // would leave the stage that fraction short of sticking.
    const scrollFor = (i: number) => Math.ceil(st.start + (i / (N - 1)) * (st.end - st.start));
    const go = (i: number, keyboard: boolean) => {
      const y = scrollFor(Math.max(0, Math.min(N - 1, i)));
      if (keyboard) {
        jumpTo(y);
        land(i / (N - 1));
      } else glideTo(y);
    };
    // A tile focused from the keyboard comes to the middle, full size, at once.
    const unFocus = onKeyboardFocus(track, (el) => {
      const i = indexOf(el);
      if (i >= 0) go(i, true);
    });
    const now = () => Math.round(target * (N - 1));
    const onPrev = (e: MouseEvent) => go(now() - 1, e.detail === 0);
    const onNext = (e: MouseEvent) => go(now() + 1, e.detail === 0);
    prev.addEventListener("click", onPrev);
    next.addEventListener("click", onNext);
    return () => {
      unFocus();
      prev.removeEventListener("click", onPrev);
      next.removeEventListener("click", onNext);
      gsap.ticker.remove(loop);
      st.kill();
      moving.kill();
      root.classList.remove("cm-track");
      gsap.set([track, ...items, bar], { clearProps: "transform,opacity,willChange" });
      common();
    };
  }

  // Phones and tablets: a native swipe carousel. The counter follows the snap; each tile plays its gesture once.
  root.classList.add("cm-swipe");
  const played = new Set<number>();
  const tweens: gsap.core.Tween[] = [];
  gestures.forEach((g) => g?.draw(1));
  const play = (i: number) => {
    const g = gestures[i];
    if (!g || played.has(i)) return;
    played.add(i);
    const o = { d: 1 };
    tweens.push(gsap.to(o, { d: 0, duration: 1.4, ease: "power2.inOut", onUpdate: () => g.draw(o.d) }));
  };
  const nearest = () => {
    const c = viewport.scrollLeft + viewport.clientWidth / 2;
    let best = 0;
    items.forEach((li, i) => {
      if (Math.abs(li.offsetLeft + li.offsetWidth / 2 - c) < Math.abs(items[best].offsetLeft + items[best].offsetWidth / 2 - c)) best = i;
    });
    return best;
  };
  let seen = false;
  const settle = () => {
    const i = nearest();
    setCount(i);
    bar.style.transform = `scaleX(${(i / (N - 1)).toFixed(4)})`;
    if (seen) play(i);
  };
  // `scrollend` where the browser has it; otherwise the scroll's last event, 140ms on.
  let timer = 0;
  const onScroll = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(settle, 140);
  };
  const scrollEnd = "onscrollend" in window;
  viewport.addEventListener(scrollEnd ? "scrollend" : "scroll", scrollEnd ? settle : onScroll, { passive: true });
  // The first tile plays once the carousel is well on screen.
  const io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      seen = true;
      play(nearest());
      io.disconnect();
    },
    { threshold: 0.6 },
  );
  io.observe(viewport);
  const to = (i: number, keyboard: boolean) => {
    const li = items[Math.max(0, Math.min(N - 1, i))];
    viewport.scrollTo({ left: li.offsetLeft + li.offsetWidth / 2 - viewport.clientWidth / 2, behavior: keyboard ? "instant" : "smooth" });
  };
  const onPrev = (e: MouseEvent) => to(nearest() - 1, e.detail === 0);
  const onNext = (e: MouseEvent) => to(nearest() + 1, e.detail === 0);
  prev.addEventListener("click", onPrev);
  next.addEventListener("click", onNext);
  settle();
  return () => {
    window.clearTimeout(timer);
    io.disconnect();
    tweens.forEach((t) => t.kill());
    viewport.removeEventListener(scrollEnd ? "scrollend" : "scroll", scrollEnd ? settle : onScroll);
    prev.removeEventListener("click", onPrev);
    next.removeEventListener("click", onNext);
    root.classList.remove("cm-swipe");
    gsap.set(bar, { clearProps: "transform" });
    common();
  };
}
