# MedBook — web app

The website for **MedBook**, a platform where dialysis patients find and book verified clinics while they travel. Patients search and book; clinic owners manage their clinic, bookings and commission invoices. The API and admin panel live in the separate Django project (`alrahman87_django`).

Built with React 19, TypeScript, Vite, Tailwind CSS 4, TanStack Query, Zustand and i18next.

## Features

**For patients**
- Search clinics by city or location, with filters, a map (Leaflet) and clinic detail pages: photos, treatments and prices, facilities, insurance, accepted patients, opening times and reviews.
- Book dialysis sessions in a three-step form: treatment dates and shifts, patient and medical details, medical report upload and consent.
- **My account:** profile, bookings (requested, accepted, completed, cancelled), cancel with a reason, review a clinic after a completed booking, settings.
- Sign up with email and verification code, password reset, or Google Sign-In.

**For clinic owners** (`/clinic-dashboard`, clinic owners only)
- Register a clinic (`/list-your-clinic`) and edit its profile, photos, services and prices; changes go to the admin for approval.
- Availability: weekly schedule, shifts, capacity and blackout dates.
- Booking requests: accept, decline or cancel (with a reason), view the patient's medical report.
- **Commission & Billing:** commission overview, weekly invoices, invoice PDF, Pay now through Stripe, payment history, and a warning banner during the grace period or when suspended.

**Content and site-wide**
- Home page, about, contact, blog, FAQ, and a Resources menu whose pages come from the admin (`/:slug`).
- Nine languages: English, Bengali, Chinese (Simplified), French, Hindi, Indonesian, Russian, Spanish and Urdu (right-to-left). Texts edited in the admin are also served in the visitor's language.
- Responsive layout, loading and error states, and a not-found page.

## Requirements

- Node.js 20.19 or newer (22 recommended)
- The Django API running locally or on a server

## Getting started

```bash
npm ci
cp .env.example .env    # then fill it in, see below
npm run dev             # http://localhost:5173
```

### Environment variables (`.env`)

| Variable | What it is |
|---|---|
| `VITE_API_BASE_URL` | API base URL. Use `/api` in development (Vite proxies it), or the full URL such as `https://api.example.com/api`. |
| `API_PROXY_TARGET` | Development only: where `npm run dev` sends `/api`, e.g. `http://127.0.0.1:8000` for a local Django. |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth **web** client ID. Must equal the backend's `GOOGLE_OAUTH_AUD_ID`; add the site's origin to "Authorized JavaScript origins" in Google Cloud. |

`.env` files are ignored by git; only `.env.example` is committed.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type check and production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |
| `npm run check:i18n` | Check that every language file has every text |

## Project structure

```
src/
  Page/         one folder per page (home, allClinics, ClinicDetails, booking,
                clinicDashboard, userAccount, auth, blog, resources, ...)
  components/   shared components (common/ui, layout parts, ProtectedRoute)
  layout/       site layout (Navbar, Footer)
  routes/       Router.tsx: all routes
  lib/          API clients (apiClient, clinicApi, bookingApi, billingApi, ...) and helpers
  store/        Zustand store (authStore)
  i18n/         i18next setup and locales/*.json
```

## Translations

Every visible text lives in `src/i18n/locales/<code>.json`. When you add or change a text, add it to **all** language files and run `npm run check:i18n`.

## Deployment

```bash
git pull
npm ci
npm run build
```

Serve `dist/` as a static site and send unknown paths to `index.html` (single-page app). Set `VITE_*` variables before building; they are built into the files.
