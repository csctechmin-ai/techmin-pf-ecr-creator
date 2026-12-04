# Accounting Method and BRS Controls

## 1. Sign convention

All values are integer paise (or the smallest currency unit).

- Bank statement debit/withdrawal: negative bank effect.
- Bank statement credit/deposit: positive bank effect.
- Book bank-ledger debit: positive bank effect (bank asset increases).
- Book bank-ledger credit: negative bank effect (bank asset decreases).

The normalised bank effect is the only amount used for transaction matching. A payment voucher or receipt voucher label is descriptive only; the selected bank ledger's actual debit/credit posting determines direction.

## 2. Transaction matching

Matching order:

1. Exact signed amount and exact normalised reference/cheque number.
2. Exact signed amount and a unique ledger candidate within the configured date tolerance.
3. Exact signed amount and unique narration/party similarity candidate (manual review).
4. Unique one-bank-to-many-ledger combination, bounded to four component entries.
5. Unique many-bank-to-one-ledger combination, bounded to four component entries.

The grouped search is bounded to a candidate pool of 40 entries and a maximum search-node budget. If more than one combination is possible, no unique grouped match is proposed. Candidate scores explain the rule basis; they are not statistical probabilities.

## 3. Approval rules

- A proposed match is not an approved match.
- An approved match is excluded from the unresolved bank/ledger sets.
- Rejected proposals return to the unresolved sets.
- Previously approved matches are carried across a matching rerun only when all transaction fingerprints remain unchanged and the signed group totals still agree.
- No journal is posted by this application.

## 4. BRS formulas

Let:

- `BC` = closing balance as per bank statement.
- `LC` = closing balance as per book bank ledger.
- `BO` = total signed effect of unresolved bank-only transactions.
- `LO` = total signed effect of unresolved book-only transactions.

Then:

`Adjusted bank balance (reconciled to books) = BC − BO + LO`

`Adjusted book balance (reconciled to bank) = LC + BO − LO`

`Difference = Adjusted bank balance − LC`

This is algebraically equivalent to `BC − Adjusted book balance`. Both adjusted balances should agree when the source balances and reconciling-item classification are correct.

Only approved matches are excluded from unresolved transactions. Proposed matches remain visible as unresolved until a person approves them. Since a correctly proposed match has equal signed bank and ledger effects, those two unresolved effects offset in the BRS formula, but their approval status remains pending.

## 5. Statement integrity

Where available, the application checks:

- Opening balance plus credits less debits against closing balance.
- Running balance progression.
- Invalid/missing transaction dates.
- Invalid monetary values and missing direction indicators.
- Rows with both debit and credit populated.
- Duplicate candidates.

An integrity warning does not necessarily mean the statement is wrong; it means the source or mapping needs review. A zero difference is not proof of completeness.

## 6. Ledger integrity

The selected bank ledger must be explicitly confirmed. The selected ledger's debit/credit effect is used. A voucher/daybook export must include the selected bank ledger posting line; a supplier/customer counterparty line alone is insufficient to infer bank movement.

Opening/closing roll-forward checks are warnings unless an invalid transaction or mapping blocks matching. The accountant must investigate all warnings.

## 7. Adjustment suggestions

- Bank-only debit: proposed debit to a selected expense/clearing account and credit to bank ledger.
- Bank-only credit: proposed debit to bank ledger and credit to a selected income/clearing account.

GST, TDS, expense recognition, income classification, tax eligibility and supporting-document requirements are not inferred automatically. All suggested entries require human review and must be exported/posted separately in the accounting system.
