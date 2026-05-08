# LifeScore

A 3-minute life-readiness assessment that scores users across 8 dimensions and sells a personalized 90-day action plan for $9.99.

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The app works fully without any environment variables. The unlock button falls back to a dev-mode unlock when `STRIPE_SECRET_KEY` is unset. The email-me-this-report button reports "not configured" when `RESEND_API_KEY` is unset. Both fall-back paths are intentional so the app is usable without third-party accounts during development.

## Going live: setup checklist

To take real $9.99 payments, complete these in order. Estimated time: 30–45 minutes.

### 1. Stripe

1. Create an account at [stripe.com/register](https://stripe.com/register).
2. Pick **Sole proprietor** during business onboarding. No LLC required. Use `LifeScore` as the public business name and statement descriptor.
3. Add your SSN (required for tax identification) and connect a bank account for payouts.
4. While you're testing, **stay in Test Mode** (toggle in the top-right of the dashboard).
5. Grab your test secret key at [dashboard.stripe.com/test/apikeys](https://dashboard.stripe.com/test/apikeys). Set it as `STRIPE_SECRET_KEY` in your environment.
6. Test the flow end-to-end with the Stripe test card `4242 4242 4242 4242` (any future date, any CVC, any zip).
7. When ready for real money: switch to Live Mode, copy the live secret key (starts with `sk_live_`), and update `STRIPE_SECRET_KEY`.

Stripe charges 2.9% + $0.30 per transaction. On a $9.99 sale you net $9.40. No monthly fees.

### 2. Resend (email)

1. Create an account at [resend.com](https://resend.com).
2. Free tier: 3,000 emails / month. Plenty.
3. Get an API key from [resend.com/api-keys](https://resend.com/api-keys). Set as `RESEND_API_KEY`.
4. **For development** the app uses Resend's `onboarding@resend.dev` test address — works without DNS setup but emails sometimes hit spam.
5. **For production**, verify a domain you own in Resend (10 minutes of DNS), then set `RESEND_FROM_EMAIL=LifeScore <hello@yourdomain.com>`.

### 3. Deployment

This app is configured for Vercel. The simplest path:

1. Push the repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new).
3. Add the environment variables (Stripe + Resend) in Vercel's project settings.
4. Deploy.

Stripe Checkout's success URL needs to match your real domain, which Vercel handles automatically once you connect a custom domain or use the auto-assigned `*.vercel.app` URL.

## How the purchase flow works

1. User completes the assessment and lands on the results page. The full result is encoded into the URL hash so the page is shareable.
2. They scroll to the paywall card and click **Unlock the full plan**.
3. Client POSTs to `/api/checkout` with the run ID.
4. Server creates a Stripe Checkout Session and returns the hosted URL. (If `STRIPE_SECRET_KEY` is unset, server returns `mode: "dev"` and the client unlocks locally — useful for development.)
5. Browser redirects to Stripe's hosted page. User enters card info; Stripe processes the payment.
6. Stripe redirects back to `/?session_id=cs_xxx#r=<encoded result>`.
7. Client detects the `session_id`, calls `/api/checkout/verify` to confirm `payment_status === "paid"`, then sets the unlock flag in localStorage and re-renders.
8. The unlocked view is the same URL the user can bookmark. It's their "account."

## The artifact users own

After unlock the report shows a **Your report, saved** card with three things:

- **Permanent URL** with copy-to-clipboard. This is the customer's account; anyone with the link sees the unlocked report. Works on any device.
- **Email me a copy** that POSTs to `/api/email-report` and sends the URL via Resend.
- **Download PDF** that triggers the existing print stylesheet (browsers' "Save as PDF" handles the rest).

## Architecture

```
app/
  page.tsx               # main app shell (assessment + results)
  layout.tsx             # SEO + OG + viewport metadata
  globals.css            # design tokens, focus, print, reduced-motion
  opengraph-image.tsx    # dynamic OG image (1200x630)
  twitter-image.tsx      # reuses OG
  api/
    share-image/         # personalized 1080x1080 share PNG
    checkout/            # Stripe Checkout session creation
    checkout/verify/     # session verification on success URL return
    email-report/        # Resend transactional email
  components/
    PaywallCard.tsx      # gated upgrade CTA
    PremiumPlan.tsx      # the unlocked deliverable (roadmap, calcs, benchmarks, scripts)
    ProgressChecklist.tsx # live 90-day plan with localStorage progress
    ReportArtifact.tsx   # permalink + email + PDF card after unlock
    ShareCard.tsx        # visual score card on results
  data/
    questions.ts         # 20 assessment questions + 8 categories + age-bracket benchmarks
    scoring.ts           # score + archetype calculation
    insights.ts          # category-level explanations (free tier)
    actionPlans.ts       # rich plans (free preview only shows top one)
    benchmarkResearch.ts # sourced statistics for paid tier
    scripts.ts           # conversation templates for paid tier
  lib/
    persistence.ts       # localStorage helpers for in-progress assessment
    share.ts             # base64url encode/decode for shareable URLs
    profileInsights.ts   # ranked personalized insights
    calculations.ts      # personalized financial math (paid tier)
    roadmap.ts           # 90-day phased plan generator (paid tier)
    entitlement.ts       # unlock state per result run
```

## Disclosures

Benchmarks come from public surveys (Federal Reserve SCF + SHED, BLS, Pew, CDC, Caring.com, FEMA, Cigna, AEI). LifeScore is not financial, legal, or medical advice. Always re-verify specific numbers in `app/data/benchmarkResearch.ts` against the latest source data before quoting them in marketing.
