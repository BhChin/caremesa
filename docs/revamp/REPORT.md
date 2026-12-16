# Revamp pass: labels, smoothness, scroll movement (2026-12-14)

Design, fonts, colors, sections and figure illustrations are unchanged. Everything that moves follows the scroll, runs backward as it runs forward, and is off without JavaScript, with reduced motion and with "Pause animations".

## 1. Eyebrow labels

**None were left in the code at the start of this pass.** They came out in the cleanup pass earlier today (`docs/cleanup/REPORT.md`). Before changing anything I searched the source for an eyebrow component, its class names and uppercase plus letter-spacing styles, and found nothing. I then rendered every route and checked every element for `text-transform: uppercase` with positive letter-spacing: none.

The labels still appeared in old compiled output in `.next/dev` from a dev server that had not been restarted since the cleanup. A fresh `next dev` or preview build shows none. If you saw them on a deployed site, that deploy predates the cleanup.

Removed in the cleanup pass, by page (folded into headlines or plain headings as described there):

| Page | Labels |
|---|---|
| Home | In-home care, San Diego County; How CareMesa works; Everything we do; Three steps; Cost, in brief; Questions; Step 1 of 3 (closing block); From families (reviews, hidden in production); "STEP 1, 2, 3" over the How it works titles |
| Closing block on /cost, /about, /faq, /caregivers, /areas, 18 town pages, 6 service pages | Step 1 of 3 |
| 6 service pages | the service name |
| /caregivers | Our caregivers (twice) |
| /caregivers/join | Work with CareMesa; Application sent |
| /cost | Cost and ways to pay; "STEP 1, 2, 3" |
| /about | About CareMesa |
| /faq | Questions |
| /areas | Areas we serve |
| 18 town pages | San Diego County |
| /contact | Contact; Phone, Email, Office, Office hours (now plain headings) |
| /request | Request care |
| /request/thanks | Request received |
| /accessibility, /privacy, 404 | one each |
| Footer, every page | Services, Where we care, CareMesa (now plain headings, no dot) |
| Mobile menu | Services |

Kept on purpose: "Step N of 3" on /request. It is the request form's live progress status (`aria-live`, plain sentence case), not a label.

Guard: `tests/a11y.spec.ts` ("no eyebrows, chips or decorative dots") fails on any uppercase text or orange dot in main or the footer on every route.

## 2. Smoothness

The baseline trace already showed no dropped frames (below), so the steppy feel did not come from frame drops. It came from uneven timing: the scroll clock smoothed with a 110ms exponential, ScrollTrigger was not used for page motion, and Lenis ran on touch screens and while paused. Changes:

- **Lenis** (`components/motion/SmoothScroll.tsx`): `lenis.on("scroll", ScrollTrigger.update)`, the GSAP ticker calls `lenis.raf`, `lagSmoothing(0)`. Off with reduced motion, with Pause (it follows the toggle live) and on touch screens (`(hover: none) and (pointer: coarse)`). Anchor and skip links go through `lenis.scrollTo`: a mouse click glides, a keyboard press jumps (`immediate`). Lenis honors `scroll-padding-top`, so they land exactly under the header.
- **One timing system** (`lib/motion.ts`): `SCRUB = 0.8` for every scroll-linked motion, `power2.out` for entrances, `power2.inOut` for moves, `STAGGER = 0.08`, `TRAVEL = 48`, `ROTATE = 2`. The CSS curves are now the same two (`--ease-out` is power2.out). The hero entrance, the logo's CSS and the figure layer's clock use the same values. The clock (`lib/scroll-clock.ts`) now smooths exactly the way `scrub: 0.8` does: a power3.out catch-up of 0.8s, restarted from the drawn value whenever the scroll changes. So the caregiver and the page move as one.
- **Transform and opacity only.** clip-path is used only on the script word, the brush stroke and the embrace arcs (and the route wipe, see notes). A test sweeps four pages both ways and fails on any other inline property.
- **No per-frame layout reads.** The clock reads element positions from the layout (offsets, so transforms never skew them) only on a ScrollTrigger refresh, a resize or a change in page height (ResizeObserver). The figure layer caches its geometry (line, card, block, button place, corner radius) against that measure. It no longer calls `getBoundingClientRect` or `getComputedStyle` per frame. ScrollTrigger measures starts and ends on refresh only. The mobile request bar now caches its marker's position instead of reading it on every scroll.
- **Path strings** in the figure layer are rebuilt only when the pose really changes (compared value by value). Tile gestures rebuild only when the gesture value changes (rounded to 1/400).
- **will-change** is set only while a motion is moving and removed 0.2s after its scrub comes to rest. The step line's small pieces get none.

