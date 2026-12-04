Version 2.0.0 \| 4 December 2026 \| https://tools.complypro.co.in/bank-reconciliation/

Simple step-by-step instructions for accountants and users. By Techmin Wealth Partners.

> **IMPORTANT: This software assists with reconciliation. It does not connect directly to a bank or post accounting entries automatically. Always verify imported data, proposed matches, adjustments and final balances against original records. Your bank statements and ledgers stay on your computer; keeping and checking backups is your responsibility.**

# How to use this guide

Read Sections 1--4 first: they cover sign-in, where your work is saved and the screen layout. Then follow Sections 5--18 while working through the application. Sections 19--24 explain accounting logic, month-end procedure, troubleshooting, privacy and final review. Sections 25--27 cover what is new in version 2.0.0: employees, help and error codes, and demo mode.

# What is new in version 2.0.0

- **Online at tools.complypro.co.in.** Nothing to install; open the address in Chrome or Edge. No local server or ZIP is needed any more.
- **Registration and sign-in by e-mailed code.** Your verified e-mail is recorded on every audit entry.
- **Save status** in the top bar (Saving..., Saved, Offline, Save failed) and a warning before leaving while a change is being saved.
- **Storage set-up guide** on first use and an optional **save folder** on your computer.
- **Backups by workspace, company, project or employee** with a list of contents and a SHA-256 checksum. **Restore** with preview, dry run, a choice for projects that already exist, and an automatic safety backup.
- **Team & employees**: employee profiles, project assignments and the acting employee.
- **Demo mode** kept apart from your own data, with Reset demo and Exit demo.
- **Download counter**, Help & guide, a searchable Error codes page (75 codes) and a Disclaimer & privacy page.
- The accounting engine (matching, ledger mapping, BRS calculation, import parsing) is unchanged from version 1.2.0.

# Contents

1\. About this software  
2\. Before you start  
3\. Open the software, register and sign in  
4\. Where your work is saved, and the main screen  
5\. Dashboard  
6\. Create a reconciliation project  
7\. Import files -- bank statement  
8\. Import files -- book bank ledger  
9\. Ledger mapping centre  
10\. Transaction matching  
11\. Review & exceptions  
12\. Bank rules  
13\. Outstanding items  
14\. Adjustments  
15\. Audit trail  
16\. Advanced operations centre  
17\. Reports  
18\. Settings & backup  
19\. Understanding the BRS and debit / credit signs  
20\. Month-end reconciliation procedure  
21\. Troubleshooting and common mistakes  
22\. Data privacy, security and operational limitations  
23\. Glossary  
24\. Final checklist before signing off  
25\. Team & employees  
26\. Help, error codes and support  
27\. Practising with demo mode  

# 1. About this software

**What the software does --** TECHMIN Bank Reconciliation helps an accountant compare a bank statement with the bank ledger maintained in an accounting package such as Tally. It identifies transactions that appear in both places, highlights items that need investigation, calculates reconciliation balances and prepares reports, for several companies and bank accounts. It runs in your web browser at tools.complypro.co.in; the bank and ledger data you import is processed and stored on your own computer.

**What it does not do --** It does not connect directly to a bank, fetch live bank transactions, log in to Tally, post vouchers automatically, or keep a shared online database of your reconciliations. Two people on two computers have two separate workspaces and exchange work by backup and restore. A suggested match is not proof that the accounting is correct. A zero BRS difference is not proof that every transaction has been captured.

**Important principle --** Always retain the original bank statement and accounting export. The software is an aid to reconciliation. The accountant remains responsible for verifying source documents, deciding accounting treatment and approving adjustments.

# 2. Before you start

**What you need --** A computer with a current version of Google Chrome or Microsoft Edge (recommended; other current browsers work but cannot use a save folder); an e-mail address you can open; the bank statement for the period; the matching bank ledger export from Tally or another accounting system; and the opening and closing balances for the same period. An internet connection is needed to sign in and to read Excel or PDF files; CSV files can be read offline once you are signed in.

**Prepare the files --** Prefer CSV or Excel files downloaded directly from the bank and accounting software. Make sure the selected bank statement and book ledger cover the same account and date period. Do not combine unrelated bank accounts in one project. If the ledger export contains many accounts, make sure the bank account ledger lines can be identified.

**Protect client information --** Use your own computer account and browser profile for client work. Do not share a browser profile or a sign-in with others; each employee should register with their own e-mail. Use only the last four digits of an account number in the account register. Keep the original files and a secure backup.

# 3. Open the software, register and sign in

**Step 1 -- Open --** In Chrome or Edge, go to https://tools.complypro.co.in/bank-reconciliation/ (or open the Tools page at tools.complypro.co.in and choose TECHMIN Bank Reconciliation, Tool 17). The welcome page explains the tool.

**Step 2 -- Register (first time only) --** Choose Register free. Enter your name, firm, mobile and e-mail (GSTIN is optional). A 6-digit code is e-mailed to you; enter it to confirm your e-mail. Techmin is informed of each new registration.

