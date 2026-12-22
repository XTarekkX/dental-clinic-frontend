# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary user: the dentist who owns and runs the clinic solo. They use the app throughout the working day for every job — clinical and financial — and hold the account that signs in as either `DOCTOR` or `ADMIN`. In practice the clinic is staffed by one person; the two roles exist to gate clinic-wide financial reporting (`/clinic-reports`, `ADMIN` only) from the rest of the dentist's daily work.

## Product Purpose

Run the clinic's day from one web app: clinical records (patients, appointments, operations, notes) and the clinic's money (invoices, payments, expenses, reports) side by side, with equal weight, so the owner doesn't juggle paper charts and spreadsheets.

Success means both halves hold: the clinic's day actually runs on it, and its finances are accurate and visible. Judged on one alone is a failure (owner-confirmed: "equal mix of both").

## Positioning

Treatment and money share one record (inferred from the code): an appointment's operations feed that patient's invoice, payments settle against an invoice's remaining balance, and expenses land in the same reports. The clinic's clinical history and its billing never live in two systems that have to be reconciled by hand.

## Operating Context

- Used on a desk/laptop at the clinic during working hours; English UI only.
- In real daily use with real patients (owner-confirmed).
- Talks to the Spring Boot API in this repo (`../dental-clinic`): `http://localhost:8080` in dev, `https://dental-clinic-api-99jz.onrender.com` in production. Render cold starts are a known reality the error copy accounts for.
- Auth is JWT with refresh tokens; sessions expire mid-use, so sign-in must explain expiry and return the user to the page they were on.
- Governed by `../ERROR_UX_IMPROVEMENT_PLAN.md` (frontend phases 9–22 plus final verification), whose standing rule: user-facing text never exposes IDs, usernames, stack traces, or raw framework text.

## Capabilities and Constraints

Confirmed functionality:

- Sign in (`/login`) with session refresh, private-route redirect to the intended URL, and role-guarded access.
- Dashboard (`/`); patients list and patient detail with Profile / Appointments / Operations / Notes tabs; appointments calendar (FullCalendar) with status legend and month list; invoices list and detail with payments; payments; expenses; reports; clinic reports (ADMIN); 404 and 403 status pages.
- Forms validated with zod + react-hook-form, with server field errors mapped onto the exact inputs; success toasts with action links; search and page state kept in the URL so refresh and back/forward preserve the view.
- Error, empty, loading, and offline states: retryable ErrorState with copyable technical details, actionable EmptyState, layout-shaped skeletons, offline banner, per-widget scoped failures, and data-freshness indicators.

Constraints:

- Desktop-first, English-only UI. No formal accessibility standard is mandated, and no mobile/tablet requirement is confirmed.
- This document's scope is the frontend only; the backend (`../dental-clinic`) is a dependency, not part of this record.
- Explicitly deferred (not built): TopBar search and notification bell, a global React error boundary, global `aria-live` announcements and toast dedupe.
- Undecided: nothing flagged by the owner.

## Brand Commitments

- Clinic identity assets ship in `public/`: `clinic-logo.png`, `mark.png`, `favicon.svg`, `icons.svg`. The clinic's own name and logo govern; no separate brand guide, tagline, or style rule exists yet.
- Confirmed voice lives only where the error plan defines it: **what happened → why (if safe) → what to do**; friendly, plain, and free of technical identifiers.

## Evidence on Hand

- The app is in real daily use with real patients (owner-confirmed).
- `../ERROR_UX_IMPROVEMENT_PLAN.md` — the 23-phase backend + frontend plan; its global definition of done is the strongest written product intent on hand.
- Working frontend (`npm run build` and `npm run lint` as gates) and a tested Spring Boot backend in the same repo.
- Production API deployed on Render.
- Absent, not to be fabricated: DESIGN.md, user research, testimonials, marketing copy, analytics, design system documentation.

## Product Principles

1. Clinical and financial work are equals — never ship a change that serves one at the other's expense.
2. Every failure is understandable and recoverable: what happened → why (if safe) → what to do, with at least one recovery action on every failure screen.
3. Never leak technical identifiers (IDs, usernames, stack traces) into anything a user reads.
4. Protect the desk-at-the-clinic workflow: English, keyboard/mouse, deep-linkable, refresh-safe state, sessions that explain themselves.
5. Role gating stays minimal and honest: `ADMIN` extras are genuinely clinic-wide (reports); everything else is the dentist's daily work.

## Accessibility & Inclusion

No formal standard is mandated (owner-confirmed). Baselines carried from the product's own plan: keyboard-operable modals and forms with correct focus management, human-readable error and validation copy, and no technical identifiers in user-facing text.
