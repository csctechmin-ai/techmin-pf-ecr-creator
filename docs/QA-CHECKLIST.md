# Release checks that need a person

Run these after each release. They need real accounts, real money or a real EPFO portal, so they cannot be run by the automated tests.

## Account and billing (use a non-owner e-mail)
1. Register a new account. Confirm the verification code arrives and sign-in works.
2. Before 20 December 2026: confirm the tool is free and the renewal wording is correct.
3. After the enforcement date: confirm the locked screen shows only Pay and sign-in.
4. With two establishments pay for the first only (Rs 294): the second stays locked and the lock screen offers to pay for it; then pay for the second and check the Techmin console shows A1 and A2 paid with their receipts. Also pay for both together (Rs 588) and check the invoice lists both lines. Confirm: the receipt e-mail, the GST tax invoice e-mail (SAC 997331, CGST and SGST for Kerala or no GSTIN, IGST for others), and the tool unlocks.
5. Seven days before and after the end date, confirm the reminder e-mails arrive.
6. Console: open the subscriptions tab with the ADMIN_KEY. Check the tiles against the sheet.

## Separate accounts in one browser
1. Sign in as account A, add an establishment and a payroll month.
2. Sign out, sign in as account B in the same profile. B must see none of A's data.
3. Sign back in as A. The data must be there.
4. If old data from before 1.16.0 exists, confirm the "Is this your data?" prompt appears once and Yes moves it.

## Files
1. Create a monthly ECR from a real sheet and upload it to the EPFO portal (test or live as you prefer). Repeat for September 2026 (ECR-W207), an arrear ECR and a bulk exit.
2. Encrypted backup: download, close the tab, upload it, enter the password. Try a wrong password.

## Rules
Read the Gazette text of G.S.R. 526(E), 890(E) and 847(E) against the rule register. Confirm the EDLI and EPF admin-charge treatment with the reviewer.

## Accessibility
Run `node shared/tests/a11y-axe.e2e.js` (needs `npm i axe-core`). Tab through Home with the keyboard and check the menu opens and closes with Escape.

## PF ECR File Creator 1.20.0 (Employee Master)
- NAV: before choosing an establishment the menu has only Home, Establishments, Account, Help; opening a gated page redirects to Establishments. After Work on this the menu adds Employee Master, Monthly ECR, Arrear ECR, Challans, Reconcile and reports, Calendar, Change establishment.
- EMP: add, edit, duplicate UAN rejected, import with preview, masked UAN and names, change history.
- EXIT: mark exit, review, save; "Create the Exit ECR now?" Yes and No; one task per employee; reminder on re-entry; dismiss needs a reason; saving never marks filed.
- ECR: load eligible, month of exit included and later months excluded, comparison alerts, percentage revision preview, errors block file, warnings need acceptance.
- FILE: names M, E, A + EPF code, dialog with full SHA-256, register keeps hash, rule version, totals, user.
- DATA: backup and restore carry the master; older v3 files open.

## PF ECR File Creator 1.21.0
- Run `node tests/e2e/smoke.e2e.js` (all PASS).
- AUDIT: Check audit log integrity shows AUD-I001; edit one entry in storage and it shows AUD-W001.
- BACKUP: downloaded backup has integrity.sum; Check a backup file reports BKP-I001; change a character and it reports BKP-W001; Home shows last backup and the 7 day or 50 change reminder.
- CHECKS: Employee checks lists CHK-W401 to W407 and downloads CSV.
- ROLL: Start next month opens the month, loads eligible employees, shows the comparison.
- ROW: Go to row scrolls to and highlights the row; beyond 100 rows it shows the UAN and name.
- COLUMNS: a file with different headings asks for a match once; a second file with the same headings loads without asking.
- HOME: search, sort, needing action filter; counts only.
- KEYS: dialogs close with Escape, Tab stays inside, focus returns. Phone width shows Employee Master as cards.

