# TECHMIN Bank Reconciliation v2.0.0 — Error codes and solutions

Every message carries a code in square brackets. Quote the code when you ask for help; never send sign-in codes, bank passwords or full account numbers. Severity: INFO (nothing lost), WARN (check before relying on the result), ERROR (the action did not complete), CRITICAL (data may be at risk — download a backup now).

This file is generated from js/error-codes.js, which also drives the in-app Error codes page.

## Account

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-ACC-001 | ERROR | You are not signed in, or your sign-in has ended. | Sign in again with the code e-mailed to you. Your workspace in this browser is not affected. |
| TBR-ACC-002 | ERROR | The sign-in code was wrong, has expired or was already used. | Ask for a new code and use the newest e-mail only. Codes are single-use and expire quickly. |
| TBR-ACC-003 | ERROR | Too many codes or attempts in a short time. | Wait for the time shown and try again. This protects your account from guessing. |
| TBR-ACC-004 | ERROR | The Techmin service could not be reached. | Check your internet connection. Work already saved in this browser stays available after you sign in again. |
| TBR-ACC-005 | ERROR | This account has been disabled by Techmin. | Contact Techmin support from the Help page. Download a backup of your workspace if you still can. |

## Import

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-IMP-001 | ERROR | No file selected. | Select the bank statement or ledger export and retry. |
| TBR-IMP-002 | ERROR | Unsupported file type. | Use CSV, TSV, XLSX or XLS for standard imports. PDF files are processed in Advanced operations. |
| TBR-IMP-004 | ERROR | Excel library unavailable. | Check internet access and reload; the SheetJS library is loaded from its official CDN. Use CSV if offline. |
| TBR-IMP-005 | WARN | Header row not detected or incorrect. | Set the physical header-row number, choose the correct worksheet and confirm the column mapping. |
| TBR-IMP-006 | ERROR | Required date or amount mapping missing. | Map transaction date and either debit + credit or amount + direction columns. |
| TBR-IMP-007 | WARN | Invalid date rows. | Correct the source date values or choose the correct DMY/MDY date format. |
| TBR-IMP-008 | WARN | Invalid debit/credit direction. | Check debit and credit columns, remove negative values from separate debit/credit columns, or map amount plus direction correctly. |
| TBR-IMP-009 | ERROR | No usable transaction rows. | Check the selected sheet, header offset, filters and mapped columns. |
| TBR-MAP-001 | ERROR | Bank ledger mapping not confirmed. | Open Ledger mapping centre, select the correct bank ledger and confirm. |
| TBR-MAP-002 | WARN | Multiple candidate ledgers. | Review account names and select only the bank ledger for this account. |

## File

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-IMP-003 | ERROR | File exceeds the import limit. | Split the statement or ledger into smaller date ranges. Standard import limit is 50 MB; PDF extraction limit is 30 MB. |

## Match

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-MATCH-001 | ERROR | Both statement and ledger are required. | Import both files and confirm ledger mapping before matching. |
| TBR-MATCH-002 | ERROR | Invalid transactions blocked matching. | Resolve invalid dates, amounts, debit/credit directions or balances, then rerun. |
| TBR-MATCH-003 | WARN | Ambiguous match candidates. | Review the candidate list and match manually only after verifying source evidence. Never approve on amount alone when several candidates exist. |
| TBR-MATCH-004 | ERROR | Manual match signed amounts differ. | Check whether bank statement and book ledger debit/credit directions were mapped correctly. |

## Brs

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-BRS-001 | WARN | BRS difference is not zero. | Check opening/closing balances, bank charges, interest, outstanding cheques, deposits in transit, omitted rows and duplicate imports. Do not force a zero difference. |
| TBR-BRS-002 | WARN | Balance roll-forward mismatch. | Compare each running balance with the prior balance plus or minus the transaction; inspect date order and sign convention. |
| TBR-LOCK-001 | INFO | Reconciliation period is locked. | Open Advanced operations, select the period and change status from LOCKED to IN PROGRESS/REVIEW after authorised review. |

## Pdf

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-PDF-001 | ERROR | PDF extraction library unavailable. | Check internet access, allow the CDN in browser/network policy and retry. |
| TBR-PDF-004 | WARN | PDF review CSV has no candidate rows. | The bank layout may not match the parser. Prepare a correctly structured CSV and import it through Import files. |

## Ocr

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-PDF-002 | WARN | PDF contains no selectable text. | OCR fallback will be attempted. If OCR fails, use a bank-generated CSV/XLSX. |
| TBR-PDF-003 | WARN | OCR output inaccurate. | Use a higher-quality scan, rotate/deskew pages and verify every value manually. OCR output is review-only, not accounting evidence. |

## Tally

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-TALLY-001 | ERROR | Tally XML is malformed. | Re-export XML from Tally and make sure the file is complete and valid XML. |
| TBR-TALLY-002 | ERROR | No voucher ledger-entry nodes. | Export voucher data with ledger entries, not only voucher headers or masters. |
| TBR-TALLY-003 | WARN | Tally CSV date/sign values require review. | Check YYYYMMDD date conversion and bank-ledger debit/credit polarity in the imported CSV. |
| TBR-TALLY-004 | ERROR | Tally rejects the generated journal XML. | Test in a copy of the company; verify company name, date format, voucher type, ledger names and polarity. Never import an unverified draft into a live company. |

