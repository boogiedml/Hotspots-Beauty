# Hotspots Beauty — Service Discovery & Booking

A service discovery and appointment booking application for Hotspots Beauty, built against the
staging Hotspots Beauty API. Customers can browse beauty and wellness services, filter and
search, view service details, pick an available date and time, and book an appointment with
careful handling of slow networks, failures, and uncertain outcomes.

## 1. Overview

This app implements the full customer journey:

1. **Service discovery** — browse, filter (category, price), search, and paginate services.
2. **Service details** — images, price, provider, category.
3. **Appointment selection** — a month calendar (available / fully booked / closed) and an
   available time-slot picker.
4. **Booking** — an email-only booking form with a disciplined idempotency strategy.
5. **Confirmation** — a clear success view, or an explicit "uncertain outcome" recovery view
   when the result of a booking write genuinely can't be known.

All data comes from the live staging API — there is no mock/fake data in the production code
path.

## 2. Technologies

- **Next.js 16** (App Router, Turbopack)
- **TypeScript** (strict mode, no `any`)
- **Tailwind CSS v4** (CSS-first `@theme` tokens, no `tailwind.config.js`)
- **Redux Toolkit** + **RTK Query** (`createApi`/`fetchBaseQuery`) for all server state
- **Formik** (`useFormik`) + **Yup** for the booking form
- **react-icons** for iconography
- **pnpm** as the package manager

No competing data-fetching or state library (React Query, SWR, Zustand, etc.) is used.

## 3. Installation & local development

```bash
pnpm install
pnpm dev
```

The app runs at `http://localhost:3000` — this origin is pre-approved for CORS access against
the staging API.

Other scripts:

```bash
pnpm build   # production build
pnpm start   # run the production build
pnpm lint    # ESLint
npx tsc --noEmit   # strict type-check
```

## 4. Environment configuration

`.env` (already present):

```
NEXT_PUBLIC_API_BASE_URL=https://staging-api.hotspotsbeauty.com
```

All API calls are built from this base URL via a single RTK Query `fetchBaseQuery` instance —
there are no hardcoded API hosts elsewhere in the codebase.

## 5. Architecture

```
app/
  page.tsx                        Discovery page (Server Component shell + Suspense)
  services/[id]/page.tsx          Service details (awaits route param, passes to client view)
  services/[id]/book/page.tsx     Booking wizard route
  providers.tsx                   "use client" Redux <Provider> wrapper
  layout.tsx, globals.css         Root shell, fonts, design tokens

lib/
  types/api.ts                    DTOs mirrored 1:1 from the OpenAPI spec
  redux/
    store.ts, hooks.ts            configureStore + typed hooks (per-tab store instance)
    api/baseApi.ts                createApi + fetchBaseQuery + retry wrapper
    api/{services,categories,providers,booking}Api.ts   injectEndpoints per domain
    slices/bookingDraftSlice.ts   the one genuine client-state slice (the in-progress booking)
  hooks/
    useServiceDiscoveryFilters.ts URL-driven discovery filters
    useBookingSubmission.ts       booking submit + client timeout + outcome classification
  utils/
    currency.ts, datetime.ts, apiError.ts, idempotency.ts, cn.ts
  validation/bookingSchema.ts     Yup schema (mirrors the API's own email pattern)

components/
  ui/            Button, Badge, Skeleton, EmptyState, ErrorState — shared primitives
  layout/        Header, Footer
  services/      Discovery grid, filters, pagination, service card
  service-details/   Gallery, provider info card, detail view
  booking/       Calendar, slot picker, summary, form, status panel, wizard orchestrator
```

**Why pages are thin Server Components**: every page just awaits its route params (if any) and
renders one client component inside a `<Suspense>` boundary. All real logic lives in
`components/*` and `lib/*` — page files never grow into "giant page components."

