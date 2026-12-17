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
