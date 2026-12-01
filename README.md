# Hotspots Beauty — Service Discovery & Booking

A service discovery and appointment booking app for Hotspots Beauty, built against the staging API.

## 1. Overview

Full customer journey:

1. **Service discovery** — browse, filter (category, price), search, and paginate.
2. **Service details** — images, price, provider, category.
3. **Appointment selection** — calendar and available time slots.
4. **Booking** — email form with idempotent submission.
5. **Confirmation** — success view, or uncertain-outcome recovery when the write result can’t be known.

## 2. Technologies

- **Next.js 16** (App Router)
- **TypeScript** (strict)
- **Tailwind CSS v4**
- **Redux Toolkit** + **RTK Query**
- **Formik** + **Yup**
- **react-icons**
- **pnpm**

## 3. Installation & local development

```bash
pnpm install
pnpm dev
```

App runs at `http://localhost:3000` (CORS-approved against staging).

```bash
pnpm build
pnpm start
pnpm lint
npx tsc --noEmit
```

Requires `NEXT_PUBLIC_API_BASE_URL=https://staging-api.hotspotsbeauty.com` in `.env`.
