# Premium pass, after the course correction: final report (Steps 5 and 6, rerun)

Production build (`opennextjs-cloudflare preview`), 2026-12-11. Replaces `../final/REPORT.md`, which described the arch hero and the many-figure home page.

## Checks

| Check | Result |
|---|---|
| Build, type check, lint, copy lint | Pass |
| Playwright, full suite (desktop 1280x800 and mobile Pixel 7) | 368 passed, 14 skipped (desktop-only or phone-only cases), 0 failed. Covers no-JavaScript content, keyboard run, reduced motion, Pause animations, axe on every route, the hero, the brand motions and the live figure budget |
| Live figures per page, every route at both widths (`budget-desktop.json`, `budget-mobile.json`) | Home: the How it works walk (desktop) and the closing hand-over. `/request`: the progress walker. Thank-you page: the wave. All 34 other routes: none |
| Preloader exit, frames every 100ms for 5s | 0 frames with two logos, 0 with the overlay logo over the headline, at 1440, 390 and with reduced motion |
| Contrast (`npm run audit:contrast`) | 69,069 samples, 22 unique pairs, 0 failing. The hero copy over the video is checked separately against the brightest pixel behind each line, over a pure white frame and the placeholder, at 1440 and 390: all pass (`hero-contrast.txt`; tightest: eyebrow at 1440 on white, 4.73:1) |
| Lighthouse 13.8 mobile, two runs each | `/`: performance 99 and 99. `/services/recovery-care`: 99 and 99. `/request`: 100 and 100. Accessibility, best practices and SEO 100 on all three. Layout shift 0 |

## Time on screen per live figure: home at a steady 600px/s

| Figure | 1440x900 | 390x844 |
|---|---|---|
| How it works: walks the line (desktop only) | 2.03s | none (the path's dot instead) |
| Closing: hands over Continue, waves twice | 1.85s | 1.58s |

The "fast steady scroll" test in `tests/figure.spec.ts` fails if either desktop figure is under 1.4s.

## Polish in this pass

- Header on phones: the Menu button overflowed the pill and the screen below about 400 wide. The Request care button is a little tighter below 430, and below 380 the header's Pause button is left out (the same control is in the menu, the footer and on the hero). Fits at 360 and up.
- The contrast audit treats the hero copy as text over a picture (it is checked by `scripts/hero-contrast.mjs`); both scripts take `BASE` for the port.
- Removed what the cut figures left behind: the hero pills' styles, the step-one hook's "hero" source, unused placeholder and slot styles.
- Docs: README, `docs/final-report.md` (pages and figure jobs), `docs/a11y-report.md`, `docs/contrast.md`.

## Captures

- `home-1440.png`, `home-390.png`: the home page with motion off.
- `service-page-1440.png`: a service page (static header illustration, no live figure).
- `preloader-exit-1440.png`, `preloader-exit-390.png`, `preloader-exit-reduced-motion.png`: preloader exit into the new hero.
- `../course-correction/`: the hero at 1440 and 390 with the white-frame checks, home top to bottom, and the embrace and walk frame sequences.

## Open TODO(client) (hidden in production)

Unchanged: Q3, Q5, Q6, Q7, Q10, Q11, Q12, Q16, Q18, Q21, Q23, Q24, Q27 to Q29, plus the hero footage (`/public/hero.mp4` and its first frame `/public/hero.jpg`; set `HAS_HERO_VIDEO` in `components/home/Hero.tsx`, then rerun `npm run audit:contrast`). Details in `docs/client-questions.md`.
