# Lina Tech — Financial Records Starter Templates

**Status:** Templates for review and manual preparation; not a live ledger.

## Required record fields

| Field | Meaning |
|---|---|
| record_id | Unique internal identifier |
| record_type | income, expense, fee, refund, receivable, payable, transfer |
| date | Transaction or document date |
| description | Plain-language explanation |
| amount | Numeric amount, stored as decimal |
| currency | ISO 4217 currency code, e.g. DZD, EUR, USD |
| account_alias | Safe nickname only; never a password or full account number |
| counterparty | Person or organization, if relevant |
| status | draft, pending, verified, reconciled, disputed, cancelled |
| evidence_type | receipt, invoice, statement, provider_confirmation, owner_note |
| evidence_ref | Private file reference, not a public URL |
| source | manual, uploaded_document, official_provider_export |
| reviewed_at | Review timestamp, if reviewed |
| notes | Assumptions and unresolved questions |

## Example CSV header

```csv
record_id,record_type,date,description,amount,currency,account_alias,counterparty,status,evidence_type,evidence_ref,source,reviewed_at,notes
```

## Daily procedure

1. Capture the entry without changing the source document.
2. Assign type, date, amount, and currency.
3. Attach a private evidence reference.
4. Mark it pending until the evidence is checked.
5. Check for duplicates and inconsistent amounts.
6. Present exceptions and totals to the owner.
7. Reconcile only against an official statement or provider export.

## Bank and payment-provider preparation checklist

- Confirm the provider officially serves the user's country and intended business type.
- Check official identity, address, business, tax, and beneficial-owner requirements.
- Confirm supported currencies, receiving methods, withdrawal routes, fees, limits, and settlement times.
- Identify restrictions, chargeback rules, account closure conditions, and support channels.
- Prepare only the documents requested by the provider; submit them personally through its official secure channel.
- Never share passwords, PINs, CVVs, OTPs, recovery codes, or private keys with Lina or in chat.

## Monthly close checklist

- [ ] All income and expense entries have a currency and date.
- [ ] Receipts and invoices are indexed.
- [ ] Duplicate records are reviewed.
- [ ] Pending and disputed items are separated.
- [ ] Bank/provider statement balances are matched.
- [ ] Fees and refunds are separately categorized.
- [ ] Opening balance + inflows - outflows = closing balance is checked per account and currency.
- [ ] Owner reviews and signs off on the report.

## Important

Do not combine different currencies without a dated, documented exchange rate. Do not infer bank balances from screenshots alone. Do not treat an expected payment as received. These templates are not a substitute for professional accounting or legal advice.
