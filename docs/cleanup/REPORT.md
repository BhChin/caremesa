# Cleanup pass, 2026-12-14

Home, top to bottom: `home-1440.png`, `home-390.png` (single screens in `home/`). Other pages: `pages/`. Before (left) and after (right): `before-after/`. Figure moments, menus, and the form with errors and sent: `figure/`.

## Removed

**Eyebrow labels**
- Home: In-home care, San Diego County; How CareMesa works; Everything we do; Three steps; Cost, in brief; Questions; Step 1 of 3 (closing block); From families (reviews, hidden in production)
- Closing block on `/cost`, `/about`, `/faq`, `/caregivers`, `/areas`, 18 town pages, 6 service pages: Step 1 of 3
- 6 service pages: the service name
- `/caregivers`: Our caregivers (twice). `/caregivers/join`: Work with CareMesa; Application sent
- `/cost`: Cost and ways to pay. `/about`: About CareMesa. `/faq`: Questions. `/areas`: Areas we serve. 18 town pages: San Diego County
- `/contact`: Contact; Phone, Email, Office, Office hours (now plain headings)
- `/request`: Request care. `/request/thanks`: Request received. `/accessibility`, `/privacy`, 404: one each
- Footer, every page: Services, Where we care, CareMesa (now plain headings). Mobile menu: Services
- "STEP 1, 2, 3" above titles: home How it works, `/cost`

**Pills, arrow circles and dots**
- Six service pills in the closing block: home and the 29 other pages that have the block
- Arrow circles on service cards: home, service pages, town pages
- Orange dots: trust row; partnership points; fact lists on home, `/cost`, service pages and `/accessibility`; cards and checks on `/caregivers`; `/caregivers/join`; the selected mark on `/request` (now a tick)

**Figure moments**
- Home: carrying "help."; setting down badges (now a walk); See costs; pulling open the first answer; the old closing hand-over and wave
- 6 service pages: the old, taller closing hand-over (now the same small moment as home)
- `/cost` "cost.", `/faq` "plans.", `/about` "for.", `/caregivers` "choose.": all crossed a heading
- `/request/thanks`: the wave (up to 260px tall, no ground line)
- Still drawings with the same faults: `/caregivers` intro, 404
- Kept: the small walker on `/request`, on its progress bar

## Empty space

`scripts/page-audit.mjs`: 50 flags before, 4 after (counted the same way: without the room phones keep for the sticky bar at the end of the footer). No gap is over the limit on any page. The four are desktop screens just over a third empty: `/request` 35% and 34%, `/caregivers/join` 34%, `/accessibility` 34%. Home's emptiest screen went from 50% to 31%.
