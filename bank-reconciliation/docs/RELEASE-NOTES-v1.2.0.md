# TECHMIN Bank Reconciliation — Release notes v1.2.0

Release date: 28 November 2026

## Added
- One-click **Load demo companies** action in the top bar, with explicit confirmation before replacing any browser workspace.
- Two fully fictional demo companies with distinct bank accounts, bank statement and bank ledger transactions, approved example matches, unresolved bank-only and ledger-only items, cheque registers, suspense follow-ups, calendar review statuses, audit records and import history.
- Four CSV source files and one prefilled JSON workspace to reproduce the demonstrations.
- Machine-readable expected BRS results and automated demo regression tests.
- `DEMO-COMPANY-GUIDE.md` with a simple training walkthrough and expected results.

## Fixed
- Rehydration of transaction date objects when opening a saved workspace, restoring a backup or switching projects. This prevents date-based matching from failing after JSON restore.

## Documentation updated
- `USER-GUIDE.md`, `ERROR-CODES-AND-SOLUTIONS.md`, `README.md` and this release notes document.
- Detailed Word/PDF user guide updated with the new demo workflow.

## Testing
- Existing reconciliation, import, matching, mapping, DOM and advanced operations tests.
- New test verifies both demo companies, CSV round-trip, expected matching counts, BRS results, cheque and suspense records, audit and import history.
- JavaScript syntax and ZIP integrity checks.

## Important limitations
- The demo contains **synthetic data only**. Do not use it for actual accounting or post its sample journals.
- Loading the demo **replaces existing local browser workspace data**. Export a backup first.
- The demo does not certify live bank PDFs, OCR, Tally XML imports or Tally posting.
- No server-side accounts, immutable audit log, bank API or automatic email sending is provided.
- The application is a local-first reconciliation tool, not a centrally hosted multi-user accounting system.
