# WASL Business Operating System — Phase 1

## Purpose
Create one operating model for the WASL portfolio: project registry, revenue streams, scenario forecasts, cost visibility, and evidence-based prioritization. The first implementation is a deterministic planning engine. It is not a payment processor, accounting ledger, investment adviser, or autonomous money manager.

## Portfolio modules
1. WASL DAR: property and accommodation discovery, verified listings, agency subscriptions, featured listings, and (only after legal/payment review) booking commissions.
2. WASL Business: agency/vendor workspaces, lead and listing management, and business subscriptions.
3. WASL Digital Market: digital services, subscriptions, and seller/buyer workflows.
4. WASL Queen: task orchestration, operational reporting, risk review, and approval requests.

## Revenue model
Each project declares revenue streams with monthly unit assumptions, unit prices, and variable cost per unit. Project-level assumptions include fixed costs, refund rate, and platform fee rate. The engine calculates:
- gross revenue = sum(units × price)
- refunds = gross revenue × refund rate
- net revenue = gross revenue − refunds
- variable costs = sum(units × variable cost per unit)
- platform fees = net revenue × platform fee rate
- total costs = variable costs + fixed costs + platform fees
- contribution profit = net revenue − total costs

Contribution profit is not net income. It excludes any unentered taxes, salaries, marketing, legal/accounting, payment provider charges not represented in the fee rate, foreign exchange, chargebacks, and other overhead.

## Scenario defaults
- Conservative: 60% of base volume and 95% of base price.
- Base: 100% of entered assumptions.
- Growth: 150% of base volume and 105% of base price.

These are planning stress cases, not market forecasts. Replace them with measured conversion, churn, booking, pricing, and cost data as the pilot produces evidence.

## First pilot
Start with WASL DAR in one Algerian service area. Validate supply before spending heavily on acquisition:
- interview and onboard a small cohort of agencies/hosts;
- verify listing ownership and quality;
- measure qualified inquiries, response time, conversion, cancellations, and repeat use;
- test willingness to pay for agency tools and promoted listings;
- do not collect booking money until the legal model, provider, refund handling, and reconciliation are approved.

## Prioritization score
Score each proposed project from 1–5 for customer pain, evidence of demand, time to first revenue, contribution margin potential, operational complexity (reverse score), legal/payment complexity (reverse score), and strategic reuse. Record evidence and confidence beside every score. Do not rank a project using revenue potential alone.

## Operating controls
- All forecasts are assumption-based and labeled as such.
- Currency is explicit per project; do not add unlike currencies without an FX source and timestamp.
- No live payments, bank transfers, trading, production database writes, or production deployments are enabled by this engine.
- No credentials are embedded in project assumptions or forecast inputs.
- Every material forecast change should be recorded with author, timestamp, source, and reason when persistence is added.

## Next engineering phases
1. Add a project/assumption registry and an authenticated dashboard.
2. Add durable task storage and server-side approvals bound to exact action parameters and resource hashes.
3. Add read-only analytics integrations with explicit scopes.
4. Add a mobile control room, audit trail, and emergency stop.
5. Run security and commercial pilot reviews before any production integration.
