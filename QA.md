# TAHAK System Administration and QA Review

**Assessment date:** November 27, 2026  
**Scope:** Static review of the repository and recommendations from the system administration and QA discussion. Supabase and Vercel dashboards were not inspected, so account-level configuration must be verified separately.

## Operating decisions

- **Booking flow:** A guest submits an inquiry. Staff checks availability and confirms manually. An inquiry does not reserve or block a date.
- **Availability rule:** At most **one confirmed group per date**. This rule may change as operations grow.
- **Operating model:** Keep operations lean and staff-assisted for the next year. Prefer managed services and a manual confirmation process over custom infrastructure and extensive automation.

## Revenue strategy and external services

### Recommended revenue sources

1. **Paid experiences with a transparent conservation allocation:** Make TAHAK's packages and group bookings the primary revenue source. The project already describes allocating 5% of revenue to LABB in Year 1 and 10% in Year 3, and says proceeds support biodiversity restoration. Before making this operational promise, define the calculation base (for example, gross package sales or revenue after specified costs), who receives the funds, when transfers occur, and how the transfers and conservation outcomes will be recorded and reported. Keep public claims aligned with the actual agreement and accounting.
2. **Private group and organization bookings:** Offer wellness and conservation experiences to companies, schools, or other organizations as private group packages. Agree on pricing, group size, date capacity, partner compensation, and reporting for each arrangement.
3. **Project sponsorships:** Seek business or institutional sponsors for defined conservation activities or outcomes. Use a written agreement that identifies the intended use of funds, the conservation partner's role, and the evidence/report the sponsor will receive.
4. **Optional public contributions:** Consider only after the conservation partner confirms it can receive and account for funds and the organizers check applicable public solicitation requirements. DSWD guidance distinguishes public charitable/public-welfare solicitation from other donations; requirements can depend on campaign scope, and local activities may involve the relevant LGU. Confirm with the partner and appropriate authorities before publishing a donation button or public fundraising request. Also confirm tax and receipt treatment with a qualified Philippine accountant.
5. **Relevant add-ons or referrals:** Test paid add-ons already aligned with the retreat (such as optional activities) or carefully selected local partner referrals only when the service, commission, and guest value are clear. Avoid unrelated ads or products that dilute the conservation and wellness experience.

### Service decisions

| Service | Recommendation | Add it when |
|---|---|---|
| **PayMongo** | Defer implementation for now. A staff-assisted payment link may be a lean bridge if payment collection is needed before a full integration. | Staff has confirmed the date and price, and TAHAK is ready to accept deposits or full payment. Prefer hosted checkout. Create checkout sessions server-side, keep secret keys off the frontend, and use verified, retry-safe webhooks as the payment source of truth. Do not mark an order paid from a browser redirect alone. |
| **Resend** | Optional. Do not add it just to complete the stack. First make inquiry persistence reliable; staff can initially review a shared inbox or admin queue. | Manual monitoring starts missing inquiries, or guests need automatic transactional confirmations. Send only from a backend function, keep the API key secret, and verify a sending domain. Keep a fallback contact path if sending fails. |
| **Google AdSense** | Defer and reconsider fit. Ads are a poor first revenue source for a tourism site whose primary goal is qualified bookings and partner support. | Revisit only if the project has substantial relevant content and traffic, the site is approved, and ad revenue is expected to justify UX, privacy, and maintenance costs. Do not replace the current mock banner with live ads by default. |

PayMongo and Resend can run from a managed backend function (such as a suitable Supabase Edge Function) if/when needed, avoiding a separate custom server. Keep each service integration limited to its actual workflow. AdSense would load third-party scripts and require a deliberate narrow Content Security Policy update and privacy/consent review; do not weaken CSP broadly to make it work.

### Revenue and partner QA checks

- The conservation allocation is computed consistently, recorded against booking revenue, and transferred on the agreed schedule.
- Public statements such as "direct proceeds fund" match the actual funds flow and partner agreement.
- Guest-facing prices identify what is included; conservation contributions are described accurately and are not presented as tax-deductible donations unless that status is confirmed.
- Sponsor funds and guest payments can be reconciled separately, with records of amounts received, fees, partner transfers, and refunds.
- If donations are introduced, verify who is legally collecting them, who is the beneficiary, which permits/approvals apply to the campaign's reach, and what receipts/reporting are required before accepting funds.
- If PayMongo is introduced, test success, failure, delayed webhook, duplicate webhook, refund, and checkout-abandonment scenarios in test mode before launch.
- If Resend is introduced, test verified-domain sending, failure handling, duplicate notifications, and that guest-provided form content is escaped in email templates.

