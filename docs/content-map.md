# Content map: current site to new site

Updated 2026-12-10 for the "caregiver on the page" rebuild. Each row maps an item from `content-inventory.md` (by ID) to its place in the new site, or marks it **DROPPED** with the reason. "Rewrite" means the fact is kept and the sentence is written fresh. "Verbatim" is used only for legal text. Open questions are **Q#** in `client-questions.md`; on the site each one is a `TODO(client)` marker that shows in development and renders nothing in production.

New routes: `/`, `/services/[slug]` (companionship, daily-living-support, dementia-care, recovery-care, live-in-care, transportation), `/cost`, `/caregivers`, `/faq`, `/caregivers/join`, `/about`, `/contact`, `/areas`, `/areas/[town]`, `/request`, `/request/thanks`, `/accessibility`, `/privacy`, the 404 page, plus the site-wide header, footer and `lib/site.ts`.

## Site-wide facts (`lib/site.ts`, used everywhere)

| Inventory | Item | New home | Treatment |
|---|---|---|---|
| Contact facts | Legal name "Care Mesa, Inc." | Footer, `/privacy`, JSON-LD `legalName` | Reuse |
| Contact facts | Brand "CareMesa" | Everywhere | Reuse, one word in copy (**Q14**) |
| Contact facts | Phone 858-888-9632 | Header, hero, every closing block, mobile bar, footer, `/contact`, `/accessibility`, `/request/thanks`, JSON-LD | Reuse (**Q1**) |
| Contact facts | Email office@caremesa.com | Footer, `/contact`, `/accessibility`, `/privacy` | Reuse, correct domain. Hidden recipients scott@carimesa.com and Scott.chiv@caremesa.com DROPPED from public links (**Q2**) |
| Contact facts | Address, Ste 208, San Marcos, CA 92069 | Footer, `/contact`, `/privacy`, `/areas`, JSON-LD | Reuse |
| Contact facts | Google Maps place | Footer, `/contact`, JSON-LD `hasMap` | Reuse. Side-menu "contributor reviews" link DROPPED (wrong target) |
| Contact facts | Office hours | Footer, `/contact`, `/accessibility`, JSON-LD | Reuse (**Q3** for the 24/7 conflict) |
| C8 | "24/7" availability | Not shown | `TODO(client)` on `/contact` (**Q3**) |
| C1 | HCO# 374700246 | Trust strip, footer, `/about`, JSON-LD `identifier` | Reuse (**Q4**) |
| S4 | "San Diego County" and 18 towns | Footer, `/areas`, `/areas/[town]`, JSON-LD `areaServed` | Reuse (**Q5**) |
| S1, S3 | Facebook, Instagram | Footer, JSON-LD `sameAs` | Reuse, stray `%20` removed |
| S1, S3 | Logo PNG | DROPPED | The vector logo is in `components/brand/Logo.tsx` |
| S6 | "We Care Like Family" | DROPPED | JSON-LD only, never shown (**Q14**) |
| S3 | Footer tagline "Enriching Lives, One Home at a Time..." | DROPPED | Generic; the footer carries facts instead |
| S6 | OG image (screenshot of a form) | DROPPED | Generated `opengraph-image` |
| S5 | Cookie banner | Site-wide banner | Rewritten; default is essential only |
| Contact facts | Google Analytics | `track()` wrapper, no vendor | Not loaded (**Q15**) |

## Home `/`

