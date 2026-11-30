# TAHAK — Frequently Questioned Architecture & Operational Guide (FQA)

**Document Version:** 1.0  
**Date:** November 30, 2026  
**Project:** TAHAK (Tahanan sa Kalikasan) — Wellness & Regenerative Ecotourism Booking Platform  
**Target Location:** Dolores & Sta. Lucia, Quezon, Philippines  
**Audience:** Core Development Team, System Administrators, QA Engineers, and Community Coordinators  

---

## Table of Contents
1. [Overview & Platform Identity](#1-overview--platform-identity)
2. [Category 1: Purpose, Impact & Business Model](#2-category-1-purpose-impact--business-model)
3. [Category 2: User Flow & Booking Lifecycle](#3-category-2-user-flow--booking-lifecycle)
4. [Category 3: Security, Architecture & Data Integrity](#4-category-3-security-architecture--data-integrity)
5. [Category 4: Accessibility (a11y) & Inclusive Design](#5-category-4-accessibility-a11y--inclusive-design)
6. [Category 5: Phased Technical Roadmap & QA Matrix](#6-category-5-phased-technical-roadmap--qa-matrix)

---

## 1. Overview & Platform Identity

### What is TAHAK?
**TAHAK (Tahanan sa Kalikasan)** is a specialized community-based wellness and regenerative ecotourism platform operating at the foothills of Mount Banahaw in Dolores and Sta. Lucia, Quezon. Unlike commercial mass-tourism aggregators, TAHAK operates under a low-density, high-impact model that harmonizes personal wellness (forest bathing, mindful trekking, herbal healing) with environmental regeneration and indigenous/local community livelihood.

---

## 2. Category 1: Purpose, Impact & Business Model

### Q1.1: What is the core mission and social purpose of TAHAK?
**A:**  
TAHAK exists to provide authentic, restorative nature-healing retreats while establishing an economic foundation for grassroots environmental stewardship. Key tenets include:
- **Regenerative Tourism:** Shifting from extractive tourism to restorative practices where tourist presence leaves the local ecology and community healthier.
- **Direct Community Conservation:** A dedicated allocation of tour proceeds (5% in Year 1, scaling to 10% in Year 3) is channeled directly to **LABB (Luntiang Alyansa para sa Bundok Banahaw)** to fund reforestation, indigenous biodiversity monitoring, and watershed protection.
- **Fair Community Empowerment:** Partnering directly with local farmers, indigenous knowledge keepers, and accredited local guides, ensuring fair wages and preserving local cultural heritage.
- **SDG Alignment:** Explicitly designed to advance **SDG 3** (Good Health and Well-being), **SDG 8** (Decent Work and Economic Growth), and **SDG 11** (Sustainable Cities and Communities).

### Q1.2: How does TAHAK balance fixed curated packages against custom itinerary building?
**A:**  
TAHAK provides two complementary paths that both funnel into a structured inquiry and confirmation system:
1. **Curated Fixed Packages:**
   - **Kapwa (3 Days, 2 Nights):** Deep immersion in Filipino connection, communal healing, forest bathing, river walks, and herbal wellness.
   - **Ugnayan (2 Days, 1 Night):** Restoration and relationship-building retreat for couples, small groups, and teams.
   - **Sama-Sama (Day Tour):** Accessible day retreat offering an introductory taste of nature healing and mindful trekking.
2. **Custom Itinerary Builder (`/create`):**
   - An interactive planning tool allowing guests to hand-select individual activities (e.g., river trekking, tea ceremony, indigenous handicraft workshops, tree planting).
   - Dynamically calculates estimated durations and costs, allowing guests to submit bespoke quote requests while respecting community availability and environmental carrying capacity.

### Q1.3: How are revenues and donations managed transparently?
**A:**  
- Experience bookings and organizational retreats serve as the primary, sustainable revenue engine.
- Public donations or solicitation buttons are intentionally deferred until formal DSWD permits, LGU coordination, and legal beneficiary accounts with LABB are finalized.
- All conservation allocations are calculated against a defined gross booking base, audited, and published in annual impact reports.

---

## 3. Category 2: User Flow & Booking Lifecycle

### Q2.1: What is the primary booking lifecycle for guests?
**A:**  
TAHAK employs a **Staff-Assisted Inquiry-to-Confirmation Model**, rather than instant unverified ticketing:
1. **Discovery & Exploration:** Guest browses packages (`/packages`) or crafts a custom schedule (`/create`).
2. **Inquiry Submission:** Guest selects a target date, party size, and package/activities, submitting the inquiry through `/booking`.
3. **Availability Verification:** The platform enforces an environmental and operational limit of **at most one confirmed group per calendar date**. An inquiry does *not* immediately lock or block a date.
4. **Staff Review & Direct Outreach:** Staff reviews the pending inquiry in the Admin Booking Desk (`/admin/bookings`), verifies guide and community availability, and contacts the guest via email or phone to confirm details.
5. **Deposit / Payment Bridge:** Staff issues a secure payment link or verified deposit instructions.
6. **Final Confirmation:** Upon payment receipt, staff marks the booking as **Confirmed**, which formally reserves that date on the master calendar.

### Q2.2: How does user authentication relate to booking? Can guests book anonymously?
**A:**  
- **Frictionless Guest Booking:** First-time or casual tourists can submit booking inquiries without creating an account (providing full name, verified email, and phone number).
- **Optional Account Association:** If a guest registers an account with the same email (or logs in prior to booking), their inquiries and confirmed reservations automatically synchronize to their private `/profile` dashboard.
- **Guest Portal (`/profile`):** Authenticated guests can view booking history, live inquiry statuses (`Pending`, `In Review`, `Confirmed`, `Completed`, `Cancelled`), preparation guides, and emergency contact details.

### Q2.3: How do administrators and staff manage bookings and date capacity?
**A:**  
Administrators use a centralized management portal at `/admin/bookings`:
- **Inquiry Queue:** Chronological triage list of incoming quote requests with filterable badges (`Pending`, `Confirmed`, `Declined`, `Completed`).
- **Conflict Warning Engine:** The system checks date availability in real-time, alerting staff if an incoming inquiry targets a date that already has a confirmed group.
- **Audit Logging:** Every status transition (e.g., from `Pending` to `Confirmed`) records the administrator ID, timestamp, and any custom notes (e.g., dietary restrictions, payment reference numbers).

---

## 4. Category 3: Security, Architecture & Data Integrity

### Q3.1: How is administrative authentication and Role-Based Access Control (RBAC) enforced?
**A:**  
- **Server-Authoritative RBAC:** Admin roles are stored in Supabase `app_metadata` or a protected `user_roles` database table. Client-editable fields (`user_metadata`) are **never** trusted for authorization decisions.
- **Elimination of Hardcoded Credentials:** No static fallback passwords (such as `admin123`) exist in client-side bundles.
- **Database Row Level Security (RLS):** All Supabase PostgreSQL tables enforce strict RLS policies:
  - `packages` and `activities`: Anonymous/Public `SELECT` allowed; `INSERT`, `UPDATE`, `DELETE` restricted to authenticated users with `role = 'admin'`.
  - `bookings` / `inquiries`: Anonymous `INSERT` allowed with schema validation; `SELECT` allowed only for the booking owner (`auth.uid() = user_id`) or administrators.
  - `admin_*` tables: Full access restricted to administrators.
- **Client Route Protection:** `ProtectedRoute.jsx` verifies active Supabase sessions and authoritative roles, redirecting unauthorized users while handling session expiry cleanly.

### Q3.2: What is the data persistence strategy? Why must localStorage be replaced?
**A:**  
- **The Problem:** In initial prototypes, packages, activities, and bookings were stored in browser `localStorage`. This meant changes were client-isolated, vulnerable to browser tampering (e.g., editing prices via DevTools), and booking inquiries were dropped upon submission (`setTimeout` simulation).
- **The Architecture:**
  - All application state is migrated to **Supabase PostgreSQL**.
  - `DataContext.jsx` fetches live packages and activities from Supabase on mount.
  - Booking submissions call `supabase.from('bookings').insert(...)`, with proper error boundaries and transaction logging.
  - `localStorage` is relegated strictly to non-critical UI preferences (e.g., language selection, dismissed banners).

### Q3.3: How does TAHAK implement defense-in-depth for input validation and abuse prevention?
**A:**  
1. **Client-Side Validation:** Immediate UX feedback in `Booking.jsx` and `AccessForm.jsx` enforcing strict email regex (`^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`), valid Philippine/international phone numbers, future-date constraints, and min/max party sizes.
2. **Server-Side & Database Constraints:** PostgreSQL column constraints enforce data sanitization:
   - `CHECK (char_length(full_name) >= 2 AND char_length(full_name) <= 120)`
   - `CHECK (guests_count >= 1 AND guests_count <= 30)`
   - `CHECK (booking_date >= CURRENT_DATE)`
3. **HTTP Security Headers (`vercel.json`):**
   - `Content-Security-Policy`: Restricts script execution, styles, fonts, and embeds.
   - `X-Frame-Options: DENY`: Prevents clickjacking.
   - `X-Content-Type-Options: nosniff`: Mitigates MIME-sniffing exploits.
   - `Referrer-Policy: strict-origin-when-cross-origin`.
4. **Spam & Edge Protection:** Edge rate-limiting on inquiry endpoints preventing automated submission floods without degrading genuine user experience.

### Q3.4: How are payments and third-party services integrated securely?
**A:**  
- **Phase 1 (Lean Manual Bridge):** Payment collection is staff-assisted following inquiry confirmation, utilizing direct GCash/bank transfer verification or hosted single-use checkout links. No payment secret keys or sensitive financial data touch the client application.
- **Phase 2 (Automated Gateway):** When automated online checkout is enabled with **PayMongo**, checkout sessions are generated strictly within server-side Supabase Edge Functions. Payments are confirmed exclusively via cryptographic webhook signatures, never client redirects.
- **Email Notifications (Resend):** Transactional emails are triggered from serverless functions using verified domain identities and escaped HTML templates.
- **No Third-Party Ad Trackers:** Google AdSense is explicitly excluded to preserve visitor privacy, brand trust, and maintain tight Content Security Policies.

### Q3.5: How do we prevent quota exhaustion on the Supabase Free Tier? (Rate Limiting & Abuse Protection)
**A:**  
- **Vulnerability Context:** When public visitors submit booking inquiries directly from the browser using the public `VITE_SUPABASE_ANON_KEY`, rapid scripted requests or malicious bot spam could exhaust Supabase free-tier quotas (500 MB database disk storage, monthly API requests, or active connections).
- **Implementation (Reference: [Supabase Free-Tier Usage Limits](t3-thread://v2/661d46da-72dd-4623-b6b5-f2ba0ef208f0/70bbb7d6-d774-409f-8464-a7a77a48166b)):**
  1. **Vercel Serverless Endpoint (`/api/bookings`):** Booking submissions go through a serverless API before writing to Supabase. Authenticated requests forward the Supabase access token; the endpoint verifies it and assigns the verified user ID. Guest submissions use the anon key and remain subject to RLS.
  2. **Upstash Sliding Window:** When configured with `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`, Upstash limits each IP to **5 requests per 10 minutes**. Limited requests receive HTTP `429` and a `Retry-After` header.
  3. **Client Cooldown Notice:** `Booking.jsx` displays the retry time and direct WhatsApp and Facebook links when the endpoint returns `429`.
  4. **Local Development Fallback:** Without Upstash variables, the endpoint uses an in-memory sliding window. This fallback is per function instance; configure Upstash for shared rate limiting across deployed instances.

---

## 5. Category 4: Accessibility (a11y) & Inclusive Design

### Q4.1: What accessibility standard does TAHAK commit to?
**A:**  
TAHAK targets **WCAG 2.1 Level AA** compliance across all tourist-facing and administrative pages. Key commitments include:
- **Perceivable:** High color contrast (4.5:1 minimum for normal text, 3:1 for large headings) utilizing custom Tailwind design tokens (`--color-primary`, `--color-accent` on `--color-background`).
- **Operable:** Complete keyboard operability. Visible focus rings (`focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2`). Modal dialogues (such as package quick views and itinerary modals) trap keyboard focus, handle Escape key dismissals, and restore focus on close.
- **Understandable:** Intuitive navigation, clear error messages with actionable resolution hints, and predictable layout behaviors.
- **Robust:** Compatible with modern screen readers (NVDA, VoiceOver, JAWS) using standard HTML5 landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`).

### Q4.2: How are dynamic content and screen readers handled?
**A:**  
- **ARIA Live Regions:** Dynamic price recalculations in `/create` and incoming messages in `SupportChatbot.jsx` utilize `aria-live="polite"` so screen reader users receive updates without disruptive verbal interruptions.
- **State Indicators:** Accordions (`FAQs.jsx`) and mobile navigation menus utilize `aria-expanded` and `aria-controls` to communicate expand/collapse state.
- **Meaningful Imagery:** Nature, cultural, and team photographs feature rich, context-specific `alt` attributes (e.g., *"Guests practicing barefoot grounding during a guided forest bathing session in Sta. Lucia, Quezon"*) rather than decorative or vague descriptions.

### Q4.3: How does the application handle motion sensitivity and internationalization?
**A:**  
- **Reduced Motion Support:** Media query `@media (prefers-reduced-motion: reduce)` is respected globally. Decorative `animate.css` classes, floating team ambient bubbles, and looping leaf loaders are gracefully suppressed or converted to instant transitions for motion-sensitive users.
- **Multilingual Resilience:** The platform supports five languages (`EN`, `UK`, `FR`, `KO`, `JA`) managed via `LanguageContext`. UI cards, flex containers, and buttons are designed with elastic spacing and dynamic text wrapping to prevent typography clipping across varying syllable lengths.

---

## 6. Category 5: Phased Technical Roadmap & QA Matrix

| Priority | Phase | Core Objectives | Acceptance Criteria |
|---|---|---|---|
| **P0** | **Identity & Inquiries** | - Migrate bookings to Supabase<br>- Server-authoritative admin RBAC<br>- Enable PostgreSQL RLS | - Inquiries saved to DB<br>- Admin routes guarded by DB role<br>- Anon users cannot read bookings |
| **P1** | **Operational Data** | - Migrate packages/activities to DB<br>- Admin Booking Desk (`/admin/bookings`)<br>- Enforce 1 group/date rule | - Admin edits reflect for all tourists<br>- Staff can triage inquiries<br>- Date conflict alerts active |
| **P2** | **Hardening & a11y** | - WCAG 2.1 AA keyboard & ARIA<br>- Reduced motion support<br>- Security headers & edge rate limits | - Focus trapping on all modals<br>- Lighthouse a11y score ≥ 95<br>- Clean security headers on Vercel |
| **P3** | **Automated Services** | - PayMongo webhook checkout<br>- Resend transactional confirmations | - Secret keys isolated in Edge Functions<br>- Webhook replay & signature verification |

---

*TAHAK — Tahanan sa Kalikasan. Preserving nature, healing people, sustaining community.*