**Step 3 -- Sign in (later visits) --** Choose Sign in, enter your e-mail and the new code that is sent. Codes expire quickly and can be used only once; use the newest e-mail if you asked for more than one. After several wrong attempts you must wait before trying again (TBR-ACC-003).

**Step 4 -- Stay signed in --** The browser remembers your sign-in for some time. Open the account menu (your initial, at the top right) and choose Sign out on a shared computer. Signing out does not delete your workspace from the browser.

**If sign-in fails --** Check the spam folder, your internet connection and the e-mail spelling. See Section 26 and the Error codes page (TBR-ACC-001 to 005).


![Welcome page before sign-in: register once, then sign in with an e-mailed code.](images/welcome-page.png){width=16cm}

# 4. Where your work is saved, and the main screen

**Storage set-up guide --** On first use a guide explains where your work is kept. Tick the box confirming that keeping backups is your responsibility, then choose either **Choose a save folder** (Chrome or Edge on a computer) or **Use this browser + JSON backups**. You can reopen the guide from Settings & backup.

**Automatic saving --** Every change is saved in this browser at once. The **save status** in the top bar shows *Saving...*, *Saved* with the time, *Offline* (still saving in the browser) or a red *Save failed*. If it shows Save failed, click it and download a backup immediately (TBR-STO-001). If you try to close the tab while a change is still being saved, the browser warns you.

**Save folder --** If you chose a folder, a complete workspace copy named TECHMIN-Bank-Reconciliation-workspace.json is written there a few seconds after each change. Choose a folder that your organisation backs up, for example one synchronised by your cloud drive. Browsers ask for permission again after a restart: if Settings & backup shows *permission needed*, press **Allow folder again** (TBR-FLD-002). The browser cannot choose or write to a folder on its own.

**Top bar --** The product name; the privacy notice; the save status; **Try demo mode**; **Backup**, which opens the backup window; and **New project**.

**Left navigation --** Dashboard, Reconciliation project, Import files, Ledger mapping centre, Transaction matching, Review & exceptions, Bank rules, Outstanding items, Adjustments, Audit trail, Advanced operations, Reports, Settings & backup, Team & employees, Help & guide, Error codes and Disclaimer & privacy. On a phone-sized screen the menu becomes a row you can scroll sideways.

**Active project --** Most screens operate on the currently selected project. Check the active project name and period on the Dashboard before importing, matching or reporting. If several projects exist, use the project switcher to select the correct one.

**Recommended sequence --** Create the project → import bank statement → import book ledger → confirm ledger mapping → run matching → review exceptions → prepare adjustments if needed → verify BRS → save → export reports and backup.


![The storage set-up guide on first use (shown on a phone-sized screen).](images/phone-storage-guide.png){width=7cm}

# 5. Dashboard

**Purpose --** The Dashboard is the work summary for the selected
project.

**Key figures --** Bank transactions is the number of imported bank
statement lines. Book ledger entries is the number of imported bank
ledger lines. Approved matches shows approved or proposed matching
groups as indicated by the screen label; do not treat a proposal as an
approved reconciliation. Needs review shows unmatched or ambiguous
items. Reconciliation difference shows the calculated difference when
sufficient data is available.

**Progress panel --** The progress indicator summarises matching
progress. It is a quick overview only. Open Transaction matching and
Review & exceptions to inspect the underlying records.

**Workflow checklist --** Use the checklist to see whether the project,
imports, mapping and matching stages have been completed.

**Recent activity --** Recent activity shows actions recorded in the
local workspace. It is useful for checking what was done recently, but
it is not a server-side immutable audit record.


![Dashboard with the save status in the top bar and the active project.](images/dashboard.png){width=16cm}

# 6. Create a reconciliation project

**Open the screen --** Choose Reconciliation project from the left menu.

**Business / client name --** Enter the legal or trading name whose bank
account is being reconciled. Use a consistent spelling so reports are
clear.

**Project name --** Give the work a recognisable name, for example ABC
Traders -- Federal Bank -- November 2026. This helps distinguish periods
and accounts.

**Bank name and account nickname --** Enter the bank name and a useful
account nickname, such as Federal Bank Current Account. If you use the
account number field, the last four digits are recommended; avoid
storing the full account number unless there is a genuine need.

**Book bank ledger name --** Enter the exact bank ledger name used in
Tally or the accounting package, for example Federal Bank Current A/c.
This is important when confirming the ledger mapping.

**Period from and period to --** Choose the exact start and end dates of
the statement and ledger period. Use the same period for both imports.

**Currency --** Choose the currency used by the bank account. INR is the
normal choice for Indian rupee accounts.

**Date format --** Choose DMY for Indian DD/MM/YYYY files. Choose MDY
only if the source file uses MM/DD/YYYY. AUTO should be used only when
dates can be identified unambiguously.

**Default date tolerance --** This controls the date window used by
matching suggestions. For example, ±2 days allows the matching engine to
consider a transaction dated up to two days before or after its
counterpart. A wider tolerance can create more false candidates; use the
smallest sensible range.

**Save project --** Select Save project. Confirm the saved message
before continuing.