**Why filters live in the URL, not Redux**: discovery filters (`category`, `minPrice`,
`maxPrice`, `q`, `page`) are page-local, shareable/bookmarkable state — exactly what `useState`
+ the URL is for. Redux Toolkit is used only for state that's genuinely shared across the app:
the in-progress booking attempt (`bookingDraftSlice`). Everything else server-derived lives in
the RTK Query cache, never duplicated into a slice.

## 6. API integration

All endpoints and payload shapes come from the supplied OpenAPI spec (`hsb-api.json`), cross-
checked against live responses from the staging API during implementation. No endpoint, field,
or capability was invented.

| Purpose | Endpoint |
|---|---|
| List services | `POST /api/v1/fe/hiring/services/list` |
| Service detail | `GET /api/v1/fe/hiring/services/{id}` |
| List categories | `POST /api/v1/fe/hiring/services-categories/list` |
| List providers | `POST /api/v1/fe/hiring/providers/list` |
| Provider detail | `GET /api/v1/fe/hiring/providers/{id}` |
| Availability calendar | `POST /api/v1/fe/hiring/providers/{providerId}/availability-calendar` |
| Available slots | `POST /api/v1/fe/hiring/providers/{providerId}/available-slots` |
| Create booking | `POST /api/v1/fe/hiring/providers/{providerId}/bookings` |

RTK Query endpoints are defined with `createApi`/`injectEndpoints`, domain-separated into
`servicesApi`, `categoriesApi`, `providersApi`, and `bookingApi`, all sharing one `baseApi`
instance (one cache, one reducer). Cache tags (`Service`, `Category`, `Provider`) are applied
per list/detail so cache invalidation is scoped correctly. Calendar and slot queries use
**lazy queries** (`useLazy...Query`) so they only fire after a provider/service/date is known —
never speculatively.

### A note on two spec-vs-reality discrepancies found during implementation

- **`available-slots` returns time-only strings** (e.g. `"13:30"`), not full ISO datetimes as
  the task brief described. See the timezone section below for how this is handled.
- **`services/list` items do not include a `category`** field (only `services/{id}` detail
  does). This means a service card on the discovery grid cannot show its category without
  either inventing data or making one extra request per card (an N+1 pattern explicitly
  discouraged by the brief). Category is shown as filter context and fully on the service
  detail page; it's intentionally omitted from list cards. This is a deliberate, spec-driven
  trade-off, not an oversight.

## 7. Timezone handling (read this before judging any date/time code)

This was the most important ambiguity in the spec, and it's handled explicitly rather than
assumed:

- The availability calendar returns plain dates (`"2026-12-01"`) and the slots endpoint returns
  plain times (`"13:30"`) — **neither carries a timezone or offset**, and no timezone field
  exists anywhere in the API (not on the provider, not on the service).
- However, `BookInterviewRequestDto.startsAt` (the booking request field) **requires** an
  offset-bearing datetime (`Z` or `±HH:MM`), and `InterviewBookingResponseDto.startsAt` (the
  booking response field) **only ever** returns one with a `Z` suffix.
- Conclusion: the API's own canonical representation is **UTC**. `date` + slot `start`/`end`
  together represent a UTC instant. The app builds `startsAt` as
  `` `${date}T${start}:00.000Z` `` and never reinterprets it.
- For **display**, that UTC instant is converted into the viewer's own browser timezone (the
  normal, expected behaviour for a consumer booking product — like Calendly) using
  `Intl.DateTimeFormat`, but **the explicit timezone abbreviation is always shown next to the
  time** (slot picker, booking summary, confirmation) so nothing is a silent assumption. The
  app never assumes the browser's timezone is the provider's timezone — it only ever displays
  a known UTC instant, labelled with whichever zone it's being shown in.
- Plain calendar dates (the month grid, and date labels in summaries) are formatted with an
  explicit `timeZone: "UTC"` so a Y-M-D value always renders as that same day regardless of the
  viewer's offset (naively formatting a UTC-midnight `Date` in the browser's local zone would
  roll the day back for anyone west of UTC — this was caught and fixed during implementation).

