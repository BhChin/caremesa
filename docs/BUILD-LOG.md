# Build log

## Figure pass

Run unattended from the owner's brief. Each choice I made alone is marked **Decision**. Dev server: http://localhost:3001/ (left running). To go back: `git checkout before-figure`.

### 0. Starting point

- Uncommitted owner work was committed as `085ee7f` "Owner's changes before figure pass" and tagged `before-figure`. Files: `app/globals.css`, `app/opengraph-image.tsx`, `components/brand/Logo.tsx`, `components/home/Hero.tsx`, `components/home/HeroDay.tsx`, `components/home/hero-figure.ts`, `components/motion/pins.ts`, `tests/hero-motion.spec.ts`, `tests/pins.spec.ts`.
- Full-page screenshots at 1440x900 and 390x844 (motion on and reduced motion), plus section heights: `docs/screenshots/figure/start/` (`heights.json`).
- The `handmade-pass` branch and `before-handmade` tag were left alone.
- **Decision:** to measure "before" numbers next to the new code, a throwaway worktree of `before-figure` ran on port 3101 (outside the repo; removed at the end).

### 1. Why the hero figure was jerky

1. **She was drawn straight from scroll progress, and the walks were far too steep.** The walk to the pot and the walk back each covered about 500px in only 55 to 75px of scroll (a cubic in-out ease, peaking near 2.9x). One wheel tick moved her up to 101px in one frame: 4.2% of her whole travel (recording: `docs/screenshots/figure/before-hero/`).
2. **The far foot flipped in one frame** as she turned to face front (`dl = hw ? -1 : 1` in `shape.ts`): a 60 to 87 unit pose pop.
3. **The figure layer's scrub restarted** a power3.out ease at full speed on every scroll change, so the How it works and contact figures lurched at each wheel tick.
4. Her feet sat about 32px below the sill while she walked (the ground line ignored the sole).
- `transition: all`: the only match was the computed default (`all 0s`). No real CSS transition acted on any figure, so there was nothing to remove. No transition acts on a property the script sets.

### 2. What changed, figure by figure

All figures are one SVG with named parts (arms, legs, feet, torso, head); poses are joint arrays blended joint by joint, so a pose never swaps drawings.

- **Shared:** `lib/follow.ts` (new): one frame-rate-independent follow, `1 - (1 - 0.12)^(dt / 16.67)`. The far foot now turns continuously (`shape.ts`). `SOLE` is the true underside of the feet, used for every ground line. The walk bob is 4.6 units (about 1.8px at hero size, within the 1 to 2px brief). The walk cycle is tied to distance walked.
- **Hero hand-off caregiver** (`hero-figure.ts`, `pins.ts`): one `gsap.ticker` loop eases her progress toward the scroll's (0.12 per 60fps frame) and draws only on change; no React state per frame, only the group's `transform`/attributes and `opacity`. On top of the ease she never moves faster than 6000 figure units a second (about 2300px/s) and her joints never turn faster than 12000 units a second, so a fling or a catch-up glides instead of jumping. The walks to the pot and back use a gentle sine ease (peak 1.57x, not 2.9x). Sitting is a 0.5s eased in-out blend that starts once she reaches the sill and plays backwards when you scroll up. Feet are on the sill at every frame. She turns through a plateau so the mirror flip is never seen. A real jump (anchor link, back button, keyboard focus) lands at once.
- **Services track tile figures** (`pins.ts`): the same eased loop instead of raw scrub.
- **How it works path caregiver** (`layer.ts`, `scroll-clock.ts`): the scroll clock now uses the same follow (no restarting power3 scrub). Feet on the path through `SOLE`.
- **Contact card caregiver** (`moments.ts`, `layer.ts`): from 1024px she walks to the card and sets the button down as before; under 1024px she now arrives on the card (a short stroll to the corner, then a turn to stand). Her feet are on the card's top edge at every width; she is re-measured on resize, so she stays attached.
- **New: cost band caregiver** (`StandOn` slot, `standOn` job): a green figure standing on the band's top edge near its right end, sized from the room above so she never touches text.
- **/request walkSteps:** timed, not scroll-driven; untouched apart from the shared foot fix.
- **Reduced motion / Pause:** the setButton and standOn figures now show their final pose, still (no walk); the rest of the layer stays hidden. **Decision:** removed `html.cm-still .figure-layer {display:none}` so those two still figures can show.

### 3. How it works

- Steps' min-height 60vh to 46vh (wide), 46vh to 35vh (narrow). The line, three steps, figure and link are kept; the path is redrawn from the new step positions and passes every number and text (closest 158px at 1440, 34px at 390).

| Size | Before | After | Change |
|---|---|---|---|
| 1440x900 (motion) | 1854px | 1476px | -20.4% |
| 390x844 (motion) | 1434px | 1155px | -19.5% |
| Reduced motion | 454 / 566px | unchanged | |

Screenshots: `docs/screenshots/figure/how-after/`.

### 4. Arch ("Built on partnership.")

- The arch, ledge, figure and plant are one group, sized from the screen height and centered between the header and the bottom, with equal gaps of at least 64px. The heading is centered against the arch window.