**Opening and closing balances --** Enter bank opening and closing
balances exactly as shown on the bank statement. Enter book opening and
closing balances from the selected bank ledger. Check whether the
accounting export uses debit/credit balances or a separate closing
balance. Save balances after checking the figures.

# 7. Import files -- bank statement

**Choose the file --** Open Import files. In the Bank statement panel,
select the bank CSV, XLSX or XLS file.

**Header row number --** Enter the physical row number containing column
headings. If the file has a title, account details or blank lines above
the headings, increase this number. For example, if headings are on row
5, enter 5.

**Read bank file --** Click Read bank file. For an Excel workbook,
choose the correct worksheet if a worksheet selector appears.

**Map the columns --** Match each standard field to the correct source
column: Date, Narration/Description, Reference/UTR, Cheque number,
Debit, Credit and Balance. Some bank files may not have every optional
field. Do not map a column just because its heading looks similar;
inspect the sample values.

**Preview --** Read the preview rows. Confirm that dates, narrations,
references, debit amounts, credit amounts and balances are in the
correct fields. A debit should not be mapped to credit or vice versa.

**Validate and import --** Click Validate & import bank statement.
Resolve blocking errors before proceeding. Check the imported
transaction count against the source file. Save the original statement
separately.

# 8. Import files -- book bank ledger

**Export from accounting software --** In Tally or another package,
export the bank ledger for the same bank account and same date period.
Include date, voucher number, voucher type, account/ledger, narration,
reference or cheque number, debit and credit. A ledger export containing
only the counterparty ledger may not be sufficient.

**Choose the file --** In the Book ledger panel, select the CSV or Excel
export. Set the correct header row and worksheet, then click Read ledger
file.

**Map the columns --** Map Date, Voucher, Account, Narration, Reference,
Cheque, Debit and Credit. Use the account column if the export contains
several ledger accounts.

**Account filter --** If the export contains several accounts, enter the
exact bank ledger account name in Bank ledger account name. Select the
account column. If the file contains only the selected bank ledger,
leave This file contains only the selected bank ledger checked.

**Preview and import --** Check that the rows belong to the selected
bank ledger. Confirm debit and credit directions carefully. Click
Validate & import ledger. Resolve invalid dates, amounts, missing
directions and other blocking errors.

# 9. Ledger mapping centre

**Purpose --** This screen confirms which imported book ledger lines
represent the selected bank account. The matching engine must compare
bank statement movements with the effect of entries on the bank ledger,
not simply compare voucher labels.

**Suggested bank ledger accounts --** The software may show candidate
ledger accounts. These are suggestions only. Confirm the correct bank
ledger manually.

**Confirm mapping --** Select the correct bank ledger account and
confirm the mapping. Review the mapping validation panel and any
warnings.

**Important debit / credit convention --** For a bank statement, a
credit/deposit increases the bank balance and a debit/withdrawal reduces
it. In the books, a debit to the bank asset ledger increases the bank
balance, while a credit to the bank asset ledger decreases it.
Therefore, bank statement debit and book ledger credit normally
represent the same bank movement; bank statement credit and book ledger
debit normally represent the same movement.

**Common mistake --** Do not use the supplier or customer counter-ledger
line as though it were the bank ledger line. A payment voucher may
contain several ledger lines. The selected bank ledger line is what
determines the bank movement.

# 10. Transaction matching

**Run matching --** Open Transaction matching and click Run matching.
The software compares the imported bank transactions with the mapped
book ledger entries.

**Matching suggestions --** The matching engine checks exact references
and cheque numbers, exact signed amounts, date proximity,
narration/party similarity and certain unique grouped combinations. A
group can represent one bank line against several book lines or several
bank lines against one book line.

**Understand the match basis --** Read the rule or reason displayed for
each suggestion. Exact reference is generally stronger evidence than
narration similarity. A confidence score is a rule score, not a
statistical probability that the match is correct.

**Approve exact matches --** Use Approve exact matches only after
checking that the reference, amount, date and source records agree. This
action approves eligible exact-reference suggestions; it does not create
a journal entry.

**Rerun matching --** If you correct an import or mapping, run matching
again. Previously approved matches are retained only when the underlying
transaction fingerprints remain unchanged and the group totals still
agree.

**Do not force a match --** If two transactions have the same amount, do
not approve one solely because the amount matches. Check date,
reference, payee, narration and supporting documents.

# 11. Review & exceptions

**Purpose --** This screen lists unresolved and ambiguous transactions,
duplicate candidates and possible matching errors.

**Manual one-to-one match --** Choose one unmatched bank transaction and
one unmatched book entry. Compare the dates, signed bank effect,
reference and narration. Click Create manual match only when they are
genuinely the same transaction.

**Manual grouped match --** Use the multiple-selection lists to choose
one or more bank lines and one or more book ledger lines. Hold Ctrl
while selecting multiple entries. The signed totals must agree exactly
and all selected lines must have the same direction. Check every line
before creating the group.

**Exception filters --** Use All, Bank-only, Ledger-only and Duplicates
to focus the review.

