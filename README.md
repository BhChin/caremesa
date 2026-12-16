# CareMesa

Website for CareMesa, in-home care in San Diego County. Next.js 16 (App Router, Cache Components) deployed to Cloudflare Workers with OpenNext.

## Commands

```bash
npm run dev               # next dev on :3000 (leads are logged, never sent)
npm run build             # copy lint (no em dashes) + next build
npm run preview           # Cloudflare build served locally by wrangler on :8787
npm test                  # Playwright + axe against the preview (starts it if it is not running)
npm run audit:contrast    # contrast audit, needs the preview running (see docs/contrast.md)
npm run deploy            # build and deploy to Cloudflare
```

`npm test` uses the installed Google Chrome locally. In CI, set `CI=1` and run `npx playwright install chromium` first.

## Where things are

- `lib/site.ts`: every business fact (phone, address, hours, license, towns, services). `null` values are `TODO(client)` items from `docs/client-questions.md`; whatever shows them renders nothing in production.
- `lib/services.ts`: service page content.
- `lib/leads/`: form pipeline (zod validation, honeypot, rate limit, email and SMS delivery).
- `lib/track.ts`: analytics wrapper (no vendor yet).
- `components/home/`: home page sections. `components/site/`: header, footer and shared blocks.
- `components/figure/`: the caregiver rig (brush, poses, still illustrations, service tiles).
- `lib/scroll-clock.ts`: turns scroll position into progress for every figure moment, with the rules for focus, jumps, flings and resizing. Smooths exactly like GSAP's `scrub: 0.8`; reads layout only when it may have changed, never per frame.
- `components/figure-layer/`: the layer the caregiver lives on, mounted once in the root layout. `moments.ts` holds each moment as a pure function of progress; `jobs.ts` lists them; the step line (`slots.tsx`) and the callback form register their own. Rules: whole figure visible, 170px at most (120 on phones), feet on a visible line or edge, over no heading, card or text. `tests/figure.spec.ts` checks them along the whole scroll.
- `components/motion/`: every scroll-driven motion of the page in `ScrollMotion.tsx` (built on `lib/scrub.ts`: ScrollTrigger, `scrub: 0.8`), with their pieces in `Brand.tsx`; the route-change wipe (`RouteWipe.tsx`); and Lenis smooth scrolling (`SmoothScroll.tsx`, off with reduced motion, Pause and on touch screens). Home's two pins, the only ones on the site, are in `pins.ts`: the hero hand-off and the services track (CSS sticky, at most 150vh each, wide screens only; a swipe carousel on phones), with the tile gestures in `components/figure/track-gestures.ts`.
- `lib/split-lines.ts`: splits a headline into its lines for the line-by-line rise, keeping the whole text as its accessible name.
- `scripts/perf-trace.mjs`: Chrome performance trace of home scrolled top to bottom at 1440, unthrottled and at 4x CPU throttling. `scripts/motion-capture.mjs`: screen recordings of home down and back up at 1440 and 390, with contact sheets every 250ms. `scripts/pin-perf.mjs`: frame times inside each of home's two pins at 1440, unthrottled, with a trace.
- `scripts/page-audit.mjs`: captures every page in steps of one screen at 1440 and 390, and flags gaps over the section spacing and screens more than a third empty (needs a preview running).
- `lib/motion.ts`: the motion tokens: scrub 0.8, `power2.out` for entrances, `power2.inOut` for moves, stagger 0.08, at most 48px of travel and 2 degrees of turn (the two pins' film window and service row excepted). `lib/motion-pref.ts`: reduced motion and the Pause animations choice.
- `docs/`: content inventory, content map, client questions, contrast and accessibility reports.

## Leads: email and SMS

Every form posts to a route handler (`app/api/request`, `app/api/apply`, `app/api/contact`) that runs `lib/leads/handle.ts`:

1. Rate limit: 5 posts a minute per IP and form, using the `LEADS_LIMITER` binding in `wrangler.jsonc`.
2. Honeypot: a hidden `website` field. If it is filled, the post gets a success response and nothing is sent.
3. Validation with zod (`lib/leads/schemas.ts`). Failures return 422 with field errors.
4. Delivery:
   - Care requests: email (Resend) and SMS (Twilio) to the owner. The closing block's "Request a call" form posts here too, with `type: "callback"`: name, phone, an optional message, and the service on a service page.
   - Caregiver applications: email and SMS.
   - Contact messages: email only.
   - The SMS never includes health details or the message text.

**Nothing is sent outside production.** `next dev` always does a dry run: it logs the email and SMS it would have sent. The local preview reads `.dev.vars`, which sets `LEADS_DRY_RUN=1`, so it logs too.

In a production deploy, missing variables are an error. The route returns 503, the form tells the visitor to call, and the error is logged naming the missing variables. Leads never disappear silently.

### Variables

All are listed in `.env.example`.

| Variable | What |
|---|---|
| `RESEND_API_KEY` | Resend API key |
| `LEADS_EMAIL` | Where lead emails go (comma-separate several) |
| `LEADS_EMAIL_FROM` | Sender on a domain verified in Resend, e.g. `CareMesa website <leads@caremesa.com>` |
| `TWILIO_ACCOUNT_SID` | Twilio account SID |
| `TWILIO_AUTH_TOKEN` | Twilio auth token |
| `TWILIO_FROM` | Twilio number (E.164) or Messaging Service SID (`MG...`) |
| `LEADS_SMS_TO` | Owner's mobile (E.164) |
| `LEADS_DRY_RUN` | `1` to log instead of sending. Local only; never set it in production. |

### Production secrets (Wrangler)

Set each one once, from the project folder; Wrangler prompts for the value:

```bash
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put LEADS_EMAIL
npx wrangler secret put LEADS_EMAIL_FROM
npx wrangler secret put TWILIO_ACCOUNT_SID
npx wrangler secret put TWILIO_AUTH_TOKEN
npx wrangler secret put TWILIO_FROM
npx wrangler secret put LEADS_SMS_TO
```

Check them with `npx wrangler secret list`. Before the first real launch, send one test request to the owner's own inbox and phone. Then submit a request with a wrong secret to confirm the 503 path and its log line.

## Analytics

`track(event, props)` in `lib/track.ts`:

- In development it logs to the console.
- In production it dispatches a `cm:track` DOM event. A vendor adapter can listen for it once a vendor is chosen, and only after cookie consent (`hasConsent("analytics")` in `components/site/CookieBanner.tsx`).
- Props are allowlisted ids and numbers only, with no personal data.

Events:

| Event | When | Props |
|---|---|---|
| `call_click` | Any phone link | `location` (header, sticky_bar, footer, ...) |
| `request_start` | First service picked, arriving from a service page's request button, or first typing in the callback form | `source`, `service`, `form` (`callback`) |
| `request_step` | Each step of the request flow is shown | `step` (1 to 3), `source` |
| `request_submit` | A care request or callback request is accepted | `services` (`unspecified` for a callback with none), `count`, `form` |
| `caregiver_apply_submit` | A caregiver application is accepted | none |
| `scene_skip` | A "Skip this section" link before one of home's two pins | `scene` (`hero_handoff`, `services_track`) |
