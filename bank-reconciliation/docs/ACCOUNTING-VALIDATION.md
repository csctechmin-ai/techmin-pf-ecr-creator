# Accounting Validation and Control Notes

## Canonical sign convention

Bank statement signed effect = credit − debit.

Book bank-ledger signed effect = debit − credit.

A transaction can be considered a candidate only when bank and book signed effects agree. All internal monetary values are integer paise.

## Bank statement integrity

When opening balance and running balances are provided, the application checks the expected sequence. When opening and closing balances are entered, it checks opening balance plus transaction movement against closing balance.

## Book ledger integrity

The selected bank ledger is filtered and normalised separately. The engine must not use the counterparty ledger line to infer the bank effect. Voucher labels are descriptive only; debit/credit effect is determined from the selected bank ledger posting.

## Matching status

- Proposed: deterministic engine has identified a candidate; not approved.
- Approved: a user has explicitly approved the match.
- Rejected: user rejected the candidate; records return to the unmatched queue.
- Manual match: user selected a pair with identical signed amounts and direction.

## Adjustment suggestions

For bank-only debit (e.g. bank charges): proposed counter-ledger debit; bank-ledger credit.

For bank-only credit (e.g. interest received): bank-ledger debit; proposed counter-ledger credit.

These are suggestions only. The user must confirm the proper account, tax treatment, supporting document and accounting period before exporting/posting an entry.

## Limitations

The application does not post to Tally or other accounting systems. It does not certify tax eligibility, identify fraud, or guarantee completeness solely from a zero BRS difference. All final statements require professional review.
