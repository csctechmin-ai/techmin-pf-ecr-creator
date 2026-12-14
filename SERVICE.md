# PF ECR File Creator: service description

Provider: Techmin HR Solutions, a brand of Techmin Wealth Partners, Aluva, Kerala (GSTIN 32AEQPV4581H1ZZ). Contact: info@techmincsc.in.

## Plan
- Registration: free, sign-in by e-mailed code, no password.
- Subscription: Rs 249.00 + GST 18% Rs 44.82 + round off Rs 0.18 = Rs 294.00 per month **for each establishment**, for every activity in the tool. Each establishment is paid, unpaid or expired on its own: an unpaid establishment is locked and prompts for payment, paid ones keep working, and the user can pay for one, several or all together (two establishments Rs 588). The user sees the status of every establishment on the Subscription tab. Techmin receives only the name and an internal id of each establishment (never employee or payroll data); the Techmin console shows, for every account (each establishment labelled User Name_User Mail ID-Establishment name), which establishments are paid, unpaid or expired, with paid-until date, receipt number and the payment history by establishment, and a payment for A2 appears there against A2. Receipt and GST tax invoice (SAC 997331) list each establishment. Prepaid through Razorpay, one month at a time, no automatic renewal. Accounts vinodnkunni@gmail.com and vinoddecpl@gmail.com are complimentary: every establishment is permanently unlocked.
- Free until 20 December 2026. From that date, accounts that are not complimentary need an active month. Complimentary accounts: vinodnkunni@gmail.com, vinoddecpl@gmail.com and accounts granted in the Techmin Console.
- Without an active month: everything except sign-in and payment is blocked; data stays in the user's browser.

## Billing
After each payment: receipt and GST tax invoice (SAC 997331) by e-mail, with the invoice also attached as a PDF carrying the Techmin Wealth Partners logo. The user's Billing page lists every payment with the establishments covered and downloads each invoice PDF again. When two or more establishments are unpaid, Pay all unpaid settles them in one payment. Renewal reminder 7 days before the month ends and when it has ended. Techmin Console: subscriptions dashboard, complimentary grants, manual month, invoice print, establishments expiring in 7 days, and a revenue-by-establishment CSV.

## Data
Payroll data is processed in the user's browser and is not sent to Techmin. The service stores registration, payment and support-ticket records only (see the Privacy policy). A support ticket carries the audit log of actions (no UAN or wage figures).

From version 1.16.0 the data the tool saves in the browser (establishments, wage months, audit log, save location) is kept under the signed-in e-mail, so a different account in the same browser profile sees none of it. Signing in or out reloads the page. Data saved by earlier versions is hidden until one account confirms it is theirs. Use a separate browser profile for each person.

After sign-in the tool opens on a Home page (establishments, open month, due dates, next steps, recent activity, plan), with a left menu and a top bar.

Version 1.19.0 added a password-protected (encrypted) backup. The password is never stored or sent, and Techmin cannot recover a lost password. E-mail reminders before the 15th were added in 1.22.0 (generic, because payroll status never reaches Techmin). Several staff on one subscription is not offered.

## Support
Auto save (switch in the Save menu of the top bar, on by default) saves every change to the browser and the save file. Support (left menu, Help, Support) in the tool creates a ticket with the audit log attached; the user gets a ticket number by e-mail (SUP-E001 to SUP-E004 for form errors). Payment problems: category Payment with the Razorpay payment ID. Target first reply: 2 working days (best effort, not a guarantee).

## Availability
The service is provided as is, on a best-effort basis, with no uptime guarantee. Rules, files and layouts are working aids and must be checked against current EPFO instructions.

## Statutory rule control
Rules are in rules/rule-register.json with source, paragraph, verification status, effective date, test cases and history. The Central Government EPS share is a separate ledger and never part of employee or employer contributions. Pending items (EDLI rate, EDLI and EPF administrative charges, ECR-W207) are never invented. A rule is activated only after legal review, calculation tests and file/portal tests. Locked months are not recalculated.

## Error codes
Listed in the tool's Error codes tab. Families: ECR (file and data), WS (establishments), SUP (support), SB/SUB (subscription and payment), RUL (statutory rules).