## Priority 0 — Before storing real customer inquiries

### 1. Enforce authorization in trusted systems

- The current `ProtectedRoute` checks `user_metadata.role`. Supabase user metadata can be changed by the user, so it is not a trusted authorization source.
- Move admin role assignment and checks to a trusted source such as `app_metadata` or a server-controlled role table.
- Enforce admin access in PostgreSQL Row Level Security (RLS) policies and least-privilege grants. A client-side route guard improves navigation but is not a database security boundary.
- Verify RLS is enabled and policies are correct on every exposed table. Never place a Supabase secret or service-role key in browser code.
- Keep the existing admin route guard and logout behavior, but review the guard's role source and make sure expired or invalid sessions cannot retain access.

### 2. Make inquiry submission real and reliable

- The current `Booking.jsx` only simulates submission with a timeout; it does not persist or deliver the inquiry.
- Before launch, save inquiries through a protected backend/database path with server-side validation, field-length limits, clear success/failure handling, and spam protection.
- Do not treat a successful browser animation as a successful submission. Show a confirmation only after persistence succeeds.
- Keep a monitored email or phone contact available as a fallback if the form or database is unavailable.
- Limit stored personal information to what staff needs to respond. Restrict access to inquiry records and avoid logging passwords, tokens, or unnecessary personal data.

### 3. Correct admin role handling

- `src/components/ProtectedRoute.jsx` currently authorizes using `session.user.user_metadata?.role`.
- `src/components/AccessForm.jsx` currently redirects successful sign-ins to `/`; confirm that authorized admins can reach the admin panel through the intended sign-in flow.
- Public sign-up must not allow users to grant themselves admin privileges.
- Test authorization against the database directly as both an anonymous user and a regular signed-in user, not only through the UI.

### 4. Reconcile the security and architecture documentation

- `SECURITY.md` and `SYSDESIGN/system-design.md` contain stale or conflicting statements about the hardcoded admin bypass, admin route protection, logout, data persistence, and form behavior.
- Update those documents after verifying current behavior and Supabase configuration. Do not mark an issue resolved based only on a client-side UI change when the database/server control is still unverified.

## Priority 1 — Core data integrity and booking safety

### Inquiry and confirmation lifecycle

- Keep inquiries separate from confirmed bookings. A pending inquiry must not consume the date's single confirmed-group capacity.
- Give staff a clear way to review inquiries, contact guests, and record a confirmation or decline. Until that workflow exists, staff need an agreed manual source of truth to prevent two people confirming the same date independently.
- Record who confirmed or changed a booking and when, so mistakes can be investigated.
- If online confirmations are introduced, enforce the one-confirmed-group-per-date rule atomically in the database. Use a transaction or database function plus a uniqueness/capacity constraint; a client-side “check availability, then insert” sequence can race under simultaneous requests.
- Make retries safe so refreshing or resubmitting after a network error does not create duplicate inquiries or confirmed bookings.

### Shared business data

- `DataContext` currently stores packages and activities in browser `localStorage`. Data is per-browser, user-editable, and not a shared source of truth.
- Admin package/activity edits therefore do not reliably update what other visitors see. Move shared operational data to Supabase before relying on admin edits in production.
- The admin dashboard currently displays mock/static booking and revenue values. Label it as a demo or replace the values with real data before staff use it for decisions.

### QA acceptance checks for booking

- Valid inquiry is persisted once and shows a truthful confirmation.
- Invalid or oversized fields are rejected on the server/database path as well as in the browser.
- Database/network failure displays an error and does not claim the inquiry was received.
- Repeated submission/retry does not create unintended duplicate records.
- An inquiry for a date with a confirmed group is still captured as an inquiry, but staff cannot confirm it under the current rule.
- Two simultaneous confirmation attempts for the same date cannot both succeed once confirmation is automated.
- Anonymous users and regular users cannot read other guests' inquiries or modify booking state.

## Priority 2 — Abuse prevention, rate limits, and cost controls

### Cyber abuse and spam

- Apply request rate limits and abuse controls to public inquiry endpoints and authentication endpoints. Enforce them at the edge/backend; a browser-only limit is easy to bypass.
- Start with conservative limits, monitor false positives, and tune them to real guest behavior. Add a CAPTCHA or challenge only if spam patterns justify the added friction.
- Validate and constrain all user input server-side. Render guest-provided text as text; never inject it as HTML.
- Keep dependencies patched and review vulnerability alerts before releases. The existing `SECURITY.md` records a historical dependency audit, so its findings and current dependency status need a fresh verification.