**Bank-only item --** A bank-only item appears on the bank statement but
not in the selected book ledger. Examples include bank charges, interest
credit, direct debit or a missing book entry.

**Ledger-only item --** A book-only item appears in the bank ledger but
not in the statement. Examples include an unpresented cheque, a deposit
in transit or a bank transaction not yet cleared.

**Duplicate candidates --** Check whether the same source row was
imported twice or whether two genuine transactions share similar
details. Do not delete or ignore a row until the source statement and
ledger are checked.

# 12. Bank rules

**Purpose --** Bank rules identify descriptions that may need a
particular ledger account. They are useful for recurring bank-only
entries.

**Create a rule --** Enter a Rule name, Match pattern, Match type,
Direction and Suggested ledger account. Match type can be Contains,
Exact, Starts with or Ends with. Direction can be Any, Debit or Credit.

**Example --** A rule named Monthly SMS charge can use pattern SMS
CHARGE, match type Contains, direction Debit and suggested account Bank
Charges.

**Review suggestions --** A rule is not an accounting approval. Check
the bank advice, invoice or other evidence and the accounting treatment
before creating or approving an adjustment.

**Maintain rules --** Use distinctive patterns. Avoid broad words that
may classify unrelated transactions. Review rules periodically when the
bank changes its narration format.

# 13. Outstanding items

**Purpose --** This screen summarises unresolved book-only and bank-only
transactions and lets you export the outstanding list to CSV.

**Unpresented cheques --** An issued cheque recorded in the books but
not yet appearing as a debit on the bank statement may be an unpresented
cheque. Verify that it has not been cancelled, stale-dated or already
cleared.

**Deposits in transit --** A deposit recorded in the books but not yet
credited by the bank may be a deposit in transit. Check deposit slips
and subsequent bank statements.

**Ageing --** Use the transaction date to assess how long an item has
remained outstanding. Old items require investigation. The software does
not decide whether an item should be reversed or written back.

**Carry forward --** When starting the next month, confirm which
outstanding items remain open and whether they appear in the new
statement. Reconcile them before carrying forward or clearing them.

# 14. Adjustments

**Generate suggestions --** After matching, open Adjustments and choose
Generate suggestions. The software can suggest accounting treatment for
certain bank-only transactions, including bank charges or interest when
the relevant identification rules have been used.

**Review each suggestion --** Check the date, description, amount,
proposed ledger account and debit/credit direction. Confirm the
underlying invoice, bank advice, tax treatment and accounting policy.

**Approve or reject --** Use the available review controls to approve
only entries supported by evidence. Do not approve a suggestion merely
to make the BRS difference zero.

**Export --** Export approved journal suggestions as CSV. In Advanced
operations, approved adjustment drafts can also be exported as Tally
Journal XML.

**No automatic posting --** The software does not post entries to Tally
or any other accounting package. The accountant must review and
import/post the draft separately.

# 15. Audit trail

**Purpose --** Audit trail records actions such as imports, mapping decisions, matching runs, approvals, backups, restores, downloads and employee changes in the workspace.

**Who did it --** In version 2.0.0 each entry records the signed-in e-mail, for example *Asha Menon <asha@example.com>*. If you choose an acting employee in Team & employees, the entry reads *Asha Menon <asha@example.com> as Ravi Nair (Reviewer)*. Entries made before version 2.0.0, or in demo mode, carry only the reviewer label (TBR-AUD-001). The reviewer label in Advanced operations is filled in automatically from your sign-in.

**Activity sent to Techmin --** So that Techmin can see how the tool is used, a few activity events are sent to the Techmin service with your account: app opened, file downloaded (file type only), backup downloaded and backup restored. The tool also sends daily counts of actions by type, taken from the audit trail (for example "Matching run: 3"), the same counts the other ComplyPro tools send. No amounts, narrations, account numbers, company names or file contents are sent. If you are offline, the events wait in the browser and are sent later (TBR-AUD-002).

**Export audit CSV --** Use Export audit CSV to save a copy of the visible audit records for workpaper retention.

**Limitations --** The audit trail is stored in your browser and save folder. A person with access to your computer account could change those files. For formal audit requirements, retain signed workpapers and organisation-controlled backups.

# 16. Advanced operations centre

**16.1 Company and bank account register --** Enter Company name, Bank
account nickname, Bank name and optionally the last four digits. Click
Add company / bank account. Use a separate reconciliation project for
each company, bank account and period. The register helps organise work;
it does not create secure user-level tenant separation. In v2.0.0 a company's projects can be backed up on their own (see Section 18).

**16.2 Transaction search & review --** Type a UTR, cheque number,
narration, voucher number, party, account or amount into Search
transactions. Choose All, Bank statement or Book ledger. Choose
Unresolved only to narrow the results. The display is capped to protect
browser performance; refine the search if a record is not visible.

**16.3 Cheque management & ageing --** Enter cheque number,
issue/deposit date, payee/party, amount, type and status, then click
Save cheque record. Type is Issued cheque or Cheque deposited. Status
options are ISSUED, PRESENTED, CLEARED, BOUNCED and CANCELLED. You can
also click Scan imported transactions for cheque references. Scanned
records are candidates; verify the number, date, party, amount and type.
The register displays age in days.

