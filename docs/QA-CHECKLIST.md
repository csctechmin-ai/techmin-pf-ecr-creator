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
