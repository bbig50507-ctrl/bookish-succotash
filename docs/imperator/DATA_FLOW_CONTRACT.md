# IMPERATOR — Cross-System Data Flow Contract

**Version:** 0.1  
**Date:** 2026-12-29  
**Status:** Proposed contract; documentation only. No database or production resource was changed.

## 1. Purpose

Define a safe, auditable contract for data and task movement between Imperator, GitHub, Supabase, Firebase, Stripe, Render, and specialist AI workers.

This document does not make all services one database. Each product keeps an explicit system of record.

## 2. Domain ownership (proposed until founder approval)

| Domain | Proposed authoritative system | Notes |
|---|---|---|
| Dar users, listings, property checks, booking requests | Supabase | Dar's current isolated branch contains Supabase migrations and a booking Edge Function. Supabase project availability must be confirmed before deployment. |
| Global Real Estate AI app | Firebase (existing repository design) | Separate data plane until the founder approves consolidation or migration. |
| WASL financial simulations | WASL application data store, isolated from marketplace records | Paper simulation only; no live exchange connection is assumed. |
| Source code and technical change history | GitHub | Development branch is the review boundary; main is protected from unapproved changes. |
| Payment events | Stripe as payment processor; product backend stores verified payment state | Test/live separation; signed webhooks and idempotency required. |
| AI review output | Task/result records owned by the calling product backend | Model output is advisory, not authorization for money movement or identity decisions. |

Do not mirror the same mutable user, listing, booking, or payment state across Supabase and Firebase without an approved migration and ownership plan.

## 3. Canonical task envelope

All work dispatched to an expert should conform to this conceptual JSON shape:

    {
      "task_id": "uuid",
      "tenant": "dar",
      "project": "dar",
      "task_type": "booking_completeness_review",
      "schema_version": "1.0",
      "created_at": "ISO-8601 timestamp",
      "requested_by": "authenticated-user-or-system-id",
      "assigned_expert": "claude_review_worker",
      "correlation_id": "uuid",
      "idempotency_key": "opaque-unique-key",
      "sensitivity": "internal",
      "approval_required": true,
      "input_ref": {
        "resource_type": "booking_request",
        "resource_id": "opaque-id"
      },
      "acceptance_criteria": [
        "Validate required fields",
        "Return missing fields without making a booking decision"
      ]
    }

Rules:
- Prefer references to protected records over copying full personal data into task payloads.
- Validate every field and enum against a versioned JSON Schema.
- Treat customer text, uploaded content, web content, and model output as untrusted.
- Never include secrets, access tokens, payment-card data, raw identity documents, biometric templates, or unnecessary personal data.
- Tasks must have bounded retries, a timeout, and an explicit terminal state.

## 4. Expert result envelope

    {
      "task_id": "same-task-uuid",
      "expert_id": "claude_review_worker",
      "status": "needs_human_review",
      "schema_version": "1.0",
      "completed_at": "ISO-8601 timestamp",
      "correlation_id": "same-correlation-uuid",
      "summary": "Short factual summary",
      "missing_fields": [],
      "evidence_refs": [],
      "changes_made": "none",
      "risk_flags": [],
      "approval_required": true
    }

Allowed statuses: proposed, in_progress, needs_human_review, completed, failed, blocked.

A result marked completed means only that the assigned technical task completed. It does not mean a booking was approved, a user was verified, a payment was captured, or a deployment was authorized.

## 5. Event envelope

    {
      "event_id": "uuid",
      "event_type": "dar.booking.review_requested",
      "schema_version": "1.0",
      "occurred_at": "ISO-8601 timestamp",
      "source": "supabase",
      "tenant": "dar",
      "correlation_id": "uuid",
      "aggregate_type": "booking_request",
      "aggregate_id": "opaque-id",
      "sensitivity": "internal",
      "payload": {},
      "requires_human_approval": true
    }

Recommended initial event types:
- dar.listing.submitted
- dar.property_check.review_requested
- dar.identity_check.status_changed
- dar.booking.review_requested
- dar.booking.owner_decision_recorded
- dar.payment.webhook_verified
- imperator.task.completed
- imperator.task.failed