| Inventory | Item | New home | Treatment |
|---|---|---|---|
| P1.1 | "Care, Designed Together"; partners | Hero h1 "Care, designed *together.*" and lede | Rewrite |
| P1.2 | "Exceptional Care Starts With Happy Caregivers"; both set rates and schedules | How CareMesa works ("Caregivers set their own hours and rates"); Caregivers section | Rewrite (**Q6**, **Q7**) |
| P1.2 | Inline request form in the hero | DROPPED there | The closing block is step one of the request flow |
| P1.3 | Matching to family values and needs; selected, trained, insured | How CareMesa works ("We match on more than skills"); trust strip | Rewrite. "Highest quality" superlatives DROPPED |
| P1.4 | "All Things Home Care..." | DROPPED | Another business's name (**Q8**); paragraph generic |
| P1.5 | "Empowering Lives..." | DROPPED | Generic lead-in; replaced by "Six ways to *help.*" |
| P1.6 | Six service cards | Services: two rows of three cards, each linking to its page | Rewrite each blurb. "In Home Care" becomes Daily living support (**Q9**) |
| P1.i1 to i9 | Stock photos | DROPPED | Rig illustrations instead (**Q10**) |
| P2.9, FAQ 6 | How it works | Home How it works, three steps with rig illustrations | Condensed (see `/services` row below) |
| P3.2, P5.4, P5.5, FAQ 3 to 6 | What makes the model different | Home How CareMesa works (four points) | Rewrite. CareMesa's own fee is not stated anywhere (**Q6**) |
| (none) | Years serving, review rating | Trust strip | `TODO(client)` (**Q11**, **Q12**) |
| (none) | Reviews | Home Reviews | Not rendered in production while empty (**Q12**) |
| (none) | Caregivers to feature | Home Caregivers (facts, rig illustrations) | `TODO(client)` (**Q10**) |
| (none) | Response promise | Beside every request button | Renders nothing until set (**Q13**) |

## Service pages `/services/[slug]`

Each page: a header with the service's rig illustration beside the h1, What's included, Who it's for, How a visit goes, three to five FAQs (with FAQPage structured data), links to the other five services, and the closing block with the service preselected.

| Inventory | Fact(s) kept | New home | Treatment |
|---|---|---|---|
| P2.3 Companionship | Company, conversation, hobbies, meals, driving to appointments; independence with someone there; less isolation | `/services/companionship` | Rewrite. Visit details (**Q16**) |
| P1.6 #2, P2.4 | Non-medical help; eating, bathing, medication reminders (C12); companionship; respite; a few hours a week to around the clock | `/services/daily-living-support` | Rewrite (**Q9**, **Q16**, **Q17**) |
| P2.5 | Recovering at home; eating, bathing, mobility; housekeeping | `/services/recovery-care` | Rewrite. "Cost-effective alternative" (C11) and "accelerate healing" DROPPED |
| P2.6 | Bathing, grooming, dressing; emotional support; family support; FAQ 9 | `/services/dementia-care` | Rewrite (**Q18**) |
| P2.7 | Full-time support; companionship, meals, medication reminders, household; short or long term | `/services/live-in-care` | Rewrite (**Q19**) |
| P2.8 | Appointments, errands, social events; reliable, safe | `/services/transportation` | Rewrite (**Q20**) |
| P2.1, P2.2 | Services intro | DROPPED | Generic; each page opens with its own h1 and intro |
| P2.9 | Six-step How it works | Home How it works (three steps); `/cost` (three steps for rates) | Steps 2 and 3 had placeholder text; merged (**Q21**) |
| P2.10, P3.7, P3.8 | "Ask Us Anything" FAQ | `/faq` (all ten, rewritten, plus respite from P2.4) and three to five per service page | Rewrite |
| P2.11, P3.6, P3.9 | CTA headings | DROPPED | Replaced by the closing block ("Let us *help.*") |
| P2.i1 to i13 | Stock photos, number images | DROPPED | Rig illustrations, text numbers |

## `/cost` (new page; facts only from the inventory)

| Inventory | Item | Treatment |
|---|---|---|
| FAQ 4, P1.2, P3.2 | Caregivers set their own hourly rates; matched to your budget; transparency | Rewrite: intro and "How rates work" (three steps) |
| P2.4 | Plans from a few hours a week to around the clock | Rewrite: "What changes the cost" |
| FAQ 7 | Plans change with needs | Rewrite |
| C9 | "Free consultation" | Not stated; `TODO(client)` (**Q21**) |
| (none) | Typical rates, minimums | `TODO(client)` (**Q7**) |
| (none) | Ways to pay (private pay, insurance, VA), billing | `TODO(client)` (**Q27**) |

## `/caregivers` (new page: how caregivers are chosen and checked)

| Inventory | Item | Treatment |
|---|---|---|
| P3.2, P5.4 | Employees, not contractors; bonded and insured | Rewrite |
| P5.7 | Criminal background check, TB test, work authorization, English, experience and CNA/CHHA, references, driver's license and insurance for driving roles | Rewrite: "Before anyone starts" |
| FAQ 2, FAQ 9 | Ongoing training; dementia training | Rewrite (**Q18**) |
| P2.9 step 4, FAQ 3 | Matching on skills, personality, preferences; clients interview | Rewrite: "Then you *choose.*" |
| FAQ 10, C14 | Replacement if a caregiver is unavailable | Rewrite, without "rare" or "swiftly" |
| C4 | Which background check | `TODO(client)` (**Q28**) |