**16.4 Suspense account & ageing --** Choose an unresolved transaction.
Enter the suspense/control account, reason or follow-up and owner, then
click Track selected item. The register shows the transaction, amount,
reason, owner, age and status. Click Resolve only when the underlying
item has been explained and dealt with. Marking it resolved does not
post a journal or remove the need for supporting evidence.

**16.5 Bank charges & interest identification --** Review the default
bank-charge keywords and interest keywords. Edit the comma-separated
words to match the bank\'s narration style. Enter the ledger names to
which suggestions should be assigned. Click Identify unmatched bank
charges / interest. Check every result; keyword identification can
produce false positives and may miss unfamiliar descriptions. Use the
adjustment workflow only after verification.

**16.6 Bulk approval & automatic reconciliation --** Run matching first.
Set Minimum confidence (%) and Date tolerance (days). The automatic
approval action only considers proposed matches meeting its score
threshold, exact reference or exact signed amount, unique candidate
allocation and date condition. It reports how many groups were approved
and leaves other items for manual review. Bulk approve exact-reference
matches approves proposed exact-reference groups with a score of 100.
Always inspect the result and audit trail. This feature does not post
journals.

**16.7 Reconciliation calendar --** Choose a month in Period, select NOT
STARTED, IN PROGRESS, REVIEW, COMPLETED or LOCKED, enter a review note
and click Save period status. Use REVIEW when a second person must check
the work. Use COMPLETED after the reconciliation and reports are
checked. LOCKED blocks further imports, matching and approvals for the
active project until reopened. This is an application workflow control,
not a server security boundary.

**16.8 Import history & saved reconciliation --** Import history lists
the date/time, type, file name, row count and project for recorded
imports and selected PDF/Tally operations. Click Save reconciled data
now to store a snapshot of the current project, imported transactions
and results in the local browser. Click Export saved reconciliation JSON
to download a portable JSON copy. Also download a JSON backup regularly (Section 18).

**16.9 PDF bank statement extraction --** Select a PDF and click Extract
PDF text / OCR. Text-based PDFs are read using a PDF library. If little
text is found, the software attempts English OCR on scanned pages. The
extraction limit is 30 MB. Download extracted text if needed. Click
Create review CSV draft to generate candidate rows where possible. Every
generated row is marked Review Required. Open the CSV, correct its date,
narration, reference, debit, credit and balance fields, then import it
through Import files. OCR may misread digits, decimal points, dates and
minus signs. Compare every row with the original PDF. Prefer bank
CSV/XLSX files.

**16.10 Tally XML integration --** Select a Tally XML file. Click
Inspect Tally XML to check whether the file is valid XML and see counts
of vouchers, ledger masters and ledger-entry nodes. Click Convert
voucher lines to ledger CSV to create a CSV draft from voucher ledger
lines. Import that CSV through the normal Book ledger workflow and
confirm the date, account and debit/credit mappings. Export approved
adjustment draft XML only after reviewing the adjustment suggestions.
Test the XML in a backup/test company first. XML layouts and Tally
versions can differ; this is not a live Tally connection.

**16.11 Email-ready reconciliation report --** Enter the recipient email
and subject. Click Prepare email with reconciliation summary to open the
configured mail application or mail handler with a prefilled message.
The software does not send the email. Attach the BRS report or Excel
workbook yourself. Alternatively click Download report summary and
attach the downloaded text file.

# 17. Reports

**Generate BRS report --** Open Reports and click Generate BRS report to
calculate the report summary for the active project.

**Preview / print BRS --** Click Preview / print BRS. Review the
business, bank, period, balances, outstanding items and reconciliation
difference. Use the browser print dialogue to print or save as PDF if
available.

**Transaction reconciliation report --** Click Export transaction CSV to
download transaction-level match and exception details. Click Download
HTML report for a portable HTML report. Click Export Excel workbook for
a workbook containing reconciliation information.

**Review before sharing --** Check that the selected project and period
are correct. Confirm that approved matches, proposed matches and
unresolved transactions are represented accurately. Attach supporting
documents where required.

**Report footer --** Each report ends with "Generated ... using TECHMIN Bank Reconciliation v2.0.0 by Techmin Wealth Partners". Reports made in demo mode also say DEMO DATA -- NOT REAL.

**Download counter --** Every file you download (CSV, HTML, Excel, JSON and others) is counted. Settings & backup shows the total by file type, and each download is written to the audit trail.

# 18. Settings & backup

**Local data --** Project and transaction data are stored in the browser using IndexedDB where available, with a local storage fallback, and in your save folder if you chose one. Bank and ledger data is not uploaded to Techmin.

**Saving, folder and backups panel --** Shows the storage mode, the save folder and its permission, when you last downloaded a JSON backup, and how many files have been downloaded from this workspace. Buttons: Choose save folder / Change folder, Allow folder again, Stop using folder, and Storage set-up guide.

**Download a JSON backup --** Choose Backup in the top bar or Download JSON backup here. In the window:

1. **What to back up** -- Complete workspace; One company; One project / bank account period; or Projects assigned to one employee. Then pick the company, project or employee. The window shows how many projects will be included.
2. **Include imported source rows** -- keep this ticked for a full backup. Without source rows the backup is smaller, matching and the BRS still work after a restore, but you cannot re-map the original columns.
3. **Include the audit trail** -- keep this ticked unless you are sending the file to someone who should not see it.
4. Choose **Download backup**. The file name contains the scope and the date.

The backup file records the schema version, the export time, the workspace ID, a list of its contents and a SHA-256 checksum. A company, project or employee backup leaves out other companies' projects, registers and audit entries. Store the file in an approved, secure location: it contains financial data.

**Restore a JSON backup --** Choose Restore JSON backup and select the file. Nothing changes until you confirm.

1. **Preview --** The window shows the format (v2 or v1.x), whether the checksum was verified, the export date and scope, and each project with its company, period and number of bank and book rows. Projects already in this workspace are marked.
2. **Choose how to restore --** *Add projects that are not in this workspace; keep existing ones unchanged* (default); *Add new projects and overwrite projects with the same ID*; or *Replace the whole workspace with this backup*.
3. **Dry run --** Shows how many projects would be added, overwritten, skipped or removed, without saving anything.
4. **Restore --** Confirm. With the box ticked (recommended), a safety backup of the current workspace downloads first. The page reloads with the restored data, and the restore is written to the audit trail.

The tool refuses a file that is not a TECHMIN backup (TBR-RST-001), a file whose data no longer matches its checksum (TBR-RST-002), a backup from a newer version (TBR-RST-003), and a demo backup in your real workspace (TBR-RST-004). Backups made with version 1.1.0 or 1.2.0 are accepted; they have no checksum.

**Local backup history --** Show local backup history displays recovery snapshots kept in the browser. These are not a substitute for an exported backup stored safely elsewhere.

**Clear all local data --** Deletes locally stored projects and imported data in this browser (in demo mode, only the demo data). Download and check a backup before using it. Do not use this as a routine way to switch clients.

**Matching controls --** Set the default date tolerance for future matching. The auto-approval checkbox on this screen is disabled; use the controlled auto-reconciliation control in Advanced operations if appropriate.

**Test your backups --** From time to time, restore a backup in a different browser profile to make sure it works.


![Settings & backup: saving, folder, last backup and download counter.](images/settings-backup.png){width=16cm}

# 19. Understanding the BRS and debit / credit signs

**Bank statement effect --** A bank statement debit/withdrawal reduces
the bank balance and is treated as a negative bank effect. A bank
statement credit/deposit increases the bank balance and is treated as a
positive bank effect.

**Book bank ledger effect --** A debit in the bank asset ledger
increases the bank balance and is treated as a positive bank effect. A
credit in the bank asset ledger reduces the bank balance and is treated
as a negative bank effect.

**Simple example --** A supplier payment of ₹5,000 appears as a debit in
the bank statement. In the bank ledger, the same payment normally
appears as a credit of ₹5,000. These are the same bank movement and can
match when the other identifying details agree.

**BRS formula --** The software calculates adjusted balances using the
imported closing balances and unresolved bank-only/book-only items. In
simple terms, it adjusts the bank closing balance for items recorded
only in the books and adjusts the book closing balance for items
recorded only by the bank. Both adjusted balances should agree when the
source figures and classification are correct.

**Why a difference may remain --** Possible causes include missing
transactions, duplicate imports, wrong date range, wrong bank ledger,
reversed debit/credit mapping, incorrect opening/closing balances,
omitted fees or interest, transactions posted to a different bank
account, or unapproved/incorrectly grouped matches.

# 20. Month-end reconciliation procedure

**1. Confirm scope --** Confirm company, bank account, statement period
and accounting period.

**2. Take backups --** Download a workspace backup before importing or
changing records.

**3. Verify source documents --** Check statement opening/closing
balances and obtain the correct bank ledger export.

**4. Import and map --** Import both files, inspect previews, correct
mapping and validate all blocking errors.

**5. Confirm ledger mapping --** Select the correct bank ledger and
review mapping warnings.

**6. Run matching --** Run the matching engine and inspect proposed
groups.

**7. Review exceptions --** Investigate bank-only, ledger-only,
duplicates and ambiguous items. Use manual/group matching only with
evidence.

**8. Review charges and interest --** Identify likely bank charges and
interest; verify bank advice and accounting treatment.

**9. Track cheques and suspense --** Update cheque statuses, inspect old
unpresented cheques and deposits in transit, and assign owners to
suspense items.

**10. Prepare adjustments --** Generate and review adjustment drafts.
Check tax and accounting implications separately.

**11. Verify BRS --** Confirm balances, outstanding items and the final
difference. Explain every material difference.

**12. Save and report --** Save reconciled data, export BRS and
transaction reports, export audit CSV and download a JSON backup.

**13. Review and lock --** Set calendar status to REVIEW for independent
checking. Once approved, set COMPLETED and optionally LOCKED.

# 21. Troubleshooting and common mistakes

