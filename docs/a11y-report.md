# Accessibility report

Target: WCAG 2.1 AA. Checked 2026-12-10 on the preview build (`npm run preview`, Cloudflare Workers runtime), in Chrome, at 1280x800 and Pixel 7 (412x915), plus 1440, 1024, 768, 390, 320x568 and 640x400 (a 1280x800 window at 200% zoom) where noted.

## Automated and scripted checks

| Check | How | Result |
|---|---|---|
| axe (all rules, best practice included) | `tests/a11y.spec.ts`: every route, desktop and mobile, on load and after scrolling to the bottom | 0 violations on 36 routes at both widths |
| Keyboard walk | Same file: Tab through every page. Each stop must have a 3px outline, be on screen, be at 90% opacity or more, not be covered, and not be moving (no figure-layer transform on it or its parents) | Pass on every route, both widths |
| JavaScript off | `tests/figure.spec.ts`: every route with JavaScript disabled. Nothing displaced, every slot's content where it belongs, one `h1`, preloader hidden | Pass, every route, both widths |
| Figure rules | `tests/figure.spec.ts`: at eleven points along each moment, the whole figure shows, is at most 170px tall (120 on phones), stands on its line or edge, is over no heading, card or text, and holds what it carries. Follows the scroll both ways and holds still; anchors, jumps, focus, flings, resizing; reduced motion and Pause; which moments each page has | Pass |
| Hero and brand motions | `tests/hero-motion.spec.ts`: hero size, one button and the phone link, lede length, the entrance, no autoplay under reduced motion; brand motions follow the scroll both ways, leave nothing behind, and do nothing with reduced motion or without JavaScript | Pass |
| Hero copy over the video | `scripts/hero-contrast.mjs`: every line against the brightest pixel behind it, on a real frame from each of the five shots, at 1440 and 390 | Pass |
| Empty space | `scripts/page-audit.mjs`: every kind of page in steps of one screen at 1440 and 390 | See `docs/cleanup/REPORT.md` |
| Reflow | Every route at 320x568 and 640x400: no horizontal scroll | Pass |
| Contrast | `npm run audit:contrast` (see `docs/contrast.md`) | 0 failing pairs |
| Lighthouse accessibility | `/`, `/services/dementia-care`, `/request`, mobile and desktop (2026-12-14) | 100 on all |
| Forms | Empty submit focuses the first invalid field, sets `aria-invalid`, announces the count; request flow and application flows end to end | Pass |

Run it all with `npm test` (398 tests on 2026-12-14: 383 passed, 15 skipped because they apply to one width only; about eight minutes).

## The figure layer and brand motions

- One SVG in page coordinates, `aria-hidden`, `pointer-events: none`, below the header. It is not in the accessibility tree.
- Content is in place by default: the server markup has no transforms, and what is on screen when a page loads is never moved.
- Scroll is the clock (`lib/scroll-clock.ts`): progress runs forward and backward with the scroll. Only the hero, the preloader and the request form's walker follow time.
- Put at its end at once, and kept there until it has left the screen: keyboard focus inside it, any Tab press, anchors, find in page, the back button, a reload part way down.
- Off entirely with reduced motion or Pause animations, which also puts anything in motion back in place.
- While the closing block's button is on its way its place is outlined (screen readers still read it there), and lines that rise with the scroll are partly transparent early in their range.

## Manual screen reader pass

**Not done with a real screen reader.** No VoiceOver or NVDA session was run; that needs a person. As a stand-in, the accessibility tree of home, `/services/dementia-care` and `/request` (step 2) was read with Playwright's aria snapshot:

- Home: banner, main, one `h1` ("Care, designed together."), regions named by their headings, `h2` then `h3` in order, a "Quick request" complementary landmark, footer navigations named Services, Where we care and CareMesa. The figure layer is absent.
- Service page: same structure; the cards read as links containing their name and description.
- Request flow: `h1`, a polite status ("Step 2 of 3"), the step `h2` that receives focus on each step change.
- One problem found and fixed: on service pages, "How a visit goes" would have been an empty heading in production (its content is a TODO). It is now left out in production.

Still to do by hand: VoiceOver on iOS Safari and macOS, and NVDA on Firefox, over home, one service page and a full request, with attention to the live-region wording and how the card links are announced.

## Other items

- Skip to content is the first Tab stop on every page and lands on `main`. Pause animations is the second: hidden until it has keyboard focus, and shown at the start of the footer and on `/accessibility`.
- Focus rings are 3px and colored per surface (see `docs/contrast.md`).
- Body text is 18px with 1.6 line height; running text is capped at 65ch; tap targets are 44px or more (buttons 48px).
- One `h1` per page (checked on every route with JavaScript off).

## Left open

1. Real screen reader and real device passes (above).
2. 400% zoom was not checked; 200% was checked as a 640x400 viewport.
3. The hero contrast is measured on the real footage (2026-12-14); re-run it when the footage or the scrim changes.
4. In the browser pane used during development, `requestAnimationFrame` pauses while the pane is hidden, so the layer's scroll jobs only arm once the page is visible. Real browsers behave the same for background tabs; content is in place either way.
