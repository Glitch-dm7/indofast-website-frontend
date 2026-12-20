# Indofast Energy

Run `npm ci` and `npm run dev`. For production, run `npm run build` and `npm start`.
The homepage, About Us and vehicle pages render at request time; the partner
pages remain prerendered.

## API integration foundation

Copy `.env.example` to `.env.local` for local development and set
`NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8001` (origin only, without `/api/` or `/apis/`). Restart the
development server after changing it. Vehicles use this same base URL with the
server-only repository below; the browser-client foundation is available for future integrations.
Forms use the same-origin forwarding routes documented below.

Use domain services in `lib/api/`, route constants in `lib/constants/apiRoutes.ts`,
and shared types in `lib/types/index.ts`. See `lib/api/README.md` for the pattern.
The shared Axios instance has a 15-second timeout and rejects requests when the
base URL is missing. It adds no credentials or login redirects. Use
`getApiErrorMessage` from `lib/utils/apiError.ts` for displayable errors.

`NEXT_PUBLIC_API_BASE_URL` is public and embedded at build time. For Docker,
set it in `.env`; Compose forwards it as a build argument. Rebuild the image
after changes. In production, use an HTTPS backend URL reachable from visitors'
browsers, not `localhost` or a Docker-only hostname. The backend must allow the
website origin through CORS. Never put secrets in `NEXT_PUBLIC_*` variables.

Run `npm test` for API foundation tests (Node.js 24) and `npx tsc --noEmit` for
type checking.

## Docker deployment on a VM

Install Docker Engine with the Compose plugin on the VM, copy this project there,
and run these commands from the project root:

```bash
cp .env.example .env
# Edit .env with the VM port and shared Django origin (no API path).
docker compose -f docker-compose.production.yml up -d --build
docker compose -f docker-compose.production.yml ps
docker compose -f docker-compose.production.yml logs -f --tail=100 frontend
```

The site is available at `http://<VM-IP>:3000` by default. Change `APP_PORT` in
`.env` if needed; the container always listens on port 3000. Allow the chosen
port through the VM/cloud firewall only if direct access is intended.

Compose binds the frontend port to VM loopback. Public deployment needs the
existing reverse proxy/HTTPS setup. Use the shared API routing rule below.

Homepage statistics, About leadership, vehicles and enquiry forwarding share `NEXT_PUBLIC_API_BASE_URL`. Endpoint paths
belong in `lib/constants/apiRoutes.ts`, not environment variables. After changing
the base URL in `.env`, run
`docker compose -f docker-compose.production.yml up -d --build` to rebuild and
recreate the frontend: `NEXT_PUBLIC_*` values are embedded at build time, not
updated by runtime environment changes. Environment files are excluded from the
image and from Git.

The multi-stage image uses Node.js 24, Next.js standalone output and a non-root
runtime user. It includes public assets, restarts unless stopped, checks HTTP
health and rotates logs. Docker marks a failing healthcheck as unhealthy; it does
not automatically restart a still-running unhealthy process.

After copying updated source to the VM, rerun the `up -d --build` command above.
To stop the deployment:

```bash
docker compose -f docker-compose.production.yml down
```

## Editing the site

| Area | Source |
| --- | --- |
| Common header, partner menu, footer, back to top | app/shared/SiteShell.tsx and adjacent components |
| Font families, weights, Unicode ranges, fallback metrics | app/shared/fonts.css and public/fonts |
| Homepage | app/page.tsx and app/sections |
| About section order and SEO | app/about/page.tsx |
| About copy and layout | app/about/sections and app/about/about.css |
| Leadership people, group order, photos, crops, biographies and LinkedIn destinations | Django Admin → About Us → People (published records only) |
| Leadership response validation, cards and loading/error states | app/about/leaders.ts, app/about/sections/Leadership.tsx and lib/repositories/leadership.ts |
| Shared reference layout and text presets | app/design.css |

## API routing

