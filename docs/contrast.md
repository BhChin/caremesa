# Contrast audit

WCAG 2.1 AA: normal text 4.5:1, large text (24px, or 18.66px bold) 3:1, focus indicators and other non-text UI 3:1.

**Method.** `scripts/contrast-audit.mts` loads every route in the sitemap plus the 404 page in Chrome, at 1280x800 and 375x812, on the preview build. It samples on load and again at each step while scrolling to the bottom, reads each visible text element's computed color, and composites translucent backgrounds up to the first opaque one. Elements under 90% opacity are skipped. Raw output: `docs/contrast-pairs.json`. Two background images are measured as the color under them: the page's paper grain (under 3% over cream, static) and a link's drawn underline. The home hero's copy sits over the full-bleed video and its scrim, so the audit counts it as text over a picture; `scripts/hero-contrast.mjs` checks every line of it against the brightest pixel behind it, on a real frame from each of the five shots, plus the pause button's label against its own fill.

Run both against `npm run preview`: `npm run audit:contrast`.

**Result (2026-12-14, after the cleanup pass):** 73,262 samples, 21 unique pairs, 0 failing. Three pairs are the hero copy over the video, checked below.

## The pairs the brief asked about

| Pair | Ratio | Needs | Result and fix |
|---|---|---|---|
| Kaushan accent, green on cream | **5.09** | 3.0 (large) | Passes as large text with brand green too (3.81), but Kaushan's brush strokes are thin, so the accent uses `--color-green-text` `#027a3b` (the prototype's own far-limb green). It now passes even the normal-text threshold. |
| Kaushan accent, green on sand | 4.12 | 3.0 (large) | Passes. No accent sits on sand at the moment: the script accent appears at most once per screen, and "Built on partnership." is now plain deep green on sand (7.54). |
| Peach on green | **3.55** | 3.0 (large) | On brand green it is 2.66 and fails. Every green block that carries text uses `#027a3b`, where peach is 3.55 and cream body text 5.09 (brand green: 3.81, under 4.5). Peach is only used for large accent words on green. |
| Grey body text on cream | **6.55** | 4.5 | Body grey changed from `#5d6b63` to `#4f5c54`. |
| Grey body text on sand | **5.30** | 4.5 | The old grey was 4.23 on sand and would have failed; fixed by the same change. (Grey is not currently placed on sand; text on the sand blocks is ink or deep green.) |
| Deep green on orange | **4.60** | 4.5 | Buttons use `--color-orange-ui` `#f39d2f`. Deep on brand orange is 4.36: fine for large text, not for button labels. |

## Text on solid backgrounds (measured)

| Text | Background | Ratio | Size | Where |
|---|---|---|---|---|
| deep `#064d2a` | UI orange `#f39d2f` | 4.60 | normal | Every primary pill button |
| green text `#027a3b` | cream `#fff6e8` | 5.09 | large | Accent words on cream |
| cream | green block | 5.09 | normal / large | Headline, phone number, hours and address in the closing block |
| error red `#b3261e` | cream | 6.10 | normal | Error text in the callback form |
| peach | deep `#064d2a` | 6.51 | normal / large | Step numbers on deep blocks |
| muted `#4f5c54` | cream | 6.55 | normal | Section intros |
| muted | white | 7.02 | normal | Card descriptions |
| deep | sand | 7.54 | normal / large | How CareMesa works |
| deep | cream | 9.32 | normal / large | Headlines, links, header, footer |
| cream | deep | 9.32 | normal / large | Deep blocks (/caregivers, /caregivers/join) |
| deep | white | 9.99 | normal / large | Card titles |
| ink `#1f2a24` | sand | 11.20 | normal | How CareMesa works text |
| ink | cream | 13.85 | normal | Body text |
| cream | ink | 13.85 | normal | Cookie banner, skip link |
| ink | white | 14.84 | normal | Service page lists, FAQ answers |

## The hero

Every line of the copy is over the video, behind a scrim set to what the real footage needs (2026-12-14): 61% behind the start of the headline and the lede on desktop, easing to 49% at the end of "designed" and clear over the subject; on phones 63% at the headline, 59 to 61% behind the lede and the phone link. `scripts/hero-contrast.mjs` holds the real video on one frame of each shot, hides the copy, finds the brightest pixel behind each element, and checks the text color against it. `DENSE=1` checks every quarter second and `SIZES=768x1024,...` other windows: all pass from 360 to 1920 wide. Screenshots: `docs/hero-shots/`.

1440 x 900:

| Element | Needs | Curtains | Tea | Orange | Walking | Blanket |
|---|---|---|---|---|---|---|
| Care, | 3.0 | 16.76 | 15.53 | 13.66 | 5.34 | 7.58 |
| designed | 3.0 | 5.93 | 10.49 | 4.08 | 3.64 | 9.12 |
| together. | 3.0 | 9.93 | 10.07 | 6.56 | 3.65 | 6.22 |
| lede | 4.5 | 12.73 | 11.38 | 8.24 | 6.25 | 5.85 |
| phone link | 4.5 | 15.38 | 10.42 | 10.58 | 9.03 | 9.15 |
| pause edge | 3.0 | 3.06 | 3.05 | 4.95 | 3.06 | 9.27 |

390 x 844:

| Element | Needs | Curtains | Tea | Orange | Walking | Blanket |
|---|---|---|---|---|---|---|
| Care, | 3.0 | 6.78 | 11.70 | 6.44 | 8.18 | 11.27 |
| designed | 3.0 | 7.71 | 5.30 | 5.35 | 4.68 | 4.69 |
| together. | 3.0 | 4.63 | 6.03 | 3.72 | 3.53 | 7.37 |
| lede | 4.5 | 5.63 | 4.98 | 5.19 | 5.03 | 5.44 |
| phone link | 4.5 | 6.06 | 5.51 | 7.59 | 10.48 | 7.82 |
| pause edge | 3.0 | 13.43 | 14.72 | 4.93 | 13.13 | 7.28 |

"Pause edge" is the pause button's cream ring or deep fill against the video around it, whichever stands out more, at the weakest pixel. Its label is 9.32 on its own fill. Request care is orange with deep text on its own fill (4.60). Rerun when the footage or the scrim changes.

## Focus indicator (3px outline, 2px offset)

| Surface | Ring | Ratio |
|---|---|---|
| cream, white, sand, header pill | deep | 9.32 / 9.99 / 7.54 |
| deep blocks | cream | 9.32 |
| green closing block | cream | 5.09 |
| footer (cream) | deep | 9.32 |
| pause button (deep fill) | cream | 9.32 |
| skip link (ink pill) | UI orange | 6.8 |