### API and platform bills

- The chatbot currently uses local keyword matching and does not make an AI API call. Keep it that way unless a paid integration has a clear need, owner, budget, and usage limit.
- Set usage and billing alerts for Vercel and Supabase, review usage by project/service, and document who receives alerts.
- Decide in advance what happens at a spending threshold. Pausing a deployment can contain cost but also takes the site offline; maintain the fallback contact channel.
- If adding third-party APIs later, keep credentials server-side, limit usage per request/user, set provider-side budgets where available, and define a kill switch or disable path.

## Priority 3 — Backups, recovery, and operational continuity

- Verify the Supabase plan, available backup retention, and current backup status in the dashboard. Availability and retention vary by plan.
- If using a plan without managed backups, schedule regular database exports and keep a copy outside the primary project/account.
- If the business later needs a smaller recovery window, evaluate Point-in-Time Recovery against its recurring cost and operational need.
- Database backups do not automatically cover all separately stored files; create a separate backup plan if customer uploads or important files are added.
- Assign an owner for backups and practice restoring to a safe/test project. A backup that has never been restored is not a verified recovery plan.
- Write down a short incident checklist: who to contact, how to disable a compromised integration or public endpoint, how to preserve logs, how to restore service/data, and how staff will handle inquiries while the site is down.

## Reduce overengineering

- Keep the current managed stack (React/Vite, Vercel, Supabase) while it meets the business need. Do not add a custom backend, Redis, queues, microservices, or complex booking holds for an inquiry-only workflow without a demonstrated need.
- Keep availability manual while staff confirm inquiries. Automate only after volume or operational errors justify it.
- Treat the admin search, notifications, booking/user/settings pages, and dashboard metrics as unfinished where they are currently mock or placeholder behavior. Avoid investing in polish that suggests those screens are operational before they are connected to real data.
- The two-second artificial initial loading delay and broad decorative animations are optional polish; remove or reduce them if they slow the experience or interfere with accessibility/perceived responsiveness.
- Retain libraries and components that serve current product needs; avoid adding alternatives for routing, state, charts, icons, or animation without a specific gap.

## Current repository observations

- Admin routes are wrapped by `ProtectedRoute`, and `AdminLayout` calls Supabase `signOut()` on logout. These are improvements over the older descriptions in the system design/security documents, but database-side policy enforcement remains to be verified.
- The public Supabase client uses the frontend key from environment variables. A frontend publishable/anon key is not a secret; safety depends on correct RLS and least-privilege policies.
- Booking success is currently simulated and no inquiry is saved.
- Packages and activities are persisted to browser `localStorage`, not shared database records.
- Dashboard figures are mock data, and several admin pages are placeholders.
- The static chatbot has package/payment claims. Keep these aligned with the actual itinerary, pricing, and payment process.
- `vercel.json` contains security headers, but deployment behavior and current headers should be checked against the live deployment.

## External settings to verify before launch

- Supabase: RLS enabled on exposed tables; reviewed policies and grants; trusted admin role assignment; Auth email/redirect settings; backup plan and restore owner; project usage alerts.
- Vercel: deployment protection and access to project settings; usage/spend alerts; rate-limit/firewall rules if available for the deployed plan; live response security headers; deployment rollback procedure.
- Business operations: staff owner for inquiries; one authoritative calendar/list for confirmed groups; fallback phone/email; cancellation and weather-response process communicated consistently on the site.

## References

- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase user metadata and authorization guidance](https://supabase.com/docs/guides/auth/managing-user-data)
- [Supabase securing your data](https://supabase.com/docs/guides/database/secure-data)
- [Supabase database backups](https://supabase.com/docs/guides/platform/backups)
- [Vercel WAF rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)
- [Vercel spend management](https://vercel.com/docs/spend-management)
- [PayMongo Hosted Checkout quick start](https://docs.paymongo.com/docs/payment-channels-hosted-checkout-quick-start)
- [Resend verified domains](https://resend.com/docs/dashboard/domains/introduction)
- [Resend Send Email API](https://resend.com/docs/api-reference/emails/send-email)
- [Google AdSense site readiness](https://support.google.com/adsense/answer/7299563)
- [DSWD Public Solicitation FAQs](https://helps.dswd.gov.ph/Home/PubSolFAQ/)
