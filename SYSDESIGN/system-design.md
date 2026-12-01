# TAHAK — System Design Document

**Version:** 1.0  
**Date:** October 30, 2026  
**Author:** System Administrator  
**Project:** TAHAK (Tahanan sa Kalikasan) — Wellness Tourism Web Application  

---

## 1. Overview

TAHAK is a single-page application (SPA) built for a wellness-focused tour operator based in Sta. Lucia, Quezon, Philippines. The platform serves two distinct user roles: **tourists** (public-facing experience) and **administrators** (internal management portal). The app is deployed on **Vercel** and backed by **Supabase** as the authentication and data provider.

---

## 2. Technology Stack

| Layer | Technology | Version / Notes |
|---|---|---|
| Frontend Framework | React | ^19.2.0 |
| Build Tool | Vite | ^7.3.1 |
| Styling | Tailwind CSS (via Vite plugin) | ^4.1.18 |
| Routing | React Router DOM | ^7.13.0 |
| Backend / Auth / Database | Supabase (`@supabase/supabase-js`) | ^2.100.0 |
| Serverless API | Vercel Serverless Functions (`api/bookings.js`) | Booking validation, persistence, and seed operations |
| Rate limiting | `@upstash/ratelimit`, `@upstash/redis` | Sliding-window limiter; local in-memory fallback |
| Tests | Vitest + Testing Library | `npm test` runs the full suite |
| Charts | Recharts | ^3.8.1 |
| Icons | Lucide React | ^1.7.0 |
| Animations | Animate.css | ^4.1.1 |
| Deployment | Vercel | Static SPA and serverless API |
| Linting | ESLint (react-hooks, react-refresh) | ^9.39.1 |

---
## 3. Architecture

