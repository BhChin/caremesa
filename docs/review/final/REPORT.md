# Premium pass: final report (Steps 5 and 6)

Production build (`opennextjs-cloudflare preview`), 2026-12-11.

## Checks

| Check | Result |
|---|---|
| Build, type check, lint, copy lint | Pass |
| Playwright, full suite (desktop 1280x800 and mobile Pixel 7) | 276 passed, 20 skipped (desktop-only or phone-only cases), 0 failed. Covers no-JavaScript content, keyboard run, reduced motion, Pause animations, axe on every route |
| Preloader exit, frames every 100ms for 5s | 0 frames with the overlay logo over the headline, 0 frames with two logos, at 1440, 390 and with reduced motion |
| Contrast (`npm run audit:contrast`) | 70,344 samples, 19 unique pairs, 0 failing. Pause button: label 9.32:1, edge against the lightest video frame 6.76:1 (desktop), 6.80:1 (mobile). See `docs/contrast.md` |
| Lighthouse 13.8 mobile, two runs each | `/`: performance 97 and 98. `/services/recovery-care`: 99 and 99. `/request`: 100 and 100. Accessibility, best practices and SEO 100 on all three. Layout shift 0 |

## Time on screen per job: home page at a steady 600px/s, sampled every 250ms

1440x900:

| Job | On screen |
|---|---|
| Hero: holds the arch door, then walks on | 1.75s |
| Partnership: caregiver and family member shake hands (each figure) | 2.00s |
| Services: carries "help." | 2.00s |
| Services: tows row 1 | 2.00s |
| Services: tows row 2 | 2.25s |
| How it works: walks the step line | 2.00s |
| Cost: carries the button in | 1.75s |
| Questions: pulls the drawer open | 2.00s |
| Closing: hands over Continue | 1.75s |

390x844 (phones run only the carried word and the two hand-overs): word 1.75s, cost hand-over 1.50s, closing hand-over 1.50s.

A new test (`tests/figure.spec.ts`, "home at a fast steady scroll") repeats this on every run and fails if any desktop job is under 1.4s.

## What moved where

- The four caregiver cards: from home to `/caregivers`. Home keeps one line and a link in the partnership section.
- Reviews: still built, hidden in production until real ones exist (Q12). They sit between How it works and Cost.
- Footer towns: five towns plus "All areas we serve", linking to `/areas`. The full list is on `/areas`.
- Trust strip: now a single row inside the hero (since Step 2).

## Captures

- `home-1440-before-after.png` and `home-390-before-after.png`: the Step 4 build against the final build, motion off.
- `home-1440.png` and `home-390.png`: the final home page alone, motion off.
- `service-page-1440.png`: a service page on the new system.
- `preloader-exit-1440.png`, `preloader-exit-390.png` and `preloader-exit-reduced-motion.png`: preloader exit contact sheets.
- `../step2/`: the hero and its entrance. `../step4/`: the handshake and how-it-works frame sequences.

## Open TODO(client) (hidden in production)

Q3 (24/7 or office hours), Q5 (the five footer towns, and which town pages to keep), Q6 (CareMesa's fee against the caregiver's rate), Q7 (a typical hourly rate), Q10 (real caregivers to feature), Q11 (the year CareMesa started), Q12 (reviews), Q16 (what each service includes), Q18 (dementia training), Q21, Q23 (founding story), Q24 (privacy policy), Q27 to Q29 (the cost, caregiver checks and accessibility pages). Details are in `docs/client-questions.md`.