Django owns the canonical **`/apis/`** prefix; Next.js owns **`/api/`**.
`lib/constants/apiRoutes.ts` contains all backend paths, including trailing
slashes. `NEXT_PUBLIC_API_BASE_URL` contains only the origin:
`http://127.0.0.1:8001` locally, or `https://indofast-staging.indofast.com` on
staging. Do not add `/api/` or `/apis/` to that environment value.

The deployment operator should configure **one** Nginx prefix rule, using the
existing Django upstream (symbolic name below), not individual endpoint rules:

```nginx
location ^~ /apis/ {
    proxy_pass http://django_upstream;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $remote_addr;
    client_max_body_size 16k;
}
```

Resolve `django_upstream` to the deployment's configured Django service. The
`proxy_pass` has no URI suffix, preserving `/apis/` upstream. Keep the existing
frontend rule for the rest of the site, including `/api/contact`, `/api/join`,
`/api/retrofit` and `/api/career`. Do not proxy all `/api/` to Django. Django's
legacy `/api/...` aliases are compatibility-only. This project does not edit
actual environment files, backend code or remote Nginx configuration.

## Homepage statistics

`lib/repositories/landingPage.ts` reads `GET /apis/landing-page/stats/` with native
server-only fetch. All five properties are required non-empty strings of at most
32 characters. They map to the existing Hero milestone labels and display exactly
as supplied: no numeric parsing, added suffixes, or HTML rendering.

The homepage remains a Server Component with explicit runtime rendering. A
milestone-only Suspense boundary shows the same layout with neutral “—” values
while loading. Missing/invalid configuration, 404, other upstream errors, timeout,
invalid JSON or invalid response fields also show dashes, never old hardcoded
figures. Other homepage sections stay available. Labels, icons, typography and
breakpoints remain in `app/sections/Hero.tsx` and the existing styles.

Requests use `cache: "no-store"`, an 8-second timeout, `Accept: application/json`
and rejected redirects. Fresh page requests see Admin edits without a rebuild or
restart; there is no live polling. Builds do not call Django. Changing the base
URL itself still requires a development restart or Docker rebuild because
`NEXT_PUBLIC_*` configuration is embedded at build time.

## About Us leadership

`lib/repositories/leadership.ts` reads anonymous `GET /apis/about-us/leadership/`
on the server using the same origin-only `NEXT_PUBLIC_API_BASE_URL`. The response
always contains arrays named `board_of_directors`, `key_portfolios` and
`heads_of_departments`. Every person has a unique positive integer `id`, required
`name`, `role`, absolute HTTP(S) `photo`, and `position`; `bio` and `linkedin` are
strings that may be empty. Crops match Admin validation: `center` or two
percentages from 0 to 100 (up to four decimal places). LinkedIn destinations must
use HTTPS on `linkedin.com` or `www.linkedin.com`, without credentials or a
nonstandard port. All display content is rendered as escaped text, never HTML.

Only published people are returned, and the backend's group ordering is
authoritative. Cards use stable database IDs, not names. Add/edit/delete,
publication, group assignment, portrait upload/crop and order are managed in
Django Admin; no frontend file changes or rebuild are needed for content edits.
Leadership portraits live only in Django's external media storage; unused local
portrait copies have been removed. Neither repository bundles these image files,
and the frontend has no static-portrait fallback. Initial deployments transfer
portraits separately as described in the backend's `docs/about-us.md`.

Leadership photo URLs now use `/media/about-us/`. On the shared staging hostname,
serve only that prefix from `/home/azureadmin8/indofast-staging-images/about-us/`.
Keep the existing vehicle-gallery alias and leave all other `/media/` paths with
Next.js: they include hero videos, icons and artwork. Do not add a catch-all
`/media/` alias. The backend's independent `ABOUT_US_IMAGE_DIR` bind mount does
not change the existing vehicle directory. No frontend adapter change is needed
because cards use the API's absolute photo URLs.