### 3.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                         │
│                                                                 │
│   React 19 SPA (Vite)                                           │
│   ┌──────────────┐   ┌──────────────┐   ┌──────────────────┐   │
│   │  Tourist UI  │   │   Admin UI   │   │  Global Contexts  │  │
│   │  (Public)    │   │  (/admin/*)  │   │  DataContext      │  │
│   └──────────────┘   └──────────────┘   │  LanguageContext  │  │
│                                         └──────────────────┘   │
│                    React Router DOM                             │
│                  (createBrowserRouter)                          │
└───────────────────────────┬─────────────────────────────────────┘
                            │  HTTPS
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                        SUPABASE (BaaS)                          │
│                                                                 │
│   ┌─────────────────┐         ┌──────────────────────────────┐  │
│   │  Auth Service   │         │    PostgreSQL Database       │  │
│   │  (email/pass)   │         │    (users, bookings, etc.)   │  │
│   └─────────────────┘         └──────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                      VERCEL (Hosting)                           │
│   Static asset CDN + SPA rewrite rule (`/*` → `/index.html`)   │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 Application Bootstrap

`main.jsx` is the entry point. On load it:
1. Renders a `<LoadingScreen>` for 2 seconds to simulate initialization.
2. Wraps the entire app in `<DataProvider>` then `<LanguageProvider>`.
3. Mounts a `<RouterProvider>` with `createBrowserRouter`.
4. A root `<Layout>` component injects `<MockGoogleAd>` and `<SupportChatbot>` on all non-admin routes.

---

## 4. Routing Structure

All routes live under a single root path (`/`) handled by the `Layout` component.

```text
/                     → LandingPage
/landing              → LandingPage
/home-classic         → Home
/our-story            → OurStory
/packages             → Packages
/create               → Create
/partners             → Partners
/faqs                 → FAQs
/booking              → Booking → POST /api/bookings
/privacy-policy       → PrivacyPolicy
/profile              → Profile (authenticated user; redirects to /access when signed out)
/access               → LoginRegister

/admin                → AdminLayout, protected by <ProtectedRoute requiredRole="admin">
  /admin/             → Dashboard
  /admin/packages     → ManagePackages
  /admin/activities   → ManageActivities
  /admin/bookings     → BookingDesk
  /admin/users        → placeholder
  /admin/settings     → placeholder
```

`ProtectedRoute` checks the Supabase session and the authoritative `user_roles` table for the required role. Admin pages remain inside `AdminLayout`; `MockGoogleAd` and `SupportChatbot` are omitted from all `/admin/*` routes.

---
## 5. Authentication

Authentication is handled by **Supabase Auth** (email/password strategy).

### 5.1 Sign-Up Flow
1. User submits email, password, and full name via `AccessForm`.
2. Client calls `supabase.auth.signUp()` with `full_name` stored in `user_metadata`.
3. On success, user is redirected to `/` (Home).

### 5.2 Sign-In Flow
1. Client calls `supabase.auth.signInWithPassword()`.
2. On success, user is redirected to `/`.

### 5.3 Admin Access

Admin sign-in uses Supabase Auth. After authentication, `AccessForm.jsx` checks for an `admin` row in `user_roles` and uses role metadata only as an initial fallback for routing. The `/admin/*` route is wrapped by `ProtectedRoute` which checks the session and queries `user_roles`; database RLS policies and `public.is_admin()` remain the authorization boundary for protected database operations. `Header.jsx` listens for auth changes and shows signed-in visitors an avatar menu with Profile, Book a Tour, and Sign Out actions.
### 5.4 Supabase Client Configuration
Located at `src/supaBaseClient.js`. Reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from environment variables (`.env`).

---

## 6. State Management

The app uses React's built-in Context API. There is no external state management library (no Redux, Zustand, etc.).

### 6.1 DataContext (`src/contexts/DataContext.jsx`)
- **Scope:** Global
- **Manages:** `packages` and `activities` arrays.
- **Initial state and fallback:** Synchronously hydrates from `localStorage` or canonical defaults so the first render works immediately and offline. `tahak_packages` and `tahak_activities` remain the local cache keys.
- **Live refresh:** On mount, fetches active packages and activities in parallel from Supabase. Successful rows replace context state and refresh localStorage; errors retain the current cache/default values.
- **Admin writes:** `ManagePackages.jsx` and `ManageActivities.jsx` perform CRUD directly against Supabase and call the context setters after successful mutations so the tourist-facing cache stays in sync.
- **Consumers:** `Packages.jsx`, `Create.jsx`, `ManagePackages.jsx`, and `ManageActivities.jsx`.
### 6.2 LanguageContext (`src/contexts/LanguageContext.jsx`)
- **Scope:** Global
- **Manages:** `language` (default: `'EN'`), `t` (memoized translation object)
- **Source:** Translation strings live in `src/contexts/translations.js`
- **Consumers:** Any component using `useLanguage()` hook

---

## 7. Component Inventory

### 7.1 Shared / Global Components (`src/components/`)

| Component         | Purpose                                                             |
|-------------------|---------------------------------------------------------------------|
| `Header.jsx`      | Site-wide navigation bar                                            |
| `Footer.jsx`      | Site-wide footer                                                    |
| `AccessForm.jsx`  | Login / Register form with Supabase auth integration               |
| `ProtectedRoute.jsx` | Session and `user_roles` authorization for protected routes        |
| `ContactForm.jsx` | Contact / inquiry form section                                      |
| `Button.jsx`      | Reusable button primitive                                           |
| `LoadingScreen.jsx` | Full-screen loading splash on initial app mount (2s timer)       |
| `ScrollToTop.jsx` | Resets scroll position to top on route change                       |
| `SupportChatbot.jsx` | Floating in-app chatbot with keyword-based knowledge base        |
| `MockGoogleAd.jsx` | Placeholder for ad monetization (non-admin routes only)           |
| `SeedToast.jsx`  | Transient feedback for seed awards and errors                       |
| `Switch.jsx`      | Reusable toggle switch UI primitive                                 |

### 7.2 Tourist Pages (`src/pages/TouristPages/`)

| Page              | Route            | Description                                        |
|-------------------|------------------|----------------------------------------------------|
| `Home.jsx`        | `/`              | Landing page — hero, featured packages, CTA        |
| `OurStory.jsx`    | `/our-story`     | Brand story and mission narrative                  |
| `Packages.jsx`    | `/packages`      | Grid display of all packages from `DataContext`    |
| `Create.jsx`      | `/create`        | Custom itinerary builder using activities list     |
| `Partners.jsx`    | `/partners`      | Community partner showcase                         |
| `FAQs.jsx`        | `/faqs`          | Frequently asked questions accordion               |
| `Booking.jsx`     | `/booking`       | Quote request form (name, email, phone, date, guests, notes) |
| `PrivacyPolicy.jsx` | `/privacy-policy` | Legal privacy policy page                       |
| `Profile.jsx`     | `/profile`       | Authenticated profile, seed balance/history, profile completion bonus, and booking history |

### 7.3 Admin Pages (`src/pages/AdminPages/`)

| Page                  | Route               | Description                                     |
|-----------------------|---------------------|-------------------------------------------------|
| `Dashboard.jsx`       | `/admin`            | KPI stats cards + Recharts area/pie charts (mock data) |
| `ManagePackages.jsx`  | `/admin/packages`   | Supabase package CRUD, synchronized to `DataContext` |
| `ManageActivities.jsx`| `/admin/activities` | Supabase activity CRUD, synchronized to `DataContext` |
| `BookingDesk.jsx`     | `/admin/bookings`   | Supabase booking review and status management |

### 7.4 Layouts (`src/layouts/`)

| Layout            | Used By                          | Purpose                              |
|-------------------|----------------------------------|--------------------------------------|
| `AdminLayout.jsx` | All `/admin/*` routes            | Dark-themed sidebar + header wrapper |
| `MainScreen.jsx`  | `LoginRegister.jsx`              | Full-screen wrapper                  |

---

## 8. Custom Hooks (`src/hooks/`)

| Hook                    | Purpose                                                                 |
|-------------------------|-------------------------------------------------------------------------|
| `useInView.jsx`         | IntersectionObserver wrapper — fires callback when element enters viewport (used for scroll animations) |
| `useScrollPosition.jsx` | Tracks vertical scroll position — used by `Header` to apply sticky/transparent styles |
| `useUnsavedChanges.jsx` | Attaches a `beforeunload` listener when a form is "dirty", preventing accidental navigation |

---

## 9. Support Chatbot

`SupportChatbot.jsx` is a fully client-side, keyword-matching chatbot. It uses no external AI API.

- **Trigger:** Floating button (`MessageCircle` icon) fixed to `bottom-6 right-6`
- **Knowledge base:** A static `KNOWLEDGE_BASE` JavaScript object with ~18 topic categories
- **Matching logic:** Iterates `KNOWLEDGE_BASE` entries and checks if any `keywords` array entry is a substring of the user's input (lowercased)
- **Recommendations:** Each topic carries a `recommendations` array shown as suggestion chips under the last bot message
- **Response delay:** 1000ms simulated typing indicator
- **Excluded from:** `/admin/*` routes

---

## 10. Data Flow

### 10.1 Package and Activity Reads / CRUD

`DataContext` first provides synchronous localStorage or canonical default data, then uses `Promise.all` on mount to query active `packages` and `activities` from Supabase. The results update context and its existing localStorage cache. The admin pages use direct Supabase insert/update/delete calls, then synchronize successful results through `setPackages` or `setActivities`.

### 10.2 Booking Request and Rate Limit Flow

```text
Booking.jsx: client validation + authenticated session token (when signed in)
  → POST /api/bookings
  → Upstash sliding-window limit: 5 submissions / 10 minutes
      (in-memory sliding window when Upstash is not configured locally)
  → validate request, verify optional bearer token, insert into bookings
  → optionally redeem 500 seeds for 5% off; award 100 seeds for authenticated booking
  → HTTP 201 confirmation
```

Guest booking inquiries are allowed. Authenticated booking inquiries are associated with the user. The API uses the Supabase anon key and verified user token, not a service-role key.

### 10.3 Contact Inquiries

`ContactForm.jsx` extracts and trims name, email, and message, then inserts directly into `contact_messages`. It displays a success state only after a successful insert and keeps the form visible with an error alert on failure.

### 10.4 Seed System

`seeds` stores current and lifetime totals; `seed_transactions` records earning and redemption events. `src/utils/seedHelper.js` awards seeds and records the transaction. Current awards include +5 for ad views (`MockGoogleAd.jsx`), +20 for ad clicks, +100 for authenticated bookings (`api/bookings.js`), and a one-time +50 profile completion reward (`Profile.jsx`). Booking redemption deducts 500 current seeds and records a negative `redemption` transaction for a 5% estimated booking discount. `SeedToast.jsx` provides transient award feedback; `Profile.jsx` displays balances and transaction history.

---

## 11. Environment Variables

Configure client variables in `.env` and server variables in Vercel project settings:

| Variable | Used by | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | Browser | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Browser | Public anon key, governed by RLS |
| `SUPABASE_URL` | Booking API | Server-side Supabase URL (falls back to `VITE_SUPABASE_URL`) |
| `SUPABASE_ANON_KEY` | Booking API | Server-side anon key (falls back to `VITE_SUPABASE_ANON_KEY`) |
| `UPSTASH_REDIS_REST_URL` | Booking API | Optional Upstash Redis REST endpoint; omit for the local in-memory limiter |
| `UPSTASH_REDIS_REST_TOKEN` | Booking API | Optional Upstash Redis REST token; configure together with the URL |

Keep the Supabase service-role key out of browser code. Upstash variables are server-side and optional during local development.

---
## 12. Deployment

The project is deployed on **Vercel**.

`vercel.json` configures a catch-all SPA rewrite rule:
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```
This ensures all client-side routes (e.g., `/packages`, `/admin`) return `index.html` so React Router can handle them without a 404.

### Build Commands
```
npm run dev        # Local development server (Vite)
npm run build      # Production build → dist/
npm run preview    # Preview production build locally
npm run lint       # ESLint check
```

---

## 13. Asset Organization

```
src/assets/
├── pictures/         # Experience images (forestbath, farm, trek, tea, etc.)
├── PESO/             # Package images in Philippine Peso denomination
├── DOLLARS/          # Package images in US Dollar denomination
├── fonts/
│   ├── Google_Sans/  # Primary UI font (variable + static weights)
│   └── Libre_Baskerville/ # Serif accent font
└── [social icons, logos, background images]
```

---

## 14. Known Issues & Technical Debt

### Resolved

| # | Issue | Resolution |
|---|---|---|
| 1 | Hardcoded admin credentials | Access uses Supabase Auth and role-based route protection. |
| 2 | Booking form had no backend | Booking inquiries are rate-limited, validated, and inserted through `api/bookings.js`. |
| 3 | Package/activity changes were localStorage-only | Admin CRUD persists directly to Supabase; DataContext keeps a local cache. |
| 5 | Admin routes had no route guard | `/admin/*` is protected by `ProtectedRoute requiredRole="admin"`. |
| 6 | Profile did not check authentication | Profile verifies the user and redirects signed-out visitors to `/access`. |
| 7 | Booking desk was a placeholder | `/admin/bookings` is implemented as `BookingDesk`. |

### Open

| # | Issue | Notes |
|---|---|---|
| 4 | Admin dashboard displays mock/static metrics | Revenue, booking counts, and recent activity still use mock data. |
| 7 | `/admin/users` and `/admin/settings` are placeholders | These routes still render placeholder content. |
| 8 | Referral and review seed events are not wired | Their sources are accepted by the seed transaction schema, but no earning flows are implemented. |

---

## 15. Recommended Next Steps

1. Replace mock Dashboard metrics with live booking and activity data.
2. Implement `/admin/users` and `/admin/settings` when those workflows are defined.
3. Implement referral and review seed-award flows if those earning programs are approved.

---

*End of System Design Document*
