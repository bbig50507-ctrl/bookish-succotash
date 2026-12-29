# IMPERATOR — Connected Services Inventory

**Audit date:** 2026-12-29  
**Scope:** Read-only inspection of currently exposed ChatGPT connectors, accessible GitHub repositories, available project files, and the named integrations documented in those files.  
**Safety:** No production data was changed. No secrets were retrieved or copied. No deployments, payments, database migrations, or account changes were performed.

## Executive status

| System | Observed state | Evidence / limitation |
|---|---|---|
| GitHub | Connected | Authenticated account can access four repositories and one GitHub App installation. |
| Supabase | Connector responds; one organization visible; zero projects returned | No project database, tables, migrations, or functions could be inspected. |
| Render | One workspace is visible; no workspace selected | Service inventory was not queried because workspace selection requires user confirmation. |
| Stripe | Connected in test mode | One account label, `Youtube`, returned with `livemode=false`. No payment operation performed. |
| Firebase | Not connected through an available Firebase connector | A Firebase-ready app and deployment instructions exist in a GitHub repository; actual Firebase project status is unverified. |
| Anthropic / Claude | No direct Anthropic connector observed | A saved GitHub Actions worker file calls the Anthropic Messages API using a secret; active credentials and successful runs are unverified. |
| GitHub Actions | Repository integration is available | A worker workflow is present as a saved Library file; its presence in the active repository and its run history were not verified in this audit. |
| Automations event sources | Could not be queried | The exposed event-source action returned an action-not-found error. |
| Gmail | Connector actions are exposed | Account profile and mailbox contents were not inspected because they are not needed for this system inventory. |
| OKX / Bybit | Not connected in the inspected WASL artifact | WASL Financial Brain artifact explicitly labels both exchanges as not connected and the mode as PAPER. |
| Vercel | Not verified as a connected deployment account | A repository named `vercel-dbos-integration` exists but is empty. |
| Appsmith | Documentation repository exists | `appsmith-docs` is a large documentation repository, not proof of an Appsmith application connection. |
| Manus / Copilot / other phone apps | Not verified | Mentioned in project discussions, but no connector evidence or phone inventory is available in this session. |

## GitHub account and repositories

The authenticated GitHub account is `bbig50507-ctrl`. The connected GitHub App installation is authorized for all repositories on that account.

Accessible repositories observed:

1. `bbig50507-ctrl/bookish-succotash` — public; default branch `main`; development branch `dar/isolated-mvp` exists. This is the active Dar code repository.
2. `bbig50507-ctrl/global-real-estate-ai` — public; default branch `main`; README describes a React + Vite global real-estate MVP with Firebase-ready configuration and Stripe featured-listing checkout instructions.
3. `bbig50507-ctrl/appsmith-docs` — public documentation repository; not an application deployment.
4. `bbig50507-ctrl/vercel-dbos-integration` — private repository; currently empty (GitHub returned 404 for README because the repository has no files).

## Dar repository — verified source artifacts

Repository: `bookish-succotash`  
Inspected ref: `dar/isolated-mvp`

The system map identifies these current components:

- `public/app.js`, `public/styles.css`, `public/supabase-config.js`: front-end prototype and empty Supabase browser configuration placeholder.
- `agent/task.schema.json`: task contract/schema.
- `supabase/migrations/202612290001_dar_trust_workflow.sql`: trust workflow schema and RLS migration source.
- `supabase/migrations/202612290002_dar_booking_idempotency.sql`: booking idempotency migration source.
- `supabase/functions/dar-create-booking/index.ts`: server-side booking request function source.
- `docs/DAR_TRUST_PASSPORT.md`, `docs/DAR_BIOMETRIC_ID_VERIFICATION.md`, `docs/REVENUE_PAYMENTS_VERIFICATION.md`, `docs/DAR_TRUST_ENGINE.md`, `docs/DAR_SYSTEM_MAP.md`: product, trust, privacy, payment, and architecture documentation.

Important status: the system map says the UI-to-function flow is not integrated, migrations are not applied, the Edge Function is not deployed, and no live KYC/payment provider is enabled. These are source files, not proof of a running production system.

## Global Real Estate AI repository — verified README claims

The README describes:

- React + Vite user interface and property discovery prototype.
- Firebase Authentication with Google sign-in as the intended auth provider.
- Firestore as the intended database.
- Firebase App Check using reCAPTCHA v3.
- Firebase Hosting, Cloud Functions, Firestore and Storage rules as intended deployment targets.
- Stripe featured placement checkout with a webhook, initially using Stripe test-mode credentials.
- Firebase Blaze plan requirement for the described deployment workflow.

The README itself does not prove that Firebase services, secrets, webhook endpoints, or live payments are configured or operational.

## Saved project/library artifacts

Search found these relevant files in the user's Library:

- `خارطة الطريق التقنية لمنصة «دار».pdf`: recommends GitHub for source control, Supabase for Auth/Postgres/Storage/Realtime/Edge Functions, and Claude as an optional coding/review assistant or later product feature. It explicitly warns that Claude integration was not configured in the documented Dar snapshot.
- `github_workflows_process-supabase-tasks-event.yml.txt`: GitHub Actions worker design triggered by repository_dispatch, workflow_dispatch, and a five-minute recovery schedule. It claims tasks through Supabase RPCs `worker_claim_tasks`, `worker_complete_task`, and `worker_fail_task`, then asks Claude to review booking completeness. Claude output is constrained to suggestions for human review, not booking/payment authorization. This saved file is not proof that the workflow is installed or has run successfully.
- `wasl-index-updated.html` and `index.html`: WASL central dashboard prototype.
- `wasl-financial-brain-phase1.html`: WASL Financial Brain prototype; states PAPER mode, Spot + Futures simulation, OKX and Bybit not connected, and no real orders sent.

## Costs and billing

No reliable current spend, subscription plan, usage balance, or projected operating cost was retrieved. Do not estimate actual account spend from repository instructions. The Firebase README mentions a Blaze-plan requirement for its described deployment workflow; this is a design prerequisite, not proof of a current bill. Stripe is in test mode in the observed connection.

## What this inventory does not cover

- Apps installed locally on the user's phone.
- Services not connected to this ChatGPT session.
- Secret values, billing invoices, cloud usage, or private environment variables.
- Firebase Console, Anthropic Console, Vercel account, OKX, Bybit, or Manus account state.
- Render services/databases, because the user must first confirm which listed workspace to inspect.
- Supabase tables/migrations/functions, because no projects were returned by the connected Supabase account.

## Additional Firebase implementation evidence

A source inspection confirmed that `global-real-estate-ai/src/firebase.js` contains a Firebase SDK adapter. It initializes Firebase only when the required Vite environment values are present, exposes Auth/Firestore/Functions helpers, and initializes App Check when its site key is configured. The adapter does not contain the actual environment values, so a configured Firebase project is still unverified.

The repository also contains `.github/workflows/deploy.yml`. It runs verification on pushes to `main` and manual dispatch; the deploy job is gated by repository variable `FIREBASE_DEPLOY_ENABLED == 'true'` and checks required Firebase secrets before deploying Hosting, Functions, Firestore rules, and Storage rules. The workflow's existence is verified, but the gate value, secret presence, workflow run history, and deployment state were not inspected.
