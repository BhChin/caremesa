/*
 * Hop-in animation, ported from caremesa-figure-animation.html.
 * Constants, easings, durations and keyframes are the approved motion. Do not change them
 * without sign-off.
 *
 * The prototype's hop() is one promise chain: bounce, then (in .then) the ending. It is split
 * here into bounce() and ending() so the Preloader can wait for window load between them and
 * fire onReveal exactly as the arms open. The code inside each half is unchanged.
 */

const SOFT = "cubic-bezier(.22,1,.36,1)";

/** Units per ms across the word; hop height follows hop time. */
export const SPEED = 0.85;
export const GRAV = 0.0011;
/** Letters the head touches: c, r, m, s. The rest light up as it flies over. */
export const LAND = [0, 2, 4, 6];

/** Duration of the ending (arms open, two waves). */
export const ENDING_MS = 1500;

type Pt = [number, number];
type Hop = { a: Pt; b: Pt; d: number; h: number };

function A(el: Element, kf: Keyframe[], o: KeyframeAnimationOptions) {
  return el.animate(kf, Object.assign({ easing: SOFT }, o)).finished;
}
const ty = (y: number): Keyframe => ({ transform: "translateY(" + y + "px)" });

export function createHop(svg: SVGSVGElement) {
  const q = <T extends Element>(s: string) => svg.querySelector(s) as T;
  const head = q<SVGCircleElement>(".head");
  const armL = q<SVGPathElement>(".arm-l");
  const armR = q<SVGPathElement>(".arm-r");
  const letters = Array.from(svg.querySelectorAll<SVGPathElement>(".care .l,.mesa .l"));

  let raf = 0;
  let cancelled = false;

  /* Hop in: the head bounces across the letters at one steady speed, waking each one up,
     then lands in place. */
  function bounce(): Promise<void> {
    const R = 25;
    const pts: Pt[] = [[-70, 150]];
    const cx: number[] = [];
    letters.forEach(function (l, n) {
      const b = l.getBBox();
      cx.push(b.x + b.width / 2);
      if (LAND.indexOf(n) > -1) pts.push([cx[n], b.y]);
      l.style.opacity = ".16";
    });
    pts.push([800, 46 + R]);
    const hops: Hop[] = [];
    for (let n = 0; n < pts.length - 1; n++) {
      const last = n === pts.length - 2,
        d = last ? 320 : Math.max(150, Math.abs(pts[n + 1][0] - pts[n][0]) / SPEED);
      hops.push({ a: pts[n], b: pts[n + 1], d: d, h: last ? 70 : GRAV * d * d });
    }
    armL.style.opacity = armR.style.opacity = "0";
    return new Promise<void>(function (done) {
      let i = 0,
        lit = 0,
        t0 = performance.now();
      (function tick(now: number) {
        if (cancelled) return;
        while (i < hops.length && now - t0 >= hops[i].d) {
          // carry leftover time into the next hop so speed never stutters
          t0 += hops[i].d;
          if (i < LAND.length) A(letters[LAND[i]], [ty(0), ty(8), ty(0)], { duration: 280 }).catch(() => {});
          i++;
        }
        const end = i === hops.length,
          hp = hops[Math.min(i, hops.length - 1)],
          u = end ? 1 : (now - t0) / hp.d,
          x = hp.a[0] + (hp.b[0] - hp.a[0]) * u,
          y = hp.a[1] + (hp.b[1] - hp.a[1]) * u - hp.h * 4 * u * (1 - u);
        while (lit < letters.length && (end || x >= cx[lit] - 20)) letters[lit++].style.opacity = "1";
        if (end) {
          head.style.transform = "";
          return done();
        }
        // squash on contact, slight stretch in the air
        const c = Math.max(0, 1 - Math.min(u, 1 - u) / 0.14),
          k = c * c * 0.16 - (1 - c) * 0.05;
        head.style.transform =
          "translate(" + (x - 800) + "px," + (y - R - 46 + Math.max(k, 0) * R) + "px) scale(" + (1 + k) + "," + (1 - k) + ")";
        raf = requestAnimationFrame(tick);
      })(t0);
    });
  }

  /* The head lands and the arms open straight into a wave. Resolves when the wave finishes.
     `ms` time-scales the whole ending (the keyframes are unchanged): the preloader exit plays it
     inside the 650ms move to the header, so the wave is over before the logo lands. */
  function ending(ms: number = ENDING_MS): Promise<unknown> {
    const k = ms / ENDING_MS;
    armL.style.opacity = armR.style.opacity = "1";
    A(head, [{ transform: "scale(1.16,.84) translateY(5px)" }, { transform: "none", offset: 0.2 }, { transform: "translate(-5px,2px)", offset: 0.4 },
             { transform: "translate(-5px,2px)", offset: 0.8 }, { transform: "none" }], { duration: 1500 * k, easing: "ease-in-out" }).catch(() => {});
    A(armR, [{ transform: "scale(0) rotate(-40deg)" }, { transform: "none" }], { duration: 450 * k, easing: "cubic-bezier(.3,1.3,.5,1)" }).catch(() => {});
    /* open fast, then two slow, relaxed waves */
    return A(armL, [{ transform: "scale(0) rotate(40deg)", easing: "cubic-bezier(.3,1.2,.5,1)" }, { transform: "scale(1) rotate(-22deg)", offset: 0.18, easing: "ease-in-out" },
                    { transform: "rotate(7deg)", offset: 0.45, easing: "ease-in-out" }, { transform: "rotate(-20deg)", offset: 0.72, easing: "ease-in-out" },
                    { transform: "rotate(0deg)" }], { duration: ms });
  }

  /** Stop everything and clear inline styles (used on unmount and in React Strict Mode). */
  function cancel() {
    cancelled = true;
    cancelAnimationFrame(raf);
    svg.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    head.style.transform = "";
    armL.style.opacity = armR.style.opacity = "";
    letters.forEach((l) => (l.style.opacity = ""));
  }

  return { bounce, ending, cancel };
}
