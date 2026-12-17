# Build log

## Handmade pass

Started 2026-12-16, unattended, from the brief "CareMesa: make it look made by hand, not generated".
Screenshots for every step are in `docs/screenshots/handmade/`. The final report is at the end of this section.

### Decisions made along the way

- **The baseline.** The working tree had nine files of uncommitted work when the pass started (the site as the owner was looking at it on port 3001). Tagging the last commit would have left that work out of the tag, so it was committed first, as its own commit ("Save work in progress before the handmade pass"), and `before-handmade` points at that commit. `git checkout before-handmade` is exactly the site as it was before this pass.
- **Server.** The dev server was already running on port 3001 (PID 38424). It was used for every screenshot and was never stopped. Production builds (`npm run build`) write to `.next/`, the dev server to `.next/dev/`, so they do not disturb each other.
- **Screenshots.** `scripts/handmade-shots.mjs <folder>` takes, at 1440 x 900 and 390 x 844: the whole page as a visitor scrolls it (`full-<size>.jpg`, one screen per step, stitched, with the fixed header on the first screen only), the whole page with reduced motion (`full-<size>-still.jpg`), one screen per section, and `metrics.json` (section heights, the hero's empty stretch, text sizes). A plain full-page capture cannot show this page: its pinned sections and scroll-driven entrances only exist while scrolling.
- **Dev-only pieces in the screenshots.** The dashed `TODO(client)` boxes and the "Replay preloader" button are dev-only and appear in the screenshots because they were taken from the dev server. Neither is in a production build (see change 6).

### 1. Fonts

- Headings: **Young Serif** 400 (Google Fonts, OFL). Text, nav, buttons, labels, forms: **Figtree** variable (Google Fonts, OFL). The script accent stays **Kaushan Script**. All three are self-hosted by `next/font`, as Montserrat was.
- **Where to swap a font: `app/fonts.ts`.** It is the only file that names a typeface. It exposes three CSS variables (`--font-heading`, `--font-body`, `--font-accent`), which `app/globals.css` maps to `--font-display`, `--font-sans` and `--font-script`. Changing a font is one edit in that file: its import and its call.
- One rule in `app/globals.css` sets every `h1`, `h2` and `h3` (whatever classes it carries), the h3 type step `.t-h3` (which the "Talk to a person today" line also uses) and the closing block's phone number in the heading face at weight 400, never synthesized bolder (`font-synthesis: none`), with `letter-spacing: -0.01em`.
- Heading sizes are down 8%: `--t-display` `clamp(48px, 6vw, 104px)` to `clamp(44px, 5.5vw, 96px)`; `--t-h2` `clamp(40px, 4.6vw, 68px)` to `clamp(37px, 4.2vw, 62px)`; `--t-h3` `clamp(22px, 2vw, 28px)` to `clamp(20px, 1.85vw, 26px)`; the hero headline `clamp(44px, 5.2vw, 76px)` to `clamp(40px, 4.8vw, 70px)`; the closing phone number `clamp(34px, 3.8vw, 56px)` to `clamp(31px, 3.5vw, 52px)`.
- The script word is sized relative to its heading, so it went from 1.12em to 1.22em to stay the size it was ("together." in the hero is unchanged).
- **Lining figures.** Young Serif's default figures are old-style (the 9 hangs below the line, the 2 is small), which made the phone number harder to read. Everything in the heading face uses `font-variant-numeric: lining-nums`.
- **Wraps checked at 1440, 1024 and 390.** No heading wraps worse than before. "Questions families ask." went from two lines to one at 1440 and 1024; "What care costs." still takes two lines in its narrow panel.
- **Montserrat is removed**: nothing imports or names it. (`components/brand/logo-paths.ts` still says the logo's wordmark was drawn from Montserrat 600; those are outlines in the logo, not a font.)
- **Font weight (files the home page downloads, latin subset):** before 59.2 KB (Montserrat variable 35.5 KB + Kaushan Script 23.7 KB); after 62.4 KB (Young Serif and Figtree variable, 20.2 KB and 18.5 KB, + Kaushan Script 23.7 KB). 3.2 KB more, for two families instead of one.
- Comparison: `docs/screenshots/handmade/fonts-compare.jpg` (the hero and "Questions families ask", old and new).

### 2. Headlines

| Section | Before | After |
|---|---|---|
| Hero | Care, designed *together.* (script on "together.") | Kept. "together." stays in script. |
| Partnership | Built on partnership. | Families and caregivers both get a say. |
| Services | Six ways to *help.* (script on "help.") | What do you need help with? |
| How it works | How it works | Kept. |
| Reviews | Families, in their words. | Kept. |
| Cost | What care costs. | What care costs |
| FAQ | Questions families ask. | Questions families ask |
| Contact | Let us help. | Tell us what you need. |

- **Script accent:** on the home page it now appears once, on "together." in the hero. Before this pass the only other one on the page was "help." in the services heading; it is gone with that heading.
- **Partnership:** the intro sentence under the old heading ("At CareMesa, families and caregivers both get a say.") is removed; it is the heading now.
- **Contact:** the line under the heading was "Tell us what you need, and we will talk it through with you." and is now "We will talk it through with you."
- **Inner pages, checked:** every inner page has exactly one script word, and it is in the page's h1 (about, accessibility, areas, each town, caregivers, caregivers/join, contact, cost, faq, privacy, request, request/thanks, each service, and the 404). No h2 or h3 anywhere carries one. Nothing needed changing.
- **Decision: the closing block on inner pages is unchanged.** The same green block ends most inner pages with "Let us help." (or "Let us help in Carlsbad.", "Let us help with companionship.") and the old line under it. The brief says inner pages' content is unchanged, so the new heading and line are passed in by the home page only (`app/page.tsx`), through a new `lede` prop on `components/site/ClosingBlock.tsx`.
- `tests/scroll-motion.spec.ts` named the old services heading and its script word; it now names the new heading and asserts the one accent on home is "together.".

### 3. Fewer identical cards

- **Partnership:** the four white cards and the large beige panel are gone. Under the trust facts the section is plain text on the cream page: from 1024px wide, two columns on the 12-column grid, with the paragraph about background checks, TB tests and training (its "How we choose caregivers" link and its `TODO(client) Q6` note, both unchanged) on the left and the four points as a list on the right. Under 1024px the paragraph comes first and the list follows.
- Each point is its existing title in the heading face at 24px with its existing text under it, 40px from the next. No boxes, shadows or borders. The four texts keep their wording and their different lengths.
- **The stacking effect is removed**, not hidden: `components/motion/stack.ts` is deleted, with the `cm-stack` rules and the beige panel's scale-in. With motion on the four points now rise in turn as they scroll in, the same quiet entrance the FAQ rows use.
- The paragraph on the left is set one step larger than body text (`--t-lede`, 21px at 1440), so the two columns do not read as two equal blocks of the same copy.
- The green figure is untouched: it still carries the photo into its arch and sits on the sill at the top of the section.
- **Cost and FAQ:** the beige cost panel is kept. The home FAQ was already an accordion with no card around it, so nothing changed there. (The white card around the FAQ on inner pages is inner-page content and was left alone.)
- **Service cards:** unchanged.
- Section height, 1440 x 900: 2216px to 1663px. 390 x 844: 2056px to 1643px.

### 4. Less empty scroll

**After the hero (1440 x 900).** The hero's pin was 150svh of scroll after the first screen; it is now 100svh (`--handoff-len` in `app/globals.css`), so the hero's total scroll length went from 2250px to 1800px. The shrink into the arch and the figure's whole routine (carry, set down, level, place the pot, sit) are all still there and are driven by the same scroll progress, so they simply run 1.5 times faster with the scroll.

- The partnership heading used to stay hidden until the routine was three-quarters done. It now fades in as soon as the photo has left the left of the screen (from 42% of the pin, fully shown by 60%), while the figure is still at work on the right.
- **Measured:** from the hero text being gone (scroll 130px) to "Families and caregivers both get a say." being fully shown on screen (scroll 520px) is 390px, **0.43 of a screen**. Before: 960px, 1.07 screens. The limit in the brief is 0.6.
- The "too fast to follow" threshold that fades the figure out during a fling was a fraction of the pin's length; it is now in px of scroll (54px a frame, the same speed as before), so the shorter pin did not make her flicker at normal scrolling speeds.

**How it works.** With motion on, the three steps stood 60vh apart. They are now a little over a quarter of a screen apart (`--step-h: clamp(220px, 28vh, 280px)` in `app/home-scroll.css`). The winding line, the three steps, the figure opening their arms at the end and the "See how matching works" link are all kept.

- Step titles are 24px in the heading face at every width (they were 20px on phones); step text is the body size.
- **Decision: the steps now run right, left, right, and the line winds down the lane between them.** With the steps close together, the old wide curve carried the 150px figure across the corner of the neighbouring step's text (the motion check caught it: figure over "A short form or a phone call"). The first step now sits under the right-aligned heading, the steps are 36% wide on each side, and the curve swings only as far as keeps the whole figure inside the 28% lane between the two columns (worked out from the layout in `components/figure-layer/layer.ts`). It can no longer reach any step's text at any width.
- Phones: the steps are `clamp(200px, 27vh, 240px)` apart (they were 46vh), with the line in its strip on the left as before.

**Before the footer.** The blank cream band between the green contact section and the footer is removed at every width (it was the section's bottom padding: 108px at 1440, 64px at 390).

- What it held at another width: nothing on phones. On wide screens it held the page's rounded bottom corners for the footer reveal (the page slides up off the footer). Those corners are now on the green block itself, so the green block slides up off the footer with rounded corners and no cream below it.
- Only the home page's full-width block changed. The inset green panel on inner pages keeps its space above the footer.

**Phones (390 x 844).** Checked the same three places and the rest of the page in `4/full-390.jpg`. After the hero there is no pin on phones and the partnership heading follows the hero's phone link directly. How it works went from 1430px to 949px. The band before the footer is gone. No stretch of more than half a screen (422px) with nothing in it remains; the largest gaps are the ordinary 64px between sections and about 130px above the first step, where the figure stands.

**Section heights (motion on), before this pass and after change 4:**

| Section | 1440 x 900 before | after | 390 x 844 before | after |
|---|---|---|---|---|
| Hero | 2250 | 1800 | 910 | 907 |
| Partnership | 2216 | 1663 | 2197 | 1643 |
| Services | 2358 | 2358 | 754 | 787 |
| Call line | 182 | 180 | 186 | 182 |
| How it works | 1854 | 983 | 1434 | 949 |
| Reviews (dev only) | 303 | 297 | 355 | 348 |
| Cost | 837 | 797 | 741 | 608 |
| FAQ | 710 | 631 | 695 | 659 |
| Contact | 983 | 875 | 1188 | 1130 |
| Footer | 609 | 580 | 1608 | 1608 |
| Whole page | 10692 | 8633 | 10067 | 8820 |

(Final heights, after the text-size change, are in the report at the end.)

**Motion check.** `scripts/handmade-motion.mjs` scrolls the whole page 20px at a time and, at every stop, compares every caregiver figure's box with every line of visible text, and the hero photo's visible area with every heading outside the hero. After the lane fix: 0 overlaps at 1440 x 900, 390 x 844, 1024 x 768, 1920 x 1080, 900 x 700 and 768 x 1024. Frames are in `4/motion/`.