## Storage

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-STO-001 | CRITICAL | Browser storage unavailable or full — the last change was not saved. | Download a JSON backup now, close unused tabs and free browser storage. Avoid private browsing for real work. |
| TBR-STO-002 | ERROR | Restore rejected. | Make sure the file is a TECHMIN workspace backup below the 100 MB restore limit. Download a backup of current data before restoring. |
| TBR-STO-003 | INFO | Local history unavailable. | Browser history snapshots depend on IndexedDB. Use JSON backups or a save folder as your main backup. |
| TBR-FLD-001 | INFO | This browser cannot write to a folder you choose. | Use Chrome or Edge on a computer for folder saving, or download JSON backups regularly. Your work is still saved in this browser. |
| TBR-FLD-002 | WARN | Permission to the save folder needs to be given again. | Press “Allow folder again” in Settings & backup. Browsers ask again after a restart; the tool cannot do this silently. |
| TBR-FLD-003 | ERROR | Writing the workspace copy to your folder failed. | Check that the folder still exists and is not read-only, then choose it again. Download a JSON backup meanwhile. |

## Audit

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-AUD-001 | INFO | Audit actor shows a label, not a signed-in identity. | Entries made before v2.0.0 or in demo mode carry the reviewer label only. Entries made while signed in carry your verified e-mail. |
| TBR-AUD-002 | WARN | Activity could not be sent to the Techmin service yet. | It is kept in this browser and sent automatically when you are online and signed in. Your workspace audit trail is not affected. |

## Email

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-EML-001 | INFO | E-mail draft does not open. | Configure a default mail application or download the report and send it through webmail. The tool does not send mail itself. |

## Backup

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-BAK-001 | ERROR | Backup could not be created. | Free browser memory (close other tabs), try a smaller scope such as one company, or exclude source rows. |
| TBR-BAK-002 | WARN | Selected backup scope contains no projects. | Choose another company, project or employee, or use the full workspace scope. |

## Restore

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-RST-001 | ERROR | The file is not a TECHMIN Bank Reconciliation backup. | Choose a .json file downloaded from this tool (v1.1.0, v1.2.0 or v2.x). |
| TBR-RST-002 | CRITICAL | Backup integrity (SHA-256 checksum) check failed — the file was changed or damaged after download. | Do not restore this file. Use another copy of the backup. Contact support if every copy fails. |
| TBR-RST-003 | ERROR | Backup was made by a newer version of the tool. | Reload the page to get the latest version, then restore again. |
| TBR-RST-004 | ERROR | Demo backups cannot be restored into a real workspace. | Open demo mode first if you want to look at demo data. Real and demo data are always kept apart. |
| TBR-RST-005 | INFO | Some projects were skipped because the same project already exists. | Choose “Add and overwrite projects with the same ID” if the backup copy should replace them, after downloading a backup of the current workspace. |

## Employee

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-EMP-001 | ERROR | Employee name is required. | Enter the employee’s name. Other details are optional; keep only what you need. |
| TBR-EMP-002 | ERROR | Employee code already used. | Each employee code must be unique in this workspace. |
| TBR-EMP-003 | WARN | An archived employee cannot be assigned work. | Reactivate the employee first, or assign the project to someone else. |

## Network

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-NET-001 | INFO | You are offline. | Keep working — changes are saved in this browser. Activity is sent to the Techmin service when you are back online. |

## System

| Code | Severity | What it means | What to do |
|---|---|---|---|
| TBR-SYS-001 | ERROR | An unexpected error occurred. | Download a backup, reload the page and retry. If it repeats, send Techmin the code, the time and the steps — never send bank data or sign-in codes. |

## Demo

| Code | Severity | What it means | What to do |
|---|---|---|---|
| DEMO-001 | ERROR | Demo files cannot be loaded. | Reload the page. If you run a local copy, serve it from a web server; do not open index.html with a file:// address. |
| DEMO-002 | ERROR | Demo workspace has an invalid format. | Reload the page to fetch a fresh copy of the demo data. |
| DEMO-003 | ERROR | Browser could not save demo data. | Check browser storage permissions, free disk space and private/incognito mode. |
| DEMO-004 | INFO | Real workspace replaced by demo (v1.2.0 only). | From v2.0.0 the demo opens in a separate demo mode and never replaces your workspace. For v1.2.0 data, restore the backup made before loading the demo. |
| DEMO-006 | INFO | Sample matching results changed after rerun. | Verify date tolerance, mapping, changed transactions and approval statuses. Use Reset demo to start again. |
| DEMO-007 | WARN | Demo BRS difference is not zero. | Check that the correct demo project is selected and balances are unchanged. Use Reset demo to start again. |

## General troubleshooting sequence

1. Download a backup before attempting any repair.
2. Confirm the selected project, company, bank account and period.
3. Recheck the source file, worksheet and physical header row.
4. Confirm date format and debit/credit polarity.
5. Rerun matching only after correcting source or mapping errors.
6. Compare BRS balances with the original bank statement and accounting ledger.
7. Report the code, the time and the steps — with anonymised sample rows only.
