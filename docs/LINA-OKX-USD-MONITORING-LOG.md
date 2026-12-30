# Lina Intelligence — OKX USD Monitoring Log

**Task:** External account monitoring 001  
**Provider:** OKX  
**Reporting currency:** USD  
**Status:** Awaiting owner-supplied official statement  
**Connection:** Not connected  
**Financial actions:** Disabled  
**Last updated:** 2026-12-30

## 1. Purpose and scope

This file defines a read-only reconciliation workflow for an owner-provided OKX statement/export. It does not connect to OKX, authenticate to an account, execute trades, deposit, withdraw, transfer, or change account settings.

No balance, transaction, or income is considered verified until supported by an official statement/export and reconciled.

## 2. Owner workflow

1. Sign in to OKX directly using the owner's normal trusted device and route.
2. Open the account's available transaction history, funding/trading history, or statement/export area.
3. Select the period needed for review and export CSV where available; PDF is also acceptable.
4. Keep the original export unchanged and note its export date, timezone, and covered period.
5. Before sharing, redact identity details, full account identifiers, addresses, QR codes, and unrelated sensitive counterparties. Keep dates, assets, amounts, fees, statuses, and transaction references needed for reconciliation.
6. Upload the redacted file in this conversation. Never send passwords, passkeys, OTPs, PINs, CVVs, API secrets, private keys, seed phrases, or recovery codes.
7. Review the extracted records, classify them, and mark any ambiguity for owner confirmation.

## 3. Monitoring ledger schema

| Field | Description |
|---|---|
| record_id | Local unique record identifier |
| datetime_utc | Event time normalized to UTC; preserve original timezone separately |
| record_type | Deposit, withdrawal, trade, conversion, internal transfer, fee, reward, adjustment, other |
| asset | Original asset ticker |
| amount | Signed amount in original asset units |
| usd_value | USD value, only when supported by statement or documented valuation |
| fee_amount | Fee amount |
| fee_asset | Asset used for fee |
| status | Completed, pending, failed, cancelled, unknown |
| txid_or_order_ref | Redacted or partial reference sufficient for matching |
| source_file_ref | Source filename and row/page reference |
| valuation_timestamp | Timestamp of USD valuation, if applicable |
| review_status | Unreviewed, matched, needs_owner_review, verified, excluded |
| notes | Explanation and evidence |

## 4. Reconciliation rules

- Keep deposits, withdrawals, trades, conversions, fees, rewards, and internal transfers separate.
- Do not count internal transfers between the owner's own accounts as income or expense.
- Do not count pending, failed, or cancelled movements as completed cash flow.
- Do not infer balances from screenshots or isolated transaction rows.
- Do not convert asset quantities to USD without a traceable source and valuation timestamp.
- Avoid double-counting trade legs, fees, and transfers.
- Preserve the source row/page reference for every normalized record.
- Flag missing timestamps, unknown statuses, duplicate references, and unexplained balance differences.
- Report gross flows, fees, net flows, and closing balance separately where the source supports them.

## 5. Session monitoring checklist

- [ ] Official export received
- [ ] Source period and timezone recorded
- [ ] Original file preserved
- [ ] Sensitive personal information redacted
- [ ] File format and completeness checked
- [ ] Rows parsed and categorized
- [ ] Duplicate records checked
- [ ] Statuses checked
- [ ] USD valuation source and timestamp recorded
- [ ] Opening/closing balance reconciled, if present
- [ ] Exceptions listed for owner review
- [ ] Summary prepared and verified

## 6. Initial monitoring status

| Item | Current status |
|---|---|
| Official statement | Not received |
| Verified balance | Not available |
| Transaction rows | None imported |
| USD valuation | Not available |
| Reconciliation | Not started |
| External connection | Not connected |
| Financial execution | Disabled |

## 7. Report output

Once a statement is supplied, prepare:
1. Statement coverage and source-quality summary.
2. Opening and closing balances, if present in the source.
3. Deposits and withdrawals by asset and USD value.
4. Trades/conversions and fees, separately.
5. Pending/failed/cancelled items.
6. Reconciliation differences and duplicate/ambiguous entries.
7. Owner decisions required.

**Approval boundary:** This workflow is read-only analysis of owner-provided records. Any future account integration must be separately authorized, use least-privilege read-only access, and must never include withdrawal or trading permissions.