### Performance trace (home, 1440 x 900, steady 1200px/s wheel scroll top to bottom)

`node scripts/perf-trace.mjs <label>` against `next start` (production build). Real input via Chrome's synthetic scroll gesture, so Lenis and every scroll listener run. Traces are in `docs/revamp/perf/*.trace.json.gz` (load them in DevTools > Performance).

| | Before, 1x | After, 1x | Before, 4x CPU | After, 4x CPU |
|---|---|---|---|---|
| Frames during scroll | 337 | 337 | 338 | 338 |
| Dropped frames (rAF) | 0 | 0 | 0 | 0 |
| Compositor: presented / dropped | 302 / 0 | 320 / 0 | 302 / 0 | 321 / 0 |
| Longest frame | 16.8ms | 16.8ms | 16.8ms | 16.8ms |
| Frames over 20ms | 0 | 0 | 0 | 0 |
| Longest main-thread task | 18.0ms | 10.9ms | 9.0ms | 10.5ms |

Target met: no frame over 20ms, desktop unthrottled, and none at 4x either. The page now animates more per frame (more frames have updates: 320 vs 302 presented). Main-thread work rose from about 1.0 to 1.4ms per frame unthrottled, and from about 1.8 to 2.7ms at 4x (`breakdown.json`). Most of the rise is the six tile gestures redrawing SVG paths.

Layout reads by script during the same scroll (`node scripts/layout-reads.mjs`): 164 in 338 frames (0.49 a frame). 120 are Lenis checking each wheel target for nested scrolling (cached per element for 2s), 38 are GSAP parsing an element's transform once when a tween starts, and 3 are the site's own code. Before this pass the clock read every tracked element's box, the viewport size and the page height on every moving frame, and the figure layer read 3 to 4 boxes and a computed style per frame. I did not instrument that count before changing it; the description is from the old code.

## 3. Movement

All of it is in `components/motion/ScrollMotion.tsx` on top of `lib/scrub.ts`. The caregiver's walk and hand-off are in the figure layer.

| Where | What | Phones |
|---|---|---|
| Header | Thin marigold line along the pill's top edge fills with page scroll | yes |
| Every h1/h2 | Split into lines on load and on width change; each line rises out of a mask (at most 48px plus fade), staggered 0.08; the script word draws on left to right after its line lands. Full text stays the heading's `aria-label`; the line pieces are `aria-hidden`; a trailing space per line keeps find-in-page and copy reading words. Line breaks and heading sizes are identical to the unsplit heading (checked on four pages). | yes |
| Footer | Sticky behind the page; the last section slides up off it. Only on wide screens where the footer is under 85% of the screen height (checked again on resize); a normal footer otherwise. Keyboard focus in the footer jumps to the end, where it is fully uncovered. | no |
| Route change | 300ms cream wipe: the old page wipes off onto cream (150ms), then the cream wipes off the new page (150ms), via React's `<ViewTransition>`. Nothing where the API is missing. | yes |
| Hero | Video scales 1 to 1.08 and drifts down in its frame by 48px; copy moves up 48px and fades; the cream curve deepens (scaleY 1 to 1.5) | yes |
| Trust row | Statements rise in turn, dividers draw down. It is on the first screen on desktop, so it plays after the hero's entrance when the preloader covered the page, and is simply in place otherwise. | yes (scroll) |
| Built on partnership | Sand block settles from 0.95; the two arcs draw along their strokes from the foot up; the four points rise in pairs | rises only (arcs are hidden on phones) |
| Six ways to help | Cards rise row by row (stagger 0.08); middle column runs 16px behind (+16 to -16 across the pass); each tile's drawing shifts ±6px against its background; each tile's figures make one gesture as the tile crosses the middle (friend nods, a full stride with the groceries, kneeling caregiver raises a hand, the person being helped rises a little further, live-in nod, transportation wave), back at rest at both ends. Hover and focus: drawing scales to 1.03, arrow nudges 4px. | rises and gestures |
| How it works | Line draws left to right exactly to the caregiver's front edge (computed from the pose), fading in with them; each number scales in as the line reaches it; each step's text rises as its number lands. Walk range ends with the line in the upper half, so the third step's text is done before it is a third of the way up. | yes |
| Cost in brief | Block slides up 40px as it enters (above the previous section); the brush underline draws as it centers | underline only |
| Questions | Rows rise in turn; answers open to their height and the mark turns (existing CSS) | yes |
| Let us help | The green moves to its own layer and widens from an inset card (scaleX 0.92, scaleY 0.97), then the content rises. The caregiver's hand-off now starts later (card top at 72% of the screen), after the widening and the rise are done, in the same scrub clock. | content rise only |
| Other pages | Headline reveal, rises for cards, FAQ rows and service grids, footer reveal, route wipe. Service pages: the header illustration's figure makes its gesture once as the page loads into view. | as above |