About remains a Server Component with explicit runtime rendering. Only the
leadership profiles wait behind Suspense; the existing About copy and headings
stream independently. Accessible skeleton grids reserve the existing 4/3/9-card
layout while loading (actual counts always come from the API). Empty groups hide
their headings. All-empty results show a neutral coming-soon message; missing
configuration, network errors, 404, invalid JSON or invalid records show a neutral
unavailable message, never stale people. Card styling, hover, touch, keyboard and
Escape behavior are unchanged.

Requests use `cache: "no-store"`, an 8-second timeout, JSON negotiation and
rejected redirects. Builds do not contact Django, and browser CORS access is not
needed for the leadership request. The shared origin must be reachable by the
Next.js server; returned portrait URLs must be browser-reachable and HTTPS when
the website uses HTTPS. The frontend does not rewrite media URLs. Use the existing
single `/apis/` reverse-proxy rule. Base-URL changes still require a development
restart or Docker rebuild; there are no new environment variables or secrets.

`npm test` covers mocked parsing, transport and section markup without a live
backend. Check the leadership cards and biography interactions manually at the
existing desktop/tablet/mobile breakpoints before rollout.

## Motion

| Effect | Trigger and settings | Implementation |
| --- | --- | --- |
| Heading spring | Scroll in either direction across viewport midpoint. Offset 73px, mass 1, stiffness 500, damping 60. About uses data-motion="heading-spring" on Values and Leadership. | app/motion/scrollEffects.ts |
| Leadership biography | Hover on desktop, tap on mobile, keyboard toggle and Escape. 400ms transition approximates the original spring. | app/about/LeaderCard.tsx and LeaderCard.module.css |
| Partner menu | Pointer entry, click or keyboard. Escape closes it. | app/motion/navigation.ts and app/styles.css |
| Smooth scrolling and video playback | Lenis scrolling, visible videos play on the homepage. | app/motion/mountSiteMotion.ts |
| Benefit columns and swap progress | Scroll-relative translation. | app/motion/scrollEffects.ts |
| Testimonial and partner rows | Loop at 30px/s. Partner rows slow on hover. | app/motion/tickers.ts |
| Feature videos and accordion | Desktop selection or mobile expansion. | app/motion/differences.ts |

Review the desktop layout from 1200px, tablet from 810px and mobile below 810px. Enable reduced motion to check static headings and immediate biography expansion.

## Partners

PartnerPage.tsx owns the shared hero, tabs, introduction, benefits and testimonials. Setup.tsx renders the onboarding videos for Fleet and Franchise. Each route owns its page composition and content.json. Edit partners.css for layout at the 810 and 1200 px breakpoints. Join opens the local /join route.

| Motion label | Implementation |
| --- | --- |
| benefits-carousel, gallery-carousel | PartnerCarousel.tsx uses a spring with stiffness 200 and damping 40. Desktop benefits advance every 2500 ms. Mobile benefits and the photo gallery advance every 1500 ms. |
| rider-quotes, fleet-logos | app/motion/tickers.ts |
| heading-spring | app/motion/scrollEffects.ts |
| setup-video | app/motion/mountSiteMotion.ts manages viewport playback |
| impact-count | franchise/Counter.tsx |
| estimate-bar | franchise/Calculator.tsx and partners.css |

The calculator reads a snapshot of the published estimates in franchise/rates.json by space type, QIS count and city. Update these values when the business updates its assumptions.

Check partner page layout, navigation and animations manually on desktop and mobile.

## Vehicles

The catalogue and details are runtime server pages. Set the shared
`NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8001` in `.env.local` for local Next.js
development (backend origin only, without `/api/` or `/apis/`). Restart Next.js after env
changes. `app/vehicles/repository.ts` uses centralized constants for `GET /apis/vehicles/`
and `GET /apis/vehicles/{slug}/` (encoding the slug), with trailing slashes, `cache: "no-store"` and
a 10-second timeout. There is no Axios, browser API request, proxy, authentication
or fixture fallback in this path. Builds do not contact the backend.

`api.ts` validates the JSON contract and maps it into the explicit types in
`model.ts`. `categories.ts` owns the frontend's labels, icons and tab order.
Catalogue order and wrapped previous/next references come from Django. The
detail endpoint is memoized within each server request for metadata and page
rendering, not across requests. Newly published slugs work without rebuilding;
unpublished slugs return 404 on subsequent requests. Only an actual detail API
404 triggers the not-found page. Configuration, network, upstream and validation
failures show a retryable error, never an empty catalogue.