## PF ECR File Creator 1.22.0 (reminders)
- Subscription shows the reminder switch (default on); switching it off and on reports the new state.
- From the editor, `remindersDryRun()` shows the recipient count and the aliases (info@techmincsc.in must be listed); `remindersSendTest()` sends one sample to the owner and shows the From address.
- The stop link opens `/pf-ecr-creator/unsubscribe/`, shows the address and, after Stop reminders, confirms; a changed token shows REM-E001.
- A second run in the same month sends nothing; the 12th and the 15th send nothing; the 13th sends.

## Added 12 December 2026
- Employee Master: tick two employees, Delete selected, confirm; they and their open exit tasks are gone. Delete all employees asks for the word DELETE.
- Delete an establishment, then check Data and backup / a full backup: no employees of that code remain. Press Remove data of deleted establishments on the Establishments page for older leftovers.
- Upload the Employee Master template with real Excel dates (m/d/yy display): rows load, none rejected.
- Open an establishment, then try to open or add another: it is refused until you press Log out. After Log out the menu shows only Home and Establishments.
- Employee Master: add an employee with a date of birth 58+ years ago, load the month: the row is marked above 58. Enter a future date of birth: refused (EMP-E111).
- Home, Filing status: press Update on an old month, choose Filed, enter a TRRN: the pill becomes Filed with the TRRN. Choose Ignore without a reason: refused. Clear returns the month to automatic.
- With earlier months open, generate a monthly ECR: the gate shows FIL-W501 and needs the acknowledgement.
- Inside an establishment, nothing about other establishments is shown (no switcher, no overview rows). Opening the Establishments page from a link asks you to log out first.
- Open the tool in Chrome: after sign-in the Choose your backup file dialog cannot be closed. Pick a file: the tool opens and Auto save writes to it. Revoke the permission: Reconnect appears. In a browser without file access: the Use Chrome or Edge message appears.

## PF ECR File Creator 1.23.0 and 1.24.0 (challan edit and receipt, month lists)
- Upload a monthly file in the Techmin ECR template with no Employee Master: Create the employees first (MQM-E601) appears and nothing loads.
- With a master, upload a file with one matching row, one name that differs and one unknown UAN: totals 3 / 1 / 2, each mismatch is listed with its reason, only the matching row loads, Download mismatches works.
- Upload a file whose establishment code is a different establishment: refused (MQM-E606).
- Load employees from the master, type Gross, PF, Pension, EDLI, NCP, Refund with Tab: Employee PF, EPS and Employer EPF recalculate; typing letters is refused (ECR-E410); a locked month does not accept typing.
- Employee Master upload with dates like 10-May-68, 05/03/90, 5-Mar-26 and Excel date cells: all rows are accepted.
- Top bar: one Auto save / Saved group, no file-name chip, one avatar.
- Challans, Arrear ECR, Reconcile: wage/payment month fields are drop-down month lists, no typing.
- Challans: a pending-payment entry shows Edit; change it to paid without evidence: refused (CHL-E105); with evidence it becomes paid, Edit disappears and Upload receipt appears. Upload a PNG: name shows in the Receipt column; Open, Replace and Remove work; a 2 MB or .docx file is refused.

## ESIC Monthly Contribution Creator 2.3.1
- Import the input template with numeric codes in Employee Status (0, 1, 13): rows show Active, On Leave and Duplicate IP; the downloaded .xls carries reason codes 0, 1 and 13.
- Import a row with status "banana": the row shows Choose status, Validation lists ESIC-E113 and the download is blocked until a status is chosen.
- Status written as "Left Service*" or "13 - Duplicate IP" is recognised.

## PF ECR File Creator 1.25.0
- Challan with principal equal to the ECR contribution total and admin in the Admin field: Reconcile shows Reconciled. Put the admin inside principal instead: Difference of that amount with the hint to correct the challan.
- Pending challan: outcome Payment pending. Duplicate TRRN: Difference. Paid after the due date: Review.
- Mark a challan Paid: the calendar month shows ECR generated, Paid (TRRN, date) and Completed by Automatic; Change opens the manual form and overrides it.
- Record as reconciled turns the paid challans to reconciled and is in the audit log.