## 4. Guardrails, verified

All against the Cloudflare preview build (`npm test`): **411 passed, 0 failed, 19 skipped** (tests that run at one size only). Copy lint, `tsc` and eslint are clean. Contrast audit: 61,117 samples, 24 pairs, 0 failing.

- **No JavaScript, reduced motion, paused** (`tests/scroll-motion.spec.ts`, `hero-motion.spec.ts`, `figure.spec.ts`): no inline transform, opacity, clip-path or will-change anywhere; no split headings or progress marks; progress line hidden; normal footer; no Lenis. Scrolled to three depths.
- **Keyboard**: the Tab walk on every route at both sizes checks each focus stop is in view, at full opacity, outlined and uncovered (`a11y.spec.ts`). Focus inside a section mid-entrance puts that whole section in place at once (`keyboard focus snaps its section...`). The skip link lands on `<main>` with Lenis on.
- **Limits**: a sweep of home, a service page, /cost and /faq both ways, at both sizes, finds only transform and opacity animating, no travel over 48px and no turn over 2 degrees. clip-path appears only on the script word, brush stroke and arcs. will-change is gone at rest.
- **Nothing pinned, no height changes**: no ScrollTrigger pins. Page height is identical with motion on and off (footer test). Section spacing is unchanged.
- **Axe**: every route, desktop and mobile, at the top and after scrolling to the bottom: 74 tests, no violations. Plus reduced motion on home and a service page.

### Lighthouse (preview build, `docs/revamp/lighthouse/`)

| Page | Preset | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| / | mobile | 90 | 100 | 100 | 100 | 3.43s | 0.000 | 22ms |
| / | desktop | 99 | 100 | 100 | 100 | 0.93s | 0.014 | 0ms |
| /services/dementia-care | mobile | 99 | 100 | 100 | 100 | 1.66s | 0.000 | 11ms |
| /services/dementia-care | desktop | 100 | 100 | 100 | 100 | 0.42s | 0.016 | 0ms |
| /request | mobile | 100 | 100 | 100 | 100 | 1.06s | 0.000 | 0ms |
| /request | desktop | 100 | 100 | 100 | 100 | 0.30s | 0.016 | 0ms |

The desktop layout shifts come from the cookie banner (home), the service header card and the /request form. Heading splitting does not cause them: heading sizes are identical with motion on and off. No Lighthouse baseline was saved before this pass, so I can't say whether they are new.

## 5. Recordings

`docs/revamp/capture/` (from `node scripts/motion-capture.mjs`, production build, slow 500px/s scroll down then back up):

- `home-1440.webm`, `home-390.webm`: screen recordings.
- `contact-1440-01..04.png`, `contact-390-01..06.png`: frames every 250ms, 6 across, read left to right, top to bottom.

## Where the brief could not be followed to the letter

1. **Hero video "drifts up at half scroll speed"** conflicts with "no element travels more than 48px": half speed over the hero is about 400px of travel. I kept the 48px limit: the video drifts 48px in its frame while scaling to 1.08, and the copy moves up 48px and fades, so the layers still separate. Decision (2026-12-14): keep the 48px limit; no half-speed exception.
2. **"Extra corner radius"** on the partnership block is not animated, because border-radius is not transform or opacity. The 0.95 scale-in alone is there.
3. **"The arrow nudges"** on service cards: the cards had no arrow, so a plain text arrow (aria-hidden) now follows "About ..." and nudges 4px on hover and focus.
4. **Answers opening smoothly** uses the existing CSS (`::details-content`, Chromium only). In Safari and Firefox answers open at once; animating height in script would break the no-height rule.
5. **Route wipe** animates clip-path on the full-screen transition layer. It runs for 300ms while the page swaps, so nothing else competes with it. Back and forward navigation do not wipe (React only wraps link and router navigations).
6. **Footer reveal edge**: cream sliding over cream is invisible, so in reveal mode only the page gets rounded bottom corners and a soft static shadow. Without the reveal the footer looks exactly as before.
7. The "fling" figure test passed every full run but failed once in a targeted run under parallel load (3 of 3 passes alone). It is timing-sensitive, not a regression I could reproduce.
