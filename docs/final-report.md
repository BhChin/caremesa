# Rebuild: the caregiver on the page

Built 2026-12-10 from `caremesa-figure-on-page.html`. Every page is ordinary, readable layout; one caregiver figure lives on a layer above the page and does small jobs on real elements. Nothing is pinned anywhere.

## Verification

| Check | Result |
|---|---|
| `npm run build` (with the copy lint), ESLint, TypeScript | Pass |
| `npm test` against the preview build, desktop 1280x800 and Pixel 7 | 269 passed, 13 skipped (single-width tests) |
| axe on all 36 routes, both widths, on load and after scrolling | 0 violations |
| JavaScript disabled, all 36 routes | All content in place |
| Keyboard walk, every route, both widths | Nothing focused is off-screen, covered or moving |
| Reduced motion, and Pause animations | No figure, nothing displaced |
| Scroll both ways at 1440, 1024, 768, 390 | Pass (see `docs/a11y-report.md`) |
| Contrast | 0 failing pairs; hero shade set to what the real footage needs |
| Lighthouse 13.8 mobile, two runs each | `/`: 96 and 98 performance, 100 accessibility, 100 SEO. `/services/recovery-care`: 99, 100, 100. `/request`: 100, 100, 100. Best practices 100 everywhere |
| Screen reader | Not done with a real screen reader; accessibility-tree review only (see `docs/a11y-report.md`) |

## Pages and figure jobs

Revised 2026-12-14 (cleanup pass, `docs/cleanup/REPORT.md`). Both scroll moments follow the scroll, forward and backward.

| Page | Live moments |
|---|---|
| `/` | Two: walks the step line in How it works; from 1024px wide, sets "Request a call" into the closing block's form |
| `/services/[slug]` (6) | From 1024px wide, the closing block's |
| `/request` | The small walker on the progress bar (moves on Next and Back) |
| Every other page | None |

Home order: hero (full-bleed video to about 88vh with a cream curve, the copy, one button and the phone link over a scrim, the trust row on the cream under it), Built on partnership, services, one line with the phone number, How it works, reviews (not rendered in production while empty), cost in brief, questions, closing block.

## Open TODO(client)

All are in `docs/client-questions.md`. Every marker is visible in development and renders nothing in production.

| Q | What | Where |
|---|---|---|
| Q3 | Phones answered 24/7, or office hours only? | `/contact` |
| Q5 | Confirm the 18 towns | `/areas` |
| Q6 | CareMesa's fee versus the caregiver's rate, in one sentence | Home, `/about` |
| Q7 | A typical hourly range or starting rate; minimums | `/cost` |
| Q10 | Real caregivers to feature, with consent | Home |
| Q11 | Year started | Trust strip |
| Q12 | Reviews and rating | Home reviews, trust strip |
| Q13 | Response promise | Beside request buttons |
| Q16 | How a visit goes, per service | Six service pages |
| Q18 | Training details | `/caregivers` |
| Q21 | Is the first consultation free? | `/cost` |
| Q23 | Founding story and team | `/about` |
| Q24 | Privacy policy review | `/privacy` |
| Q27 | Ways to pay (new) | `/cost` |
| Q28 | Which background check (new) | `/caregivers` |
| Q29 | Who answers accessibility questions (new) | `/accessibility` |

Not tied to a page: Q1, Q2, Q4, Q8, Q9, Q14, Q15, Q17, Q19, Q20, Q22, Q25, Q26.

## Changed from the prototype, and why

1. **Nothing is hidden waiting for the figure.** The prototype hides the word, rows and button until they are carried in. Here they are in place in the markup; a job only displaces its element while it is below the screen and the visitor scrolls down to it (accessibility rule 1).
2. **Progress only moves forward, and scrolling up settles a job.** The prototype scrubs both ways. Scrubbing back would move things while scrolling up, and freezing left the caregiver standing over a paragraph, so an upward scroll puts everything on screen in place and the caregiver leaves.
3. **Anchor links, jumps, focus and Tab settle jobs.** Anything the visitor did not scroll with a wheel, touch or scroll key settles what it lands on; pressing Tab settles everything. Without that, a keyboard user on a phone could focus the Continue button where it was being carried, then lose it off-screen when it snapped home (found by the keyboard test).
4. **The hand-off is driven by the button, not the block.** On phones the block's top passed long before the button was on screen, so the hand-off happened out of sight.
5. **The resting caregiver steps clear of all text** beside the button (its rest position is measured from the widest line in that column), and on phones the button column has 96px of room above it.
6. **The wave runs twice and stops.** The prototype waves forever; the hover sit talks in a loop. Both now stop (rule 5).
7. **Hover sit also on keyboard focus, and smaller.** It is scaled so its head stays in the gap between rows; the gap between card rows grew to 88px on desktop for that.
8. **Carried words only in headings on light sections.** A peach word carried across the cream page from a green block fails contrast mid-flight.
9. **Type sizes.** Body text 18px (prototype 15 to 17px), eyebrows 16px (12.5px), card descriptions 18px (15px).
10. **Colors.** Accent green and the green block use `#027a3b`; body grey `#4f5c54`; buttons the UI orange `#f39d2f`. Reasons in `docs/contrast.md`.
11. **The service tiles keep the prototype's 400x270 frame.** The pose table is the prototype's `S` (the six scene-only poses added for the old pinned scenes were removed).
12. **Motion tokens.** Defined once in `lib/motion.ts` (200, 450, 900ms; one ease-out, one ease-in-out) and injected as CSS variables. Positions along a scroll range still use the prototype's curves, since they follow the scroll, not a clock.

## Kept

Routing and redirects (all tested), the request flow and its validation, the API routes and lead email and SMS (dry run locally), the caregiver application, analytics events (`scene_skip` can no longer fire: its skip links went with the pinned scenes), structured data (LocalBusiness, Service, FAQPage on service pages and `/faq`), the copy lint (now also covering `lib/`, where copy lives), the preloader and the axe tests.

## Removed

Pinned scene components (`components/home/Scene*`, `Panel`, `useScene`, `HeroTakeover`), the scene engine with its pinning and iris transitions (`components/figure/engine.ts`, `Figure.tsx`), scene choreography and props (`components/scenes/`), `CtaFigure`, `CtaBand`, the `.rv` scroll reveal and `RevealGroup`, and the Fraunces and DM Sans fonts. A snapshot of the project before the rebuild was saved outside the project (not in version control, which this folder does not use).
