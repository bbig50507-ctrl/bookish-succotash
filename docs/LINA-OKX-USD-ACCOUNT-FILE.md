# Lina Tech — OKX USD Account File

**File status:** Prepared template; no exchange connection and no transactions performed.  
**Account label:** OKX  
**Reporting currency:** USD  
**Owner:** WASL project owner (details intentionally not stored here)  
**Last reviewed:** 2026-12-30

## 1. Purpose

This file is a private-workflow template for organizing owner-provided OKX account records in USD. It is not an account statement, proof of balance, investment recommendation, or confirmation that any funds are available.

## 2. Account profile

| Field | Value |
|---|---|
| Provider | OKX |
| Account alias | OKX — main (editable nickname) |
| Reporting currency | USD |
| Account holder | To be confirmed by owner; do not store identity documents here |
| Account status | Not verified |
| Connection status | Not connected |
| Transaction capability | Disabled in Lina |
| Statement period | To be selected |
| Last statement date | Not supplied |
| Verified USD balance | Not supplied |

## 3. Records Lina can organize

- Deposits and withdrawals shown in an owner-provided export.
- Trading fees, funding fees, and other charges shown in the source record.
- Internal transfers, kept distinct from external deposits and withdrawals.
- Asset balances and their source-reported USD valuation, with timestamp and valuation source.
- Pending, completed, failed, and cancelled statuses exactly as shown by the provider.
- Supporting statement/export references stored in a private location.

## 4. Ledger template

| Date/time (UTC) | Record type | Asset | Amount | USD value | Fee | Status | Source reference | Review |
|---|---|---|---:|---:|---:|---|---|---|
| — | — | — | — | — | — | Not supplied | — | Not reviewed |

CSV header:

```csv
record_id,datetime_utc,record_type,asset,amount,usd_value,fee_amount,fee_asset,status,txid_or_order_ref,source_file_ref,valuation_timestamp,review_status,notes
```

## 5. Reconciliation rules

1. Import only an official OKX statement/export or a record explicitly supplied by the owner.
2. Preserve the original file unchanged and store a private evidence reference.
3. Record the source timezone and normalize the ledger timestamp to UTC without losing the original timestamp.
4. Never convert asset quantities to USD without recording the valuation source and timestamp.
5. Keep trading activity, funding activity, internal transfers, and external movements in separate categories.
6. Do not count internal transfers as income or expenses.
7. Match deposits/withdrawals to transaction references where available; mark unmatched items for review.
8. Do not infer a balance from a screenshot or chat message. Use a dated official statement for reconciliation.
9. Keep pending and completed records separate.

## 6. Documents to prepare

- [ ] Dated OKX account statement or transaction export (CSV/PDF) for the selected period.
- [ ] Funding/deposit/withdrawal history export if separate from the account statement.
- [ ] Trading and fee history export if needed for the reporting period.
- [ ] Owner's notes for any transfer that cannot be matched.
- [ ] USD valuation source and timestamp for non-USD assets, if a USD summary is required.

## 7. Privacy and security

Never provide Lina with an OKX password, passkey, 2FA code, email/SMS verification code, API secret, private key, recovery phrase, or wallet seed. Do not place credentials, API keys, QR codes, full account identifiers, or unredacted identity documents in GitHub or chat.

If an API integration is considered later, it must be separately reviewed, read-only by default, scoped to the minimum permissions, and stored in a managed secret store. Withdrawal/trading permissions must not be enabled for Lina.

## 8. Current status and next step

**Current status:** Empty account file. No OKX data has been imported, no account has been connected, and no funds have been moved.

**Next step:** The owner may provide a redacted OKX statement/export for the chosen period. Lina can then classify records, prepare a USD summary, identify missing evidence, and produce a reconciliation draft for owner review.
