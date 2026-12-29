# IMPERATOR — Expert Registry

**Audit date:** 2026-12-29  
**Purpose:** Assign one accountable role to each verified tool or proposed specialist. A role marked proposed is an architecture assignment, not proof that an external agent is connected.

| Expert / service | Role | Current evidence | Allowed work now | Restricted / approval-required work |
|---|---|---|---|---|
| Founder / Product Owner | Product direction, commercial decisions, final approval | Project instructions and conversations | Set priorities, approve requirements and risk thresholds | Legal commitments, payments, production changes |
| Central Orchestrator (ChatGPT) | Decompose work, coordinate specialists, review outputs, maintain registry and audit trail | Active assistant session and connected tool catalog | Read authorized sources, draft code/docs, inspect status, run safe read-only checks | Never claim an action succeeded before tool confirmation; no production mutation without approval |
| GitHub Engineer | Source control, branches, code review, PR preparation | GitHub connector; four repositories visible | Inspect repositories, branches, files; create documentation/code on isolated development branch when requested | Merge, change main, change branch protections, release or deploy |
| Supabase Data Engineer | Postgres schema, Auth, RLS, migrations, Edge Functions | Supabase connector available; one organization; zero projects returned | Review source migrations and docs; prepare local/source changes | Apply migrations, SQL writes, deploy functions, alter project data |
| Claude Review Worker | Structured completeness review of queued booking tasks | Saved workflow file calls Anthropic Messages API | Design review prompts and validate output contract | No autonomous booking approval, cancellation, pricing, or payment authorization |
| Firebase Engineer | Auth, Firestore, App Check, Hosting, Cloud Functions | Firebase-ready architecture described in global-real-estate-ai README | Review configuration and plan integration | No Firebase account/project status confirmed; no deploy or billing changes |
| Stripe Payments Engineer | Checkout, webhook verification, payment lifecycle | Stripe connector lists one test-mode account | Review test-mode architecture and documentation | Live mode, charges, refunds, payouts, account changes require explicit approval |
| Render Platform Engineer | Hosting, workers, databases, logs, deploys | Render connector; one workspace visible but not selected | Prepare deployment plan and inspect public docs | Select workspace, inspect its resources, create/modify/deploy services only after confirmation |
| Automation Engineer | Event routing, scheduled tasks, retries, notifications | Automation connector namespace exposed, but event-source action unavailable | Design event contracts and recovery patterns | No verified connected event sources or running automations |
| Financial Simulation Engineer | Paper trading, risk limits, simulation analytics | WASL Financial Brain HTML artifact | Design simulations and report metrics | No exchange connection or live trading |
| Trust & Privacy Specialist | Identity checks, property verification, privacy, abuse controls | Dar trust and biometric requirements documented | Threat modeling, policy review, synthetic tests | Live biometric collection or identity-provider integration needs explicit approval and jurisdiction review |
| QA / Security Engineer | Tests, static analysis, threat modeling, regression gates | Repository source and documented manual test matrix | Draft and run isolated tests where supported | No claim of passing tests until execution evidence exists |

## Task routing rules

1. Product and scope questions go to the Founder/Product Owner for decisions.
2. Repository and source-code tasks go to the GitHub Engineer.
3. Database/auth/RLS tasks go to the Supabase Data Engineer.
4. Firebase-specific code goes to the Firebase Engineer only after the target Firebase project is identified.
5. Payment architecture goes to the Stripe Payments Engineer in test mode first.
6. Hosting and deployment tasks go to the Render Platform Engineer only after the workspace is confirmed.
7. Booking completeness suggestions may go to Claude Review Worker; a human or trusted server-side policy remains responsible for final decisions.
8. Every cross-system task must have an owner, input contract, expected output, test, risk level, and approval gate.

## Agent output contract

Every expert response must return:

- `task_id`
- `expert_id`
- `status`: `proposed`, `in_progress`, `needs_human_review`, `completed`, or `blocked`
- `evidence`: exact file, commit, test, or tool result
- `changes_made`: explicit list; use `none` for read-only work
- `risks`
- `next_action`
- `approval_required`: boolean and reason

No agent may promote its own output to production or authorize money movement.
