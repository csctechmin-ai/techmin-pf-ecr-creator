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