## `/faq` (new page)

| Inventory | Item | Treatment |
|---|---|---|
| P3.8 FAQ 1 to 10 | All ten questions | Rewrite, grouped: Getting started, Caregivers, Cost and care plans. FAQPage structured data |
| P2.4 | Respite for family caregivers | New question, rewritten from the services page |
| FAQ 8, C13 | Short-notice requests | Kept with its hedge |
| FAQ 6 "our happiest caregivers" (C16) | DROPPED | Unmeasurable |

## `/caregivers/join`

| Inventory | Item | Treatment |
|---|---|---|
| P5.1 to P5.3 | Careers headings, mission, newcomers welcome | Rewrite: h1 "Care is a *calling.*" and intro |
| P5.4, P5.5 | Employee; bonded and insured; own hours and rates; valued | Rewrite: "Why work with CareMesa" |
| P5.7 | Requirements | Rewrite: "What we look *for.*" |
| F2 | Application fields | New form: name, phone, email, towns, availability, experience, message. Rate range and resume upload DROPPED (**Q22**) |
| P5.6 | Contact block | Reuse from `lib/site.ts` |

## `/about`

| Inventory | Item | Treatment |
|---|---|---|
| P3.2 | Locally owned; employ caregivers; bonded and insured; both sides set hours and rates | Rewrite: intro and "What makes us *different.*". "Pioneer" DROPPED (C7) |
| P3.3 | Local roots | Rewrite: "The people behind it" |
| P3.4, P3.5 | Vision and Mission | Merged: "What we aim for" |
| (none) | Founding story, team, photos | `TODO(client)` (**Q23**) |
| P3.i1, P3.i2 | Stock photos | DROPPED (**Q10**) |

## `/contact`

| Inventory | Item | Treatment |
|---|---|---|
| P4.1, P4.2 | Intro; 24/7; free consultation | Rewrite. 24/7 and free consultation not stated (**Q3**, **Q21**) |
| P4.3 | Address, email, phone, hours | Reuse |
| F1 (contact variant) | Full request form | Short contact form; care requests go to `/request` |

## `/areas` and `/areas/[town]`

| Inventory | Item | Treatment |
|---|---|---|
| S4 | 18 towns | `/areas` lists all 18; each town has a short page with the services and the closing block (**Q5**) |

## `/request` and `/request/thanks`

| Inventory | Item | Treatment |
|---|---|---|
| F1 Contact name, patient name, telephone, email, message | Step 3 | Kept |
| F1 How can we help? | Step 1, and the closing block on every page | Kept |
| F1 Schedule, start and end time | Step 2 | Kept |
| F1 Preferred hourly rate low/high | Not in the flow | Pending **Q7** |
| FAQ 6 | What happens next | `/request/thanks` (**Q13** for timing) |

## `/accessibility` (new page)

No inventory source. States the WCAG 2.1 AA goal, what the site does, the Pause animations control, known limits, and the phone number and email for help. Who answers accessibility questions: **Q29**.

## `/privacy` and cookies

| Inventory | Item | Treatment |
|---|---|---|
| P6 | Privacy policy | Verbatim as instructed (**Q24**) |
| P9 | Cookie policy | Rewritten as the list of what this site stores: consent choice, preloader flag, Pause animations choice |
| F3 | CCPA opt-out form | Replaced by email and phone for rights requests (**Q24**) |
| P7, P8 | Terms, Disclaimer | DROPPED as pages; 301 to `/privacy` (**Q25**) |

## 301 redirects (old URL to new URL)

| Old | New |
|---|---|
| `/services/` | `/#services` (**Q26**) |
| `/about-us/` | `/about` |
| `/contact/` | `/contact` |
| `/careers/` | `/caregivers/join` |
| `/privacy-policy/`, `/terms-of-service/`, `/disclaimer/` | `/privacy` |
| `/opt-out-preferences/` | `/privacy#cookies` |
| WordPress attachment pages | `/` |
| Old sitemap files | `/sitemap.xml` |

Each is listed with and without the trailing slash and tested in `tests/redirects.spec.ts`.