## 8. Booking & idempotency strategy

- An idempotency key (`crypto.randomUUID()`) is generated once, when the customer reaches the
  booking form for a specific service + date + time. It is stored in `bookingDraftSlice` and in
  `localStorage`.
- The **same** key is reused for every retry of that exact attempt (network failure, timeout,
  explicit "try again" click). A **new** key is only generated when the customer picks a
  different date/time/service — i.e. a materially different booking.
- Submission disables the button immediately (no double-submit) and applies a client-side
  15-second timeout via the RTK Query mutation's own `AbortController` (`request.abort()`).
- Outcome classification (`lib/utils/apiError.ts`):
  - **201** → success, shows the confirmation with the booking reference.
  - **409** → "that time may no longer be available" — explicit, friendly, points back to
    slot selection.
  - **400** (validation) → shown as a definitive, recoverable error (nothing was written).
  - **Network error / client timeout / 5xx / unrecognized response** → treated as an
    **uncertain outcome**, never as "failed." The UI explicitly explains this, preserves every
    booking detail, and offers a "check / retry" action that reuses the exact same idempotency
    key and payload — never guesses, never silently retries with a new key.
- A full page reload mid-submission is handled too: the persisted draft is rehydrated from
  `localStorage`, and a `status: "submitting"` snapshot is treated as `"uncertain"` on load
  (we genuinely don't know what happened while the tab was gone), rather than being lost or
  shown as a false success/failure.

## 9. Error handling & reliability

- **Read endpoints** (services/categories/providers/calendar/slots) go through a shared
  `retry()`-wrapped base query that retries network errors, timeouts, and 5xx responses with
  backoff (capped at 2 retries) — this absorbs "slow API" / "temporary server error" scenarios
  transparently. Client errors (4xx) are never retried.
  - **The booking mutation explicitly opts out** of this retry wrapper
    (`extraOptions: { maxRetries: 0 }`) — a write must never be silently retried by generic
    infrastructure; retries there are only ever a deliberate, explicit user action.
- Every error is passed through `toFriendlyError()`, which maps RTK Query's error shapes
  (`FETCH_ERROR`, `TIMEOUT_ERROR`, `PARSING_ERROR`, HTTP status, `AbortError`) to short,
  customer-safe copy. Raw technical messages, stack traces, and API error codes are never
  rendered to the user.
- Stale responses from rapidly-changing filters/dates are a non-issue by construction: RTK
  Query keys each cache entry by its exact argument serialization, and the UI always reads the
  hook tied to the current arguments — a slow, superseded request simply never becomes the
  active `data` the component reads.
- Every data-fetching component has an explicit loading (skeleton), empty, and error state with
  a retry action where recoverable (see `components/ui/{Skeleton,EmptyState,ErrorState}.tsx`).

## 10. Accessibility

- Semantic landmarks (`header`, `main`, `footer`, one `h1` per page) and a "skip to main
  content" link.
- All interactive controls are native `button`/`input`/`a` elements — no custom
  keyboard-trap widgets.
- Calendar days and time slots use `aria-pressed`/`disabled` plus a full text `aria-label`
  (e.g. *"December 5, closed"*) — availability is **never communicated by colour alone**: closed
  and fully-booked days also carry a text label (`Closed` / `Full`) and a strikethrough, and the
  legend is text-based.
- Form fields have associated `<label>`s, `aria-invalid`, `aria-describedby`, and `role="alert"`
  validation messages.
- Visible focus rings (`:focus-visible`) are defined globally and never removed.
- All images have meaningful `alt` text (service/provider name); decorative thumbnail duplicates
  use `alt=""` since the parent control already has a descriptive `aria-label`.
- Live regions (`aria-live="polite"`, `role="status"`) announce result counts, month changes, and
  booking-submission progress without being disruptive.

## 11. Responsive design

Mobile-first layouts throughout (`grid-cols-1` → `sm:`/`lg:`/`xl:` breakpoints for the service
grid, stacked → side-by-side for filters and the service detail/gallery layout). Verified at
mobile (390px), tablet, and desktop widths.

## 12. Assumptions & technical decisions

- **No OpenAPI spec file existed in the project initially.** Before it was supplied, real
  request/response shapes were verified by querying the live staging endpoints directly
  (read-only `list`/`get`/calendar/slots calls, plus deliberately invalid bodies to observe
  error shapes — no booking was created during that exploration). Once the spec file (
  `hsb-api.json`) was provided, it was reconciled against those live observations; the two
  matched with the two discrepancies noted in section 6.
- **Currency**: prices are integers in minor units (e.g. `1800000` → ₦18,000). The API has no
  currency field; NGN/₦ formatting is an explicit, documented assumption based on the amounts
  being plausible Naira salon prices (and the brand being Nigerian).
- **`quantity` is always `1`**: the spec constrains `items` to exactly one entry with `quantity`
  fixed to the enum `[1]`. The booking flow is therefore always single-service, qty 1 — no
  quantity selector was built, since the API has no concept of one.
- **Client-side name search** only filters the services already loaded on the current page
  (the API has no text-search parameter and pagination is server-driven — fetching the entire
  catalogue to search globally would be both wasteful and outside the documented API surface).
  This is called out in the UI copy ("X of Y services on this page match...") rather than left
  implicit.
- **`cacheComponents`/`partialPrefetching`** (experimental Next.js flags enabled by the initial
  scaffold) were disabled in `next.config.ts`. They conflict with idiomatic client-side Redux
  Toolkit setup — specifically, they flag RTK's internal non-deterministic values
  (`nanoid`/`Math.random`) during static prerendering of the `<Provider>` tree, and separately
  flagged a `new Date()` call in the footer. This app is a fully client-driven RTK Query
  experience with no server-cached data, so the feature provided no benefit; removing it was
  the correct fix rather than working around a symptom.
- **Booking creation was not exercised against the live staging API during this session** (it
  would write real records to a shared environment) — the user declined that live write when
  asked. The booking mutation, idempotency lifecycle, and outcome classification were instead
  verified via the 400-validation path (confirmed live) and thorough code/manual review against
  the documented 201/409 contracts.

## 13. Trade-offs

- No separate confirmation *route* exists (e.g. `/bookings/[id]`) — the spec has no
  booking-lookup endpoint, so a confirmation page that could be reloaded/shared would have
  nothing to re-fetch from. Confirmation is rendered in place at the end of the booking wizard
  and is recoverable via the persisted draft, but isn't a durable, linkable URL.
- Provider "availability" data returned by `GET /providers/{id}` is an array of empty
  placeholder objects in staging (a backend quirk observed live) and isn't used for anything —
  the provider card only shows name and the categories they offer.
- The booking wizard keeps step/selection state locally (not in Redux) until the customer
  reaches the email form, to avoid dispatching on every transient date/slot click; only a
  confirmed date+time selection becomes part of the persisted, recoverable booking draft.

## 14. Possible future improvements

- Add integration/E2E tests (e.g. Playwright) covering the full booking journey and the
  documented failure scenarios.
- Add a small "resume your booking" banner on the homepage/header when a recoverable draft
  exists for a different service than the one currently being viewed (today, recovery only
  surfaces automatically when returning to the *same* service's booking page).
- Server-side rendering of the first page of services for faster first paint / SEO, with RTK
  Query hydration — currently the discovery page is fully client-rendered for architectural
  simplicity given the RTK Query-first requirement.
- A proper multi-service / quantity model if the API ever supports it (today it's deliberately
  out of scope, since the spec hard-codes `quantity: 1` and a single-item array).