Cards use Django's authoritative `cover_url`, including its first-gallery-image
fallback when all explicit `is_cover` flags are false. Gallery order and alt text
are preserved. An empty gallery uses the cover if available; otherwise a
non-interactive placeholder replaces it. Null names display “Model not specified”.
Range bounds display a single value, an en-dash range, or a dash for unknown
metrics. Category navigation/history, category-aware back links, gallery scrolling
and the keyboard/zoom/swipe photo viewer remain unchanged. Both routes retain
`noindex` until production data is approved.

### Vehicle deployment

Set `NEXT_PUBLIC_API_BASE_URL` in production `.env`; Compose passes it as a
**build argument**. Run `docker compose -f docker-compose.production.yml up -d --build`
after changing it. The URL is embedded in the build, even though vehicle requests
run only on the server. **Container localhost is the frontend container,
not the backend host.** Use a reachable backend service hostname on a shared Docker
network, a host gateway configured by your deployment, or a reachable backend URL.
For example, `http://backend:8001` works only when that DNS name/service is
configured on a network both containers share. No Docker network is assumed or
created here.

Image URLs returned by Django must be reachable by visitors' browsers (and HTTPS
when the website uses HTTPS). A Docker-only media hostname or `127.0.0.1` will not
work for visitors. Configure Django's public media origin correctly; the frontend
does not rewrite media URLs. Server-to-server catalogue requests do not require
browser CORS access. The shared `NEXT_PUBLIC_API_BASE_URL` is public configuration,
not a secret; a browser client using it also needs a browser-accessible origin.

Only published vehicles are exposed. An empty live catalogue is expected while
all database records are drafts; this integration does not publish or mutate them.

| Motion label | Source and behavior |
| --- | --- |
| category-select | Catalog.tsx centers the selected pill on the horizontal rail and syncs the category query with history. |
| category-results | vehicles.css fades in filtered cards. |
| card-zoom | vehicles.css scales the image to 1.1 on hover. |
| photo-scroll | Gallery.tsx supports touch and horizontal trackpad scroll, arrow keys and CSS snap points. Circular links navigate between models. |

Run `npm test` for validation/mapping and repository tests. Check visual layout,
category history/keyboard navigation, gallery/viewer controls and retry behaviour
manually on desktop and mobile. Do not publish database records just for testing.

## Contact Us

/contactus prerenders the support channels and both office addresses. ContactPage.tsx owns these details and the lazy iframe pointing to the same external swap-point finder as the original page. The finder needs an internet connection. Its location control depends on browser permission. The external link opens the same finder in its own tab. Verify the WhatsApp destination with the support team before launch. The form and embed fit within the mobile panel.

ContactForm.tsx owns field errors, focus, duplicate submission prevention and delivery feedback. The enquiry-submit and enquiry-status labels correspond to the button and status animations in contact.css, which respects reduced motion. The shared shell owns navigation and back-to-top behavior.

POST /api/contact validates email, phone and optional message using enquiry.ts,
then forwards only those fields to Django. A valid HTTP 201 acceptance displays
the submission reference and resets the form. Failure keeps the draft and shows
safe validation, rate-limit or service feedback. The standalone preview validates
locally without sending anything. See enquiry deployment below.

Manually check contact form validation, delivery feedback and the finder on desktop and mobile. Use an approved test intake when checking delivery.

## Retrofit

The /retrofit route prerenders the page from app/retrofit/content.json. Benefits use the shared spring carousel, with a 2.5-second desktop interval, 1.5-second mobile interval and desktop progress dots. The hero and three step videos loop in view, pause offscreen and use posters for reduced motion. The process timeline follows scroll progress. The rider quotes use the shared continuous ticker.