Do not emit an event that asserts identity/property verification unless it is produced by the authorized server-side verification workflow.

## 6. Booking review data flow (synthetic test first)

1. Authenticated client submits a booking request to the Dar backend.
2. Server derives the listing owner from the authoritative listing record; never trust a client-supplied owner ID.
3. Server validates authentication, listing state, identity/property-check states, and idempotency.
4. Server stores a pending booking request and appends an audit event.
5. Server emits a minimal dar.booking.review_requested task/event containing an opaque booking reference.
6. Worker claims the task atomically, performs completeness review only, and returns the expert result envelope.
7. Backend validates the result schema and stores it as a review suggestion.
8. Authorized human/owner workflow makes the actual decision.
9. Every state transition is auditable and idempotent.

No AI worker may approve/reject a booking, change prices, cancel reservations, authorize a payment, or mark identity/property checks verified.

## 7. Delivery guarantees and failure handling

- At-least-once delivery is expected; consumers must be idempotent.
- Use unique event_id and unique (consumer, event_id) processing records.
- Use database transactions for state change plus outbox insertion where supported.
- Retry transient failures with exponential backoff and a bounded attempt count.
- Move exhausted tasks to a dead-letter state for human review.
- Never silently drop a task.
- Use a lease/claim timeout so abandoned tasks can be recovered.
- Keep event ordering scoped to an aggregate where ordering matters.
- Verify webhook signatures before accepting payment events.

## 8. Security and privacy boundaries

- Service-role credentials stay server-side and are never sent to browser clients or AI workers.
- Each worker gets only the minimum scoped credential needed for its task.
- Use RLS for user-facing access; privileged state transitions happen through authorized server-side functions.
- Separate development, staging, and production projects and credentials.
- Redact secrets and sensitive personal data from logs.
- Store provider verification references/statuses where possible, not raw biometric or identity artifacts.
- Apply retention and deletion policies based on applicable jurisdiction and provider contract.
- Payment status is updated only after verified provider events or trusted server-side retrieval.

## 9. Observability and audit fields

Every task/event processing record should retain:
- task/event ID;
- tenant and project;
- correlation ID;
- schema version;
- source and destination;
- created/claimed/completed timestamps;
- attempt count;
- worker identity;
- status and error code;
- evidence references;
- approval actor and timestamp when applicable.

Do not store secret values or full sensitive payloads in the audit log.

## 10. Acceptance tests before any live integration

- Invalid schema is rejected.
- Unauthenticated request is rejected.
- Duplicate event/task is processed once logically.
- Retry after worker crash does not duplicate state transitions.
- Worker cannot invoke unrelated tools or mutate protected records.
- Prompt-injection text in user content cannot override worker policy.
- Stale/rejected identity or property checks do not pass.
- Client-supplied owner ID is ignored; server derives owner from listing.
- Payment webhook with invalid signature is rejected.
- No event contains secrets, raw card data, raw identity documents, or biometric templates.
- Human approval is required for consequential actions.
- End-to-end test uses synthetic data in an isolated non-production environment.

## 11. Implementation sequence

1. Review this contract with the Supabase engineer and reconcile it with the actual existing task schema and migrations.
2. Confirm the correct non-production Supabase project and inspect current schema/RPCs without writing.
3. Agree on a single versioned schema and ownership map.
4. Implement the outbox/task queue and worker contract in isolated development.
5. Add deterministic tests and failure simulations.
6. Connect the frontend only after server contracts are stable.
7. Obtain explicit approval before applying migrations or deploying any service.

## 12. Open decisions

- Confirm whether Dar absorbs Global Real Estate AI or remains separate.
- Confirm the authoritative Supabase organization/project for Dar.
- Confirm whether Firebase remains the system of record for Global Real Estate AI.
- Confirm event transport choice: Supabase outbox + GitHub Actions worker initially, or another queue service.
- Confirm retention periods, jurisdictions, and human reviewer roles.
