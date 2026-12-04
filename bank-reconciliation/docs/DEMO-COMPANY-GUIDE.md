# TECHMIN Bank Reconciliation v1.2.0 — Demo company walkthrough

## Important: fictional training data only
All company names, banks, references, account suffixes and transactions in this demo are invented. No customer or bank data is supplied. **Do not use these records for a real client or post any demo adjustments into Tally.**

## Quick start — built-in demo
1. Extract the complete ZIP to a folder and run `START-LOCAL-WINDOWS.bat`.
2. Open the application at the address shown (normally `http://127.0.0.1:8000`).
3. **If you have already entered real client records, click Backup first and keep the backup safely.**
4. Click **▶ Load demo companies** in the top bar. Read the warning. Loading the demo **replaces the entire local workspace**. If records already exist, the application asks for two confirmations.
5. The application reloads with **DEMO - Malabar Trading Co.** selected. Select the other company using **Switch project** on the Dashboard.
6. Go through Dashboard, Transaction matching, Review & exceptions, Outstanding items, Audit trail, Reports and Advanced operations. The five Malabar match groups and four Cochin match groups are already approved for demonstration. Open bank charges, interest and cheque items remain intentionally unresolved.
7. Use the matching screen to inspect how each approved group links to bank and book transactions. For practice, you can change records or rerun matching, but do not interpret a new zero difference as accounting approval.
8. To restore your real work, use Settings & backup → Restore JSON backup and select the backup taken in Step 3. Restoring replaces the workspace again.

## Sample company 1 — Malabar Trading Co.
- Bank: Federal Bank, Current Account ending 1001.
- Period: 1–30 November 2026.
- Opening bank and book balances: ₹1,00,000.00.
- Bank statement: 7 rows; book ledger: 6 rows.
- Five matching groups are approved, including NEFT/UPI and a cleared cheque.
- Two bank-only items: service charge ₹590.00 and interest credit ₹120.00.
- One book-only item: cheque CHQ-10022 for ₹3,000.00, issued but not yet presented.
- Closing bank balance: ₹1,00,530.00. Closing book balance: ₹98,000.00.
- Adjusted bank balance after ledger-only items and bank-only effects: ₹98,000.00.
- Adjusted book balance after bank-only and ledger-only effects: ₹1,00,530.00.
- **Calculated BRS difference: ₹0.00**. The adjusted figures above follow the software's two-sided reporting convention; verify the accounting interpretation independently.

## Sample company 2 — Cochin Services LLP
- Bank: State Bank of India, Operating Account ending 2002.
- Period: 1–30 November 2026.
- Opening bank and book balances: ₹2,50,000.00.
- Bank statement: 5 rows; book ledger: 5 rows.
- Four matching groups are approved.
- One bank-only item: bank service charge ₹295.00.
- One book-only item: cheque BETA-CHQ-43 for ₹2,000.00, not yet cleared.
- Closing bank balance: ₹2,67,205.00. Closing book balance: ₹2,65,500.00.
- **Calculated BRS difference: ₹0.00**.

## Practise importing files manually
Each company has a `*-bank-statement.csv` and `*-tally-bank-ledger.csv` in `samples/demo-company/`. These are **training CSVs**, not authentic Tally exports or bank-issued statements. Create a separate new project, enter the correct company and dates, then use Import files to read each CSV. Confirm the Date, Narration, Reference, Cheque, Debit, Credit and Balance fields. Map the ledger account name, confirm the bank ledger in Ledger mapping centre, run matching, and review all proposals.

## Demo data files
- `DEMO-ALPHA-bank-statement.csv`
- `DEMO-ALPHA-tally-bank-ledger.csv`
- `DEMO-BETA-bank-statement.csv`
- `DEMO-BETA-tally-bank-ledger.csv`
- `TECHMIN-DEMO-WORKSPACE.json` — prefilled workspace used by the Load demo companies button. Can also be restored via Settings & backup.
- `DEMO-EXPECTED-RESULTS.json` — expected counts and BRS values for automated testing.

## Training tasks
1. Find a matched NEFT receipt using Transaction search.
2. Locate bank-only interest and bank charges in Review & exceptions.
3. Review the cheque register and check which cheques are still issued.
4. Open the suspense register and assign a follow-up action.
5. Inspect the Audit trail and Import history.
6. Generate a BRS and export a transaction report.
7. Change the reconciliation calendar status and then restore the original demo workspace if needed.
8. Export a workspace backup before clearing any data.

## Privacy and limitations
Demo data is stored in the browser, just like normal project data. It is not encrypted by the application and is not a substitute for authenticated user accounts. The local audit history is editable by someone with browser-profile access. The demo does not prove live-bank format compatibility, PDF/OCR accuracy, or Tally posting compatibility.
