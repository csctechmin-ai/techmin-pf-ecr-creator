# Tally Prime Import Guide

## Recommended source report

For the most dependable first reconciliation, export the selected bank ledger from Tally Prime to Excel or CSV. Include voucher date, voucher number, voucher type, particulars/narration, debit, credit, cheque/reference and running balance where available.

## Single-ledger export

1. Export the Federal Bank / SBI / HDFC bank ledger for the required period.
2. Upload the export under Book Ledger.
3. Keep **This file contains only the selected bank ledger** checked.
4. Enter the exact ledger name from Tally.
5. Map Date, Debit and Credit. Map Voucher Number, Voucher Type, Particulars, Narration and Reference when available.
6. Confirm the imported preview and mapping centre.

A single-ledger report may not include a ledger-name column. In this case the entered ledger name is attached to each imported bank-ledger posting.

## Multi-ledger export

If the exported file contains multiple ledger accounts, uncheck single-ledger mode and map the actual ledger/account column. The application filters the selected bank ledger account from the imported rows.

Do not map a party/particulars column as the ledger-account column unless the file genuinely uses it for account names.

## Voucher/daybook exports

A voucher register or daybook may contain multiple rows per voucher. The import adapter carries forward blank voucher date, voucher number and voucher type cells to continuation rows. The selected bank ledger's own posting row must be included. If the export contains only supplier/customer counterpart lines and omits the bank ledger line, the bank effect cannot be derived safely.

## Debit and credit interpretation

For the selected bank ledger:

- Debit increases the book bank balance.
- Credit decreases the book bank balance.

For the bank statement:

- Credit increases the bank balance.
- Debit decreases the bank balance.

The engine converts both to signed bank effects and matches only same-direction effects.

## Final checks

- Compare opening and closing balances.
- Check voucher dates and references.
- Review rows with both debit and credit populated.
- Review blank or unrecognised Dr/Cr indicators.
- Review every proposed match and grouped match.
- Do not treat a zero difference as proof that all transactions are correct.