## Home page additions (1.19.0)
Home shows the filing status of each establishment for the last three wage months (Filed = ECR created and challan payment recorded, both from the user's own browser data), with challan due dates (15th of the following month) and overdue marks. It also lists the latest posts of https://www.complypro.co.in/. The tool asks the Techmin service for these posts (route `blog.list`, public, cached for an hour); no user data is sent with that request. A notice appears when the rule set changes, and a guided tour is offered to a new account (Help, Take the tour). Sign-in shows a 60-second countdown before a new code can be requested, and a notice when the service is slow to reply.

## Employee Master and establishment-first work (1.20.0)
- The tool is organised around one selected establishment. Before a choice only Home, Establishments, Account and Help show; after "Work on this" the menu adds Employee Master, Monthly ECR, Arrear ECR, Challans, Reconcile and reports and Calendar. Home before a choice lists all establishments with counts only.
- Employee Master (UAN, Member ID, name, date of joining, date of exit, exit reason, status, change history) is stored in the browser inside the existing snapshot (field `cm`, per EPF code) and travels with backups and the save file. Nothing about employees is sent to Techmin; the only things that reach Techmin are the establishment name, an internal random id and counts for billing, as before.
- Exit: employees are marked exited in the Employee Master. One pending Exit ECR task is made for each employee (states pending, generated, completed, needs correction, dismissed with a reason). Recording an exit never marks the Exit ECR filed. An exited employee is in the month of exit and in no later wage month.
- File names set by the tool: `M<code>.txt` (monthly), `E<code>.txt` (exit), `A<code>.txt` (arrear); only letters and digits of the EPF code are used. A dialog shows type, establishment, period, name and the full SHA-256 before the download. The Monthly ECR file cannot be created while validation errors remain; warnings must be accepted and the acceptance is recorded.
- Subscription, billing, payment verification and invoice flow are unchanged. No backend change in 1.20.0.

## Integrity, checks and speed (1.21.0)
- Audit entries are hash-chained (SHA-256); the Audit log page can check the chain. Backups carry an integrity checksum and can be tested without loading. Home shows the last backup date and reminds after 7 days or 50 changes.
- Monthly ECR has Employee checks (CHK-W401 to W407), Start next month, and Go to row on validation issues. Payroll files with different column names are matched once and remembered per establishment (browser only).
- Home before an establishment is chosen can be searched and sorted and shows last-month status with counts only.
- Not built, by decision: interest and damages calculator (rates must come from an EPFO notification), e-mail reminders, usage analytics, multi-device sync. No backend change.

## Filing reminders (1.22.0)
- On the 13th of each month (two days before the 15th, IST) the existing daily trigger (`dailyReminders`) sends one e-mail from info@techmincsc.in to every active registered user of the PF ECR File Creator who has not stopped it and has not already had that month's. If the daily mail limit is reached, the rest go on the 14th. The mail is identical for everyone and says that Techmin does not know the filing status; it contains the user's name only.
- Opt-out: a link in every e-mail (page `/pf-ecr-creator/unsubscribe/`, token derived from the e-mail and a server secret) and a switch under Subscription in the tool. Routes `rem.get`, `rem.set`, `rem.unsub`; sheet `Tool_Prefs` (product, email, remind, updated, last_sent).
- Sender: `GmailApp` with `from: info@techmincsc.in`, which needs that address as a Send-As alias of the account that owns the script (admin@techmincsc.in). If it is not set up, the mail goes from the script owner's address with Reply-To info@techmincsc.in and the run log says so (`rem_run`, "from-address fallback").
- Editor helpers: `remindersDryRun()` counts recipients and lists the aliases, sending nothing; `remindersSendTest()` sends one sample to the owner only.

## Additions on 12 December 2026 (1.22.0)
- **Date of birth and the age 58 check.** The Employee Master keeps the date of birth. Loading a month marks employees who turned 58 before it as above 58 (EPS nil); employee checks warn on a mismatch (CHK-W408) and when the 58th birthday falls in the month (CHK-W409). The birthday month is left for the user to decide. Date of birth stays in the browser like all employee data.
- **Bulk delete** of employees (selected or all, typing DELETE) removes their history and open exit tasks; locked months, files and filing history are not changed.
- **Deleting an establishment** removes its employee and filing data; Remove data of deleted establishments clears leftovers from earlier deletions.
- **Logout per establishment.** Log out of the open establishment before opening or adding another.
- Excel date cells in the Employee Master, Arrear ECR and Exit uploads are read correctly; the menu refreshes after you select an establishment.
- **Month marks.** In the Filing status table and the Calendar a month can be marked Filed with a TRRN (recorded outside the tool) or Ignored with a reason; the Home and Calendar then stop showing it as Not filed or Overdue. Generating a monthly ECR warns when the three earlier months are still open (FIL-W501).

## Version 1.25.0 (14 December 2026)
- **Reconcile and reports.** Contributions per payroll (Employee PF + Employer EPF + EPS) are compared with the challan principal; administration charges, interest and damages are shown apart. Other checks: challan total against completed payments, payment evidence, payment by the due date, duplicate TRRN, payroll rows against the ECR file generated. Report with outcome, challan entries and CSV; Record as reconciled.
- **Calendar.** A challan marked Paid or Reconciled completes its wage month automatically (ECR generated, Paid with TRRN and date, Completed by Automatic). Filed or ignore remains for months handled outside the tool.

## Version 1.24.0 (13 December 2026)
- **Challans: Edit and receipt.** Entries that are not Paid can be edited (audit-logged). Paid, partly paid and reconciled entries accept a receipt file (PDF, PNG, JPG up to 1.5 MB), stored in the browser and backup file only.
- **Months are chosen, not typed.** Wage month, payment month and original wage month on the Challans, Arrear ECR and Reconcile pages are month lists.

## Version 1.23.0 (13 December 2026)
- **Monthly upload checked against the Employee Master.** The UAN and name of each row are compared with the Employee Master before anything loads. With no master the user is asked to create the employees first. The check shows total, matched and mismatched records with the reason for each mismatch (UAN blank, not 12 digits, not in the master, repeated, or name different); only matched rows load and the mismatches can be downloaded as CSV. A file whose establishment code is not the open establishment is refused. Capital letters, extra spaces and punctuation are ignored in names; nothing else.
- **Type or upload.** Gross, PF, Pension, EDLI wages, NCP/LOP days and Refund can be typed in the monthly table as well as uploaded. Calculations and checks refresh at once; each typed change is written to the audit log.
- **Dates.** Uploads accept dd/mm/yy, dd-mm-yy, dd/mm/yyyy, dd-mm-yyyy, dd/mmm/yy, dd-mmm-yy, dd/mmm/yyyy, dd-mmm-yyyy, yyyy-mm-dd, real Excel dates and Excel date numbers.
- **Top bar.** Auto save and the save status form one group; the file-name chip and the second avatar were removed.

## ESIC Monthly Contribution Creator 2.3.1 (13 December 2026)
- **Status in imported files.** The Employee Status column accepts the ESIC reason code (0 to 13, including 13.0 and "13 - Duplicate IP") or the status name, with or without the star. A value that cannot be recognised is no longer turned into Active: the row shows Choose status and the download stays blocked until it is chosen (ESIC-E113). Rates, rounding, the Rs 176 rule and the file layout are unchanged.