| Size | Before gaps (above / below) | After gaps |
|---|---|---|
| 1440x900 | 102 / 15 | 64 / 64 |
| 1280x720 | 16 / 15 | 64 / 63.8 |
| 1920x1080 | 282 / 15 | 148.8 / 148.7 |
| 1440x700 | 16 / 15 | 64 / 63.9 |
| 390x844 | phone layout unchanged | unchanged |

Screenshots: `docs/screenshots/figure/arch-before/`, `docs/screenshots/figure/arch-after/`.

### 5. Cost and questions (mockup B, "Cost band on top")

- One beige band (32px radius, 48px padding), heading 56px with "See costs" at the right, three columns 40px apart with a 2px green rule and 20px text, the underline kept, `TODO(client) Q7` under the columns. On phones the columns stack and the button goes under them.
- Standing figure on the band's top edge near its right end; section padding 190px above (150px under 900px wide). Feet within 0.1 to 0.8px of the edge at 1440, 1024, 768 and 390.
- Questions 96px below (64px under 1024): a 400px left column (44px heading and link), the accordion on the right (24px questions, 19px answers, 44px round toggles, no box). The heading sits above on phones.
- Checks: no text under 15px, no overlaps at 390, 768, 1024 and 1440; the accordion opens and closes by click, Enter and Space.
- **Decision:** removed the band's slide-up entrance (`ScrollMotion.tsx`): the band must hold still under the figure's feet.
- **Decision:** the sticky cost summary row (`home-scroll.css`) was removed; mockup B has none.

Screenshots: `docs/screenshots/figure/cost-before/`, `docs/screenshots/figure/cost-after/`.

### 6. Checks

Frame recordings (`docs/screenshots/figure/after/`, `summary.json`): slow wheel scrolls, at least 34 pictures per scene and size, every animation frame logged (headless Chrome runs rAF near 180Hz, so per-frame steps are about a third of a 60Hz frame's).

| Scene | Size | Biggest frame step down / up (share of travel) | Before |
|---|---|---|---|
| Hero hand-off | 1440 | 1.6% / 2.0% (0.6% / 0.5% on a quiet machine) | 4.2% (101px) |
| How it works path | 1440 | 0.7% / 0.7% | 0.33% (raw scrub, lurching per tick) |
| How it works path | 390 | 1.7% / 0.3% | |
| Contact card | 1440 | 1.2% / 0.8% | |
| Cost band | 1440 / 390 | 1.1% / 1.3%, 0.6% / 1.7% (1px steps) | new |
| Contact card | 390 | fades in and turns in place (0.2px steps) | no figure |

- No pose switch without in-between frames: joints are compared directly (`window.__figProbe`); the largest per-frame joint change is 45 units in the hero and 58 at the card.
- Wheel test, 100px ticks (`checks/checks.json`): she glides for 0.7 to 1.2s per tick and overshoots on none of 6 ticks.
- Scrolling back up: every figure plays in reverse (the "up" columns above). The jump after the hero's sit hold is gone: she cannot move faster than about 2300px/s or turn her joints faster than 12000 units/s.
- Reload at 3 points in the hero: same place and pose as scrolling there (head difference 0px).
- **fps at 4x CPU throttle: not confirmed.** The measurements ran while a test suite loaded the same machine, and they swung widely (dev server: before 60fps with 5 to 15% of frames over 34ms; after 27 to 45fps with 30 to 57% over 34ms; production build 23fps, How it works 89fps). A trace of the same scroll showed the new code doing less main-thread work than the old (8.2s vs 12.6s of tasks, 37 vs 59 long tasks), so the gap looks like load noise. It needs a rerun on a quiet machine.
- Pixel comparison against `before-figure` (`checks/`): "Call us" 0% at both sizes. Services 0.65% (1440) and 6.0% (390): the section is the same, and the difference is the floating header and call bar sitting at a different place in the screenshot. Contact 1.7% / 9.7%: the card's caregiver now shows, by design (change 3).
- Lint, type check and `npm run build`: clean. No console errors in any recording.
- **Owner's follow-ups after the first run:** the hand-off caregiver now walks **in front of** the photo the whole way (she no longer goes behind it near the film), and her speed cap was raised 2.5x because she lagged the scroll.
- **Phones:** the contact card had too little room above it for a walk-in (address text close above), so she now starts as far in as the clear room allows, down to fading in at the corner.

### 7. Files changed

Code: `app/globals.css`, `app/home-scroll.css`, `app/page.tsx`, `components/figure/poses.ts`, `components/figure/shape.ts`, `components/figure-layer/jobs.ts`, `components/figure-layer/layer.ts`, `components/figure-layer/moments.ts`, `components/figure-layer/slots.tsx`, `components/home/CostBrief.tsx`, `components/home/HeroDecor.tsx`, `components/home/HomeFaq.tsx`, `components/home/hero-figure.ts`, `components/motion/ScrollMotion.tsx`, `components/motion/pins.ts`, `lib/scroll-clock.ts`, `lib/follow.ts` (new).

Tests: `tests/a11y.spec.ts`, `tests/figure.spec.ts`, `tests/pins.spec.ts`, `tests/scroll-motion.spec.ts`.

Tools and records: `scripts/figure-pass/` (shots, frames, arch, cost, how, checks), `docs/screenshots/figure/`, this log.

Tagged `figure-1`. To go back: `git checkout before-figure`.