**No project selected --** Create a project or use the Dashboard project
switcher to select the correct one.

**No rows appear after reading a file --** Check the file type, header
row number and worksheet. Try saving the source as CSV and import again.

**Dates appear incorrectly --** Change the project date format to match
the source file. DD/MM/YYYY is common in India. Re-import after
correcting the setting.

**Amounts appear in the wrong direction --** Recheck the Debit and
Credit column mapping. Remember that bank statement and bank-ledger
signs are opposite for the same movement.

**Too many unmatched transactions --** Check that the date period, bank
account, ledger account, reference fields and debit/credit directions
are correct. Check whether the ledger export contains the actual bank
ledger lines.

**Duplicate warnings --** Compare the original source rows. Do not
assume every similar amount is a duplicate.

**PDF extraction is inaccurate --** Use a bank CSV/XLSX if available.
OCR can misread digits and signs. Manually correct the review CSV.

**Tally CSV does not match --** Confirm that the XML includes voucher
ledger entries, the selected bank ledger line and correct sign mapping.
Test with a small period first.

**Save failure or browser storage warning --** Download a backup
immediately. Check browser storage availability and avoid
private/incognito mode for persistent work.

**BRS is zero but records are wrong --** A zero difference can occur
even with omitted or offsetting errors. Review the complete statement
and ledger, all proposed and approved matches, and every outstanding
item.

**Save status shows Save failed (TBR-STO-001) --** The browser refused to store the last change. Click the red status to download a backup at once, then free browser storage or close other tabs and try again.

**Sign-in code not received or rejected (TBR-ACC-002/003) --** Check the spam folder, use only the newest e-mail, wait for the time shown after several attempts, then request a new code.

**Folder needs permission again (TBR-FLD-002) --** After a browser restart, open Settings & backup and press Allow folder again.

**Restore refused (TBR-RST-001 to 004) --** The file is not a TECHMIN backup, was changed after download, comes from a newer version, or is a demo backup. See the Error codes page for the exact remedy.

**Demo data where you expected your own --** Look for the red DEMO MODE banner and choose Exit demo. Your own workspace is never changed by the demo in v2.0.0.

# 22. Data privacy, security and operational limitations

**Your data stays on your computer --** Bank statements, ledgers, matches, reports, employee profiles and backups are processed and stored in your browser and, if chosen, your save folder. They are not uploaded to Techmin.

**What Techmin keeps --** Your registration details (name, firm, mobile, e-mail and GSTIN if given), sign-in records, and the activity events described in Section 15. Policies: tools.complypro.co.in/legal/terms.html and tools.complypro.co.in/legal/privacy.html. To ask for a copy, correction or deletion of your registration data, write to info@techmincsc.in.

**Sign-in --** Sign-in uses single-use codes e-mailed to you and a signed sign-in pass checked by the browser. Each person should have their own sign-in.

**What is not provided --** There is no shared server database of reconciliations, no central access control between employees, and no real-time collaboration. Employee roles are labels on the audit trail; they do not restrict what someone can do in a browser. Anyone who can use your computer account and browser profile may be able to see the locally stored data. Protect the computer with a strong login and lock the screen when away.

**Your responsibility for backups --** Techmin is not responsible for data lost because backups were not kept, browser data was cleared, a device was lost or used by someone else, or the browser does not support the chosen storage.

**External libraries --** Excel, PDF and OCR functions load libraries from public CDNs (SheetJS, PDF.js, Tesseract.js) and need an internet connection. The selected file is still processed in your browser. Use trusted networks and follow your organisation's security policy.

**Formal audit requirements --** If immutable audit logs, central user administration, shared multi-user access or central retention are required, use an appropriately secured server-based system in addition to this tool.

# 23. Glossary

**Bank statement --** The transaction record issued by the bank for an
account.

**Book bank ledger --** The bank account ledger maintained in Tally or
another accounting package.

**BRS --** Bank Reconciliation Statement -- a statement explaining the
difference between bank and book balances.

**UTR --** Unique Transaction Reference used for certain electronic
payments.

**Bank-only --** A transaction shown by the bank but not yet found in
the selected book ledger.

**Ledger-only --** A transaction shown in the books but not yet found in
the bank statement.

**Outstanding cheque --** An issued cheque recorded in the books but not
yet cleared by the bank.

**Deposit in transit --** A deposit recorded in the books but not yet
credited by the bank.

**Suspense item --** An unresolved transaction temporarily tracked for
investigation; tracking it does not itself create a journal.

**Adjustment draft --** A suggested accounting entry prepared for
review; it is not automatically posted.

**Ageing --** The number of days an item has remained outstanding or
unresolved.

**Demo mode --** A separate store, for the current browser tab only, holding fictional companies for practice.

**Scoped backup --** A backup limited to one company, one project or the projects assigned to one employee.

**Checksum (SHA-256) --** A fingerprint of the backup data; if the file is changed or damaged, the fingerprint no longer matches and the restore is refused.

**Acting employee --** The employee you choose in Team & employees; their name and role appear after your e-mail on audit entries.

# 24. Final checklist before signing off

