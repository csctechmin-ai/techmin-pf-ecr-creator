# PF Compliance Manager 1.20.0: guide, migration, rollback, tests and limits

Released 12 December 2026. Tool: https://tools.complypro.co.in/pf-ecr-creator/

## What changed
1. Establishment-first menu (before a choice: Home, Establishments, Account, Help; after: Employee Master, Monthly ECR, Arrear ECR, Challans, Reconcile and reports, Calendar, Change establishment).
2. Employee Master with add, edit, search, filter, import and bulk update (with preview), export, change history and masking.
3. Exit inside the Employee Master: multi-select, date (typed or calendar), reason, review, save, "Create the Exit ECR now?" (Yes or pending task with a reminder), no duplicate tasks, dismissal needs a reason. The old Bulk Exit menu item is gone; the Exit ECR page opens from the Employee Master, Home and tasks and keeps the Bulk Exit file layout.
4. Monthly ECR: load eligible employees, compare with the previous month, percentage revision with preview, warning for exited employees, error gate, recorded acceptance of warnings.
5. File names `M<code>.txt`, `E<code>.txt`, `A<code>.txt`, check dialog with full SHA-256, richer filing register.
6. Arrear rows from the Employee Master; employee contribution ledger, joining and exit register, wage change report.
7. Home for an establishment (counts, month and ECR status, tasks, challan, comparison, recent files, actions); Home before a choice shows counts only for every establishment.

## Migration (existing users)
- Nothing is changed when you open the new version. Employee Master starts empty.
- On Employee Master, if wage months exist, "Preview and create" lists one employee per valid UAN found. A full backup file is downloaded first. Dates of joining and Member IDs stay blank. Names that differ between months keep the latest name. Rows with invalid UANs are skipped and counted.
- Wage months, arrears, challans, filings and the audit log are not modified. Save files and backups now use format 4; older files (3) open as before.

## Rollback
- Restore the backup downloaded before migration (Data and backup, Upload backup). The Employee Master part of a backup is ignored by older versions, so a 1.19 build opens it without loss of wage data.
- Deleting the Employee Master is not offered: employee history is never deleted on exit or lock.

## Tests run for this release
- Unit: rules 7, rules2026 21, decisions 7, modules 11, scope 3, master 15, wiring 5, all passing. Backend test-sub.js 70 of 70 (no backend change).
- Browser smoke test (Chromium, local): menu before and after selection, redirect from a gated page, add employees, mark exit, "Create the Exit ECR now?", Exit ECR file with name `E<code>.txt` and full hash, task moves to "generated", month eligibility (exited employee in the month of exit, absent next month). No page errors.
- Known pre-existing failures outside this tool: two assertions in `epfo-member-generator/backend/test-backend.js` (unchanged).

## Known limitations
- The audit log is on the device and can be edited; selecting an establishment is not server-enforced isolation.
- The M, E and A naming follows the owner's convention. Whether EPFO accepts these names has not been verified; characters other than letters and digits in the EPF code are removed. Check the current EPFO specification before upload.
- Interest, damages and admin charges are not computed. EDLI and administrative charge rates are working rates until notified.
- Files are not stored as text in the browser; the register keeps the full SHA-256 and metadata, and the same file can be regenerated from the stored month.
- Employee data in Employee Master exists once per EPF code in the browser; two establishments with the same EPF code share it.

---

# Version 1.21.0 additions (12 December 2026)

## What changed
- **Audit chain:** each new entry stores the hash of the previous one (SHA-256). Audit log, Check audit log integrity reports changed entries (AUD-W001) or an intact chain (AUD-I001). Older entries are unchained and cannot be checked. This detects tampering; it does not prevent it.
- **Backup checksum:** every backup carries `integrity.sum` (SHA-256 of the file without that field). Loading a failing file asks first (BKP-W001); Data and backup, Check a backup file tests a file without loading it. Home shows the date of the last backup and reminds after 7 days or 50 changes.
- **Employee checks** (CHK-W401 to W407) in Monthly ECR, downloadable as CSV. Warnings only.
- **Start next month:** opens the next wage month, loads eligible employees with last month's wages, runs the comparison. The user still validates and creates the file.
- **Go to row** from each validation issue; **column matching** remembered per establishment when payroll headings differ.
- **Establishments overview** before selection: search, sort, "needing action" filter, last-month status; counts only.
- **Accessibility and size:** dialogs trap focus, close with Escape and return focus; Employee Master becomes cards on phones; search is debounced. 20,000 employees import in about one second in the test.

## Migration and rollback
No data migration. Backups made by 1.21.0 add an `integrity` field that earlier versions ignore. Audit entries gain `p` and `h` fields that earlier versions drop on load; restoring an older backup simply loses the chain for entries made after it. To go back, load a backup from before the upgrade.

## Tests
`node tests/e2e/smoke.e2e.js` (Playwright, Chromium) runs 16 browser checks: menu before and after selection, Employee Master add and duplicate UAN, exit flow and pending task, Exit ECR file name, month panel, employee checks, monthly file name and 11 fields on every line, backup checksum, audit chain intact and edit detected, 20,000-employee import time, no page errors. Unit suites (rules, rules2026, decisions, modules, scope, master, wiring) all pass.

