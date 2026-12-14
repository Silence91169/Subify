# Subify

[![CI](https://github.com/Silence91169/Subify/actions/workflows/ci.yml/badge.svg)](https://github.com/Silence91169/Subify/actions/workflows/ci.yml)
[![Live app](https://img.shields.io/badge/live-subify91169.vercel.app-black?logo=vercel)](https://subify91169.vercel.app/)

A Next.js and Supabase application for tracking recurring expenses, renewal dates, categories, and subscription status.

## Verified capabilities

- Supabase email/password and Google OAuth authentication with protected dashboard routes.
- Owner-scoped subscription create, read, update, and delete server actions.
- Monthly/yearly cost normalization, renewal alerts, category analytics, and CSV export.
- Functional password-reset email flow.
- Strict server-side validation for names, categories, finite positive costs, billing cycles, dates, status values, and UUID identifiers.
- Supabase row-level-security migration that enforces `auth.uid() = user_id` for every operation.
- Fourteen automated validation/redirect tests, zero-warning lint, enforced TypeScript build, production dependency audit, and CI.

The public landing page returned HTTP 200 at [subify91169.vercel.app](https://subify91169.vercel.app/) on 15 December 2026. Production Supabase data and authenticated flows were not accessed during this audit.

## Security model

```text
Browser
  -> Supabase session cookies
  -> Next.js server actions
  -> authenticated user lookup
  -> validated subscription input
  -> user_id-filtered query
  -> Supabase RLS policy (auth.uid() = user_id)
```

Application filters and database RLS intentionally provide separate ownership checks. OAuth callbacks accept only configured deployment origins and internal redirect paths. Generated editor instrumentation and remotely hosted diagnostic scripts were removed from runtime pages.

## Architecture

- `src/app/auth` — authentication actions and OAuth callback.
- `src/app/dashboard` — protected overview, subscriptions, analytics, alerts, profile, and settings.
- `src/lib/actions/subscriptions.ts` — authenticated subscription operations.
- `src/lib/subscriptions/validation.ts` — server-side input validation.
- `supabase/migrations` — RLS policies and the owner/renewal index.
- `tests` — Node test-runner security and validation regressions.

The “Tricker AI” interface currently uses simulated responses; it is not presented as a live AI integration.

## Local setup

Requirements: Node.js 24, npm, and a Supabase project.

```bash
git clone https://github.com/Silence91169/Subify.git
cd Subify
npm ci
cp .env.example .env.local
```

Set:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=your_publishable_or_anon_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Apply the checked-in database migration before using subscription data:

```bash
npx supabase db push
```

Enable the required Supabase authentication providers and add the local/deployed callback URLs to the Supabase redirect allowlist. Then run:

```bash
npm run dev
```

## Verification

```bash
npm test
npm run lint
npm run build
npm audit --omit=dev --audit-level=high
```

CI uses placeholder public Supabase values and never connects to production data. The full development audit currently retains eight transitive toolchain findings; the shipped production dependency graph reports zero findings.

## Deployment

Configure the three variables from `.env.example` in Vercel. Set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS deployment, apply the Supabase migration, and authorize `<site-url>/auth/callback` in Supabase.

## Evidence limits

- The RLS migration is tested by review and CI syntax/build integration but still needs deployment verification against the production Supabase project.
- No production account, subscription record, OAuth provider, or reset email was exercised.
- The repository does not currently declare a license.
