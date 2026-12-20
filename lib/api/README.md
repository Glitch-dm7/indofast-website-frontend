# API services

Follow the same layering as `preventive-maintainance-frontend`:

1. Add canonical Django endpoint paths to `lib/constants/apiRoutes.ts` (include `/apis/` and trailing slashes here, never in the base URL).
2. Add backend payload/response types to `lib/types/index.ts` once the contract is confirmed.
3. Add named async functions in domain files here, such as `vehicles.ts`. Import `axiosInstance` from `@/lib/axios/axiosInstance` and `API_ROUTES` from `@/lib/constants/apiRoutes`.
4. Call the appropriate Axios method with a response type and return `response.data`. Let errors propagate to the caller; use `getApiErrorMessage` from `@/lib/utils/apiError` in the UI.
5. Components call domain functions, not Axios directly. Use Axios `params` for query parameters and pass `signal` when requests need cancellation.

The shared client uses `NEXT_PUBLIC_API_BASE_URL`, a 15-second timeout, and JSON response negotiation. Axios handles JSON request serialization and FormData boundaries automatically. There are no authentication headers, API keys, redirects, automatic retries, or response transformations. Callers retain the original Axios error and response status.

Server-rendered data deliberately uses native fetch, not the browser Axios client:

- `lib/repositories/landingPage.ts` reads `/apis/landing-page/stats/` at request
  time with `cache: "no-store"`, an 8-second timeout, JSON negotiation and no
  redirects. It validates five non-empty display strings (at most 32 characters)
  and preserves their text exactly. Missing configuration or upstream/validation
  failures return null; the milestone-only Suspense boundary renders neutral
  dashes during loading/failure without blocking unrelated homepage content.
- `app/vehicles/repository.ts` uses the centralized `/apis/vehicles/` list and
  encoded detail URL builder, with no-store fetching and request-scoped detail
  memoization. Vehicle mapping, galleries and genuine detail-404 handling remain
  separate from transport errors.
- `lib/repositories/leadership.ts` reads `/apis/about-us/leadership/` at request
  time with no-store fetching, an 8-second timeout, JSON negotiation and rejected
  redirects. `app/about/leaders.ts` validates all three group arrays, unique
  positive IDs, required display strings, absolute HTTP(S) photos, Admin-safe
  percentage crops, optional HTTPS LinkedIn URLs and biography strings. It preserves
  backend order and display text. Missing configuration or invalid/upstream data
  returns null only to the leadership-profile Suspense boundary. Empty groups
  remain in the model but hide their headings; no local people fallback is used.
- Forms still POST to Next.js `/api/contact`, `/api/join`, `/api/retrofit` and
  `/api/career`. These server-side forwarders use `API_ROUTES.ENQUIRIES` to POST
  to Django `/apis/enquiries/.../`. Do not replace the browser-facing form URLs
  with Django paths. Acceptance/reference checks and no-retry safeguards apply.

All use `NEXT_PUBLIC_API_BASE_URL` as an **origin only**, such as
`http://127.0.0.1:8001` locally or `https://indofast-staging.indofast.com` on
staging. Never append `/api/` or `/apis/`, configure per-endpoint environment
variables, or put secrets in public configuration. Restart development after
changes; Docker must be rebuilt because `NEXT_PUBLIC_*` values are embedded at
build time. Builds do not need a running Django backend.

Nginx should forward the single `/apis/` prefix to Django while leaving `/api/`
with Next.js. No individual endpoint proxy rules are needed. Legacy Django
`/api/` aliases are compatibility-only, not new frontend request targets.