The Join Us link scrolls to the enquiry form. Switching between two and three wheels keeps the entered details. POST /api/retrofit forwards to the Retrofit path in API_ROUTES using the shared backend base URL. The preview validates locally. Check form interactions and delivery feedback manually using an approved test intake.

## Join Us

The /join route supports Individuals, Fleet and Franchise enquiries. Edit fields, OEM lists, options and validation in app/join/fields.ts. Each partner type keeps its own draft when switching tabs. Switching vehicle type clears the OEM selection. The partner-form animation and tab transitions respect reduced motion.

POST /api/join sends only the selected partner type's applicable fields. Confirmed
acceptance displays the reference and resets only that partner's form. Optional
city/count fields and zero counts are preserved; Franchise business type is
required even when businessOwner is No. Failure preserves the draft. Check tab
switching, validation and feedback manually; live submissions need approval.

## Career

The /career route uses the shared heading spring and responsive workplace artwork. Open positions lead to the company LinkedIn page. The careers enquiry requires a name and email, with optional phone and message fields. POST /api/career forwards to the Career path in API_ROUTES using the shared backend base URL. Check navigation, responsive layout, motion preferences and delivery feedback manually using an approved test intake.

## Enquiry deployment and verification

All four forms retain this flow: browser → same-origin Next.js API route → Django.
Use the same `NEXT_PUBLIC_API_BASE_URL` as vehicles and the API client. Set only
the Django **origin** (no endpoint path) in `.env.local` for development or
production `.env` for Compose, for example:

```dotenv
NEXT_PUBLIC_API_BASE_URL=https://indofast-staging.indofast.com
```

`API_ROUTES.ENQUIRIES` in `lib/constants/apiRoutes.ts` owns `SUBMIT_CONTACT`,
`SUBMIT_JOIN`, `SUBMIT_RETROFIT` and `SUBMIT_CAREER`, including `/apis/enquiries/`
and trailing slashes. There are no per-form endpoint environment variables.
Restart local Next.js after changes; for Docker run
`docker compose -f docker-compose.production.yml up -d --build`. The public base
URL is embedded at build time even though forwarding stays server-side. Never
put email/Graph credentials or secrets in it.

Enquiries require HTTPS except for local HTTP origins (`localhost`, `127.0.0.1`
or `[::1]`), such as `http://127.0.0.1:8001` during development. Missing or invalid
base configuration returns HTTP 503 and preserves the draft. Builds do not call
the backend or submit enquiries. Do not use a Next.js forwarding route as the
base URL; the origin must reach Django at the configured constant paths.

**Use the single Nginx `/apis/` rule described above** for statistics, vehicles
and enquiries. Keep `/api/contact`, `/api/join`, `/api/retrofit` and `/api/career`
with Next.js. The deployment operator must verify this split to avoid
misrouting/forwarding loops; no remote configuration is changed here.

Forwarders send JSON only: no browser cookies, authorization headers or personal
data in logs. They enforce the 16 KB limit, an 8-second upstream timeout and no
automatic retries. Only Django HTTP 201 with `accepted: true` and a valid matching
reference confirms success; the Next.js response preserves both status and reference.
Validation fields are mapped to safe local messages, and HTTP 429 retains a valid
`Retry-After`. Raw upstream errors are never exposed. The browser uses a 12-second
timeout and keeps drafts on failure; an uncertain request may already have saved
a record, so users should contact support before resubmitting, not blindly retry.

Success means **saved in Django**, not email sent. Empty recipients or disabled
backend email notifications do not invalidate acceptance. The frontend never promises
an acknowledgement email. Retrofit collects five document confirmations, not uploads,
and requires a complete manufacture date that is not in the future.

Run `npm test` for mocked route, validation and submission-contract tests, and
`npm run build` / `npx tsc --noEmit` for compilation checks. No automated check
should submit to a live Django endpoint. Check tab drafts, keyboard focus,
responsive layout and animations manually. Obtain approval before any live test
submission, which creates a database record and may trigger backend notifications.
Configure public-route abuse controls at Nginx/ingress before rollout; forwarded
requests share the Next.js server's origin for the backend throttle.