## Not built, and why
- **Interest and damages calculator:** needs rates and rules taken from an EPFO notification; none is hard-coded until supplied. Entries stay manual.
- **E-mail reminders before the 15th:** needs a backend job and sending e-mail. Not built; the Home page already shows due-soon and overdue alerts.
- **Usage analytics:** not built; the tool deliberately sends nothing about use.
- **Multi-device sync:** not built; the save file and encrypted backup are the supported ways to move data.
- **Member ID format check:** not built; no authoritative format rule was supplied.

---

# Version 1.22.0: filing reminders (12 December 2026)
- One e-mail on the 13th of each month (two days before the due date of the 15th) from info@techmincsc.in to registered users of the tool who have not stopped it. Same text for everyone; no payroll or filing status is known or used.
- Stop it with the link in the e-mail or the switch under Subscription. A month's reminder is sent once per person.
- Needs the address info@techmincsc.in set as a Send-As alias of the Google account that owns the script; otherwise the mail comes from that account with Reply-To info@techmincsc.in.
- Backend change (Apps Script): routes rem.get, rem.set, rem.unsub, sheet Tool_Prefs, a call in the existing daily trigger. Rollback: deploy the previous version of the web app; the sheet can stay.
- Tests: 21 new backend checks (window, once a month, opt-out, link token, fallback) and the 16 browser checks.


## Later additions to 1.22.0 (12 December 2026)
- **Delete employees in bulk:** in the Employee Master tick employees and press Delete selected, or press Delete all employees and type DELETE. Their change history and any open exit task are removed. Locked months, generated files and filing history are not changed. It cannot be undone, so download a backup first. Codes EMP-E310, EMP-E311, EMP-E312.
- **Deleting an establishment** now also removes its Employee Master, arrears, exits, challans and filing history. For establishments deleted before this change, use **Remove data of deleted establishments** on the Establishments page.
- **Excel dates** in the Employee Master, Arrear ECR and Exit uploads are read correctly (a real date cell formatted as m/d/yy was rejected before).
- **Menu:** the left menu refreshes after you select an establishment; Work on this opens the Establishment home and Add opens the Employee Master.
- **Log out of an establishment:** use Log out of this establishment in the menu (or Log out beside the establishment name). You must log out before you can open or add a different establishment. Your data is saved first and masked fields are hidden again.
- **Date of birth and age 58:** add the date of birth in the Employee Master (or a Date of birth column in the import file, DD/MM/YYYY). When you load a month, employees who completed 58 years before that month start as above 58 (EPS nil). Employee checks warn if a row disagrees with the date of birth (CHK-W408) or if the 58th birthday falls in the month (CHK-W409); the birthday month is left for you to decide. Codes EMP-E110 to EMP-E112, EMP-W205.
- **Mark a month Filed (TRRN) or Ignore it:** in the Filing status table on the Home page, or in the Calendar, press Update beside a month. Filed needs the TRRN (date and amount optional); Ignore needs a reason. It is only a record kept in your browser and backup; nothing is sent to EPFO. Months marked this way stop showing Not filed or Overdue. Generating a monthly ECR warns (FIL-W501) if the three earlier months are still open, and you acknowledge it to continue. Codes MON-E501 to MON-E506.
- **One establishment at a time:** while you work in an establishment, the menu, the Home page and the filing status show only that establishment, and the old Working on bar is not shown. To see or open another establishment, log out first.
- **Backup file is required:** after sign-in the tool asks you to choose a backup file (once; later you only reconnect it when the browser asks). Until a backup file is connected the tool is locked. Auto save is always on and writes every change to the file; press Auto save in the top bar to write it at once. This needs Chrome or Edge on a computer. Codes BKP-E101, BKP-E102.

# Version 1.23.0 (13 December 2026)
- **Employee Master first:** before a monthly file is loaded, the tool compares each row's UAN and name with the Employee Master. If there is no master, it asks you to create the employees first. You see Total, Matched and Mismatched records, with the reason for every mismatch. Only matched rows load; Download mismatches (CSV) saves the rest for correction. Codes MQM-E601 to MQM-E606.
- **Type or upload:** after loading employees from the Employee Master you can type Gross, PF, Pension, EDLI wages, NCP/LOP days and Refund in the table (Tab moves across). Uploading the Excel file still works.
- **Dates:** dd/mm/yy, dd-mm-yy, dd/mm/yyyy, dd-mm-yyyy, dd/mmm/yy, dd-mmm-yy, dd/mmm/yyyy and dd-mmm-yyyy are all accepted in uploads.
- **Top bar:** Auto save and Saved sit together; the file name is in the Save panel.

# Version 1.24.0 (13 December 2026)
- **Challans: Edit and receipt:** every register entry that is not Paid has an Edit button. Paid, partly paid and reconciled entries have Upload receipt (PDF, PNG or JPG up to 1.5 MB; open, replace or remove later). Codes CHL-E201 to CHL-E203.
- **Months are chosen, not typed:** wage month, payment month and original wage month on the Challans, Arrear ECR and Reconcile pages are month lists.

# Version 1.25.0 (14 December 2026)
- **Reconciliation:** run it for a wage month on Reconcile and reports. Payroll contributions are compared with the challan principal; admin charge, interest and damages are shown separately, so enter them in their own challan fields. Read the outcome, resolve differences, download the CSV, then Record as reconciled.
- **Calendar:** mark the challan Paid (with TRRN, payment date and evidence) and the month completes by itself. Use Filed or ignore only for months handled outside the tool.