- Correct company, bank account, period and currency.
- Bank and book opening/closing balances agree with original sources.
- All import errors and mapping warnings have been resolved or documented.
- Every proposed match has been reviewed; no unsupported manual match was forced.
- All bank-only and ledger-only items are explained and aged.
- Cheque and suspense registers have been reviewed.
- Bank charges and interest have been verified against source evidence.
- All adjustment drafts have been independently reviewed before posting.
- BRS difference is zero or fully explained and documented.
- Reconciled data, BRS, transaction report and audit CSV have been saved.
- The save status shows Saved, and a JSON backup has been downloaded and stored safely.
- The project is assigned to the right employee, and the audit trail shows the expected people.
- Calendar is marked REVIEW/COMPLETED/LOCKED according to the organisation's process.

# 25. Team & employees

**Purpose --** Record the people who prepare and review reconciliations, assign projects to them and show on the audit trail who was working.

**Add an employee --** Open Team & employees. Enter the name (required), and if useful the employee code, designation, department, role on reconciliations (Owner, Administrator, Accountant, Reviewer or Read-only), joining date, work e-mail and phone. Choose Save employee. Employee codes must be unique (TBR-EMP-002). Keep only what you need; never record PAN, Aadhaar, bank details or passwords here.

**Edit, deactivate, archive --** Use Edit to change details. Deactivate stops new assignments and removes the person's current assignments; Reactivate brings them back. Archive hides the person from the list (tick Show archived to see them); the audit trail keeps their history.

**Who is working now --** Choose the acting employee. Audit entries then show your signed-in e-mail followed by the employee name and role.

**Project assignments --** For each project choose the responsible active employee. The Projects column of the employee list shows how many projects each person has.

**Employee backup --** The Backup link beside an employee downloads a backup containing only the projects assigned to that person (Section 18). Use it to hand work to a colleague, who restores it in their own browser with *Add projects that are not in this workspace*.

**Important --** An employee profile is not a login, and role labels do not restrict actions in the browser. Each employee should register and sign in with their own e-mail on their own computer.


![Team & employees: profiles, acting employee and project assignments.](images/team-employees.png){width=16cm}

# 26. Help, error codes and support

**Help & guide --** Getting-started steps, what is new, support contacts and links to the policies and this guide.

**Error codes --** Every message shows a code in square brackets, for example [TBR-RST-002]. Open Error codes and search by code or word to see what it means and what to do. Codes are grouped by area (ACCOUNT, IMPORT, FILE, MATCH, BRS, PDF, OCR, TALLY, STORAGE, AUDIT, EMAIL, BACKUP, RESTORE, EMPLOYEE, NETWORK, SYSTEM, DEMO) and severity (INFO, WARN, ERROR, CRITICAL). The full list is also in the Error Codes and Solutions document.

**Disclaimer & privacy --** What the tool does and does not do, and exactly what data Techmin receives.

**Support --** E-mail info@techmincsc.in or call +91 77361 86827. Give the software version (shown at the bottom of the left menu), the screen name, the exact action, the error code and the time. Never send sign-in codes, bank passwords, full account numbers or unredacted client financial records.

# 27. Practising with demo mode

**What it is --** Demo mode opens two fictional companies in a separate store for the current browser tab. Your own workspace is never changed. A red DEMO MODE banner stays at the top, the top bar says DEMO DATA, and reports say DEMO DATA -- NOT REAL. Demo data is fictional; never post it to live Tally accounts.

**Step 1: Open demo mode --** Choose ▶ Try demo mode in the top bar and confirm. The page reloads with the demo.

**Step 2: Company 1 --** DEMO - Malabar Trading Co., Federal Bank, November 2026: 7 bank transactions, 6 ledger entries, 5 approved matches, bank-only charges of ₹590, interest of ₹120 and one outstanding cheque of ₹3,000. Expected BRS difference: ₹0.00.

**Step 3: Company 2 --** On the Dashboard, choose DEMO - Cochin Services LLP using Switch project: 5 bank transactions, 5 ledger entries, 4 approved matches, a bank-only charge of ₹295 and an outstanding cheque of ₹2,000. Expected BRS difference: ₹0.00.

**Step 4: Explore every screen --** Transaction matching, Review & exceptions, Outstanding items, Advanced operations, Audit trail and Reports, exactly as in your own work.

**Step 5: Practise CSV import --** The demo CSV files are in the tool's samples/demo-company folder in the source repository; create a practice project in demo mode, import them, map date/reference/debit/credit, confirm the bank ledger and run matching.

**Step 6: Reset or exit --** Reset demo restores the original demo data. Exit demo returns to your own workspace. Demo mode ends when you close the tab.

**Rules --** Demo backups are marked DEMO and cannot be restored into your real workspace (TBR-RST-004); real backups cannot be opened inside demo mode. Demo activity is not sent to Techmin, and the save folder is not used in demo mode.

**Limitations --** The demonstration is not a live-bank test, OCR validation or Tally import certification.


![Demo mode with the red banner and the fictional Malabar Trading project.](images/demo-mode.png){width=16cm}
