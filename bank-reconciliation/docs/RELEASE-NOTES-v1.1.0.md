# TECHMIN Bank Reconciliation v1.1.0 — Release Notes

**Release:** 1.1.0  
**Release type:** Advanced workflow upgrade  
**Architecture:** Local-first browser application; no Techmin accounting-data server.

## Added

- Company and bank-account register with company, bank, nickname and optional last-four identifier.
- Advanced transaction search across imported bank and book entries, including source and unresolved filters.
- Cheque register with issued/deposited type, status tracking, age calculation and scan of imported cheque references for review.
- Unpresented cheque visibility remains available through the existing outstanding-items view; cheque register provides operational status tracking.
- Suspense register for unresolved transactions, with account, reason, owner, ageing and resolution status.
- Rule-based bank-charge and interest identification with editable keywords and ledger names; suggestions create unapproved adjustment drafts only.
- One-click auto reconciliation (run matching followed by controlled approval) using a confidence threshold, unique transaction allocation and date tolerance; exact-reference bulk approval.
- Reconciliation calendar with period statuses and period locking. Locked project periods block imports, matching and match approval until reopened.
- Explicit save-reconciled-data action and JSON export of the saved reconciliation snapshot.
- Import history for bank and ledger imports, PDF text extraction and Tally XML inspection/conversion.
- Text-based PDF extraction with scanned-PDF OCR fallback using Tesseract.js. A review CSV draft can be generated from extracted text; all generated rows are marked for review.
- Tally XML voucher inspection, voucher-line-to-CSV conversion, and draft journal voucher XML export for approved adjustments.
- Email-ready reconciliation summary through the user's mail handler, plus downloadable text summary.
- Audit events for new operations, including actor label, timestamps and action details.

## Existing functionality retained

- Integer-paise matching engine, reference/amount/date/narration matching, bounded grouped matching, manual group matching, mapping profiles, bank integrity checks, BRS, adjustment drafts, backup/restore and existing Excel/CSV workflows.

## Important accounting controls

- Matching does not post to Tally or alter source accounting books.
- Auto-approval is limited to unique candidates meeting the configured rules; all other transactions remain for review.
- Bank-charge and interest identification produces suggestions, not postings.
- PDF OCR and PDF-to-CSV parsing are assistive extraction workflows. Every extracted transaction must be checked against the original bank statement.
- Tally XML import conversion and export are drafts. Validate generated XML in a Tally test company and confirm ledger polarity, voucher type, date format and company name before live import.
- Audit history is browser-local and is not tamper-proof or a substitute for server-side immutable audit controls.

## Compatibility and dependencies

- Excel support: SheetJS CDN.
- PDF extraction: PDF.js CDN.
- OCR fallback: Tesseract.js CDN and English language data; requires internet access for first-time library/language retrieval.
- CSV workflows remain local. The browser must permit local storage / IndexedDB.

## Upgrade

1. Download and extract the complete v1.1.0 ZIP.
2. Back up the v1.0.0 workspace using the in-app Backup button.
3. Open the new version using `START-LOCAL-WINDOWS.bat` or serve the folder from localhost.
4. Restore the JSON backup if needed.
5. Validate one prior closed period and compare the BRS to an accountant-prepared statement before using live client data.
