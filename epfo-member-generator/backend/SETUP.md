# Setting up the EPFO Member Generator account service

The service (`Code.gs`) is a Google Apps Script web app. It stores employer accounts and payments in a Google Sheet, e-mails codes and receipts, and creates and verifies Razorpay payments. Employee data is never sent to it.

## 1. Create the script
1. Sign in to the Google account that should own the data (vinodnkunni@gmail.com or a Techmin account).
2. Go to script.google.com, create a New project named "EPFO Member Generator service" and paste the whole of `Code.gs`.
3. Project Settings → Script properties → add:
   | Property | Value |
   |---|---|
   | `ADMIN_KEY` | a long random secret (used by the Techmin console) |
   | `RAZORPAY_KEY_ID` | Razorpay key id (use the `rzp_test_` key first) |
   | `RAZORPAY_KEY_SECRET` | Razorpay key secret |
   | `OWNER_EMAIL` | optional; defaults to vinodnkunni@gmail.com (registrations are copied here) |
   | `SELLER_NAME`, `SELLER_GSTIN`, `SELLER_ADDRESS` | optional; printed on the payment receipt (defaults: Techmin HR Solutions, 32AEQPV4581H1ZZ, Aluva address) |
   | `SIGN_PRIVATE_KEY` | **required.** The private signing key (PEM, PKCS#8). See step 1A |
4. Run the `setup` function once and accept the permissions (Sheets, Mail, external requests, triggers). It creates the sheet with the tabs Accounts, Payments, Sessions and Log, and a daily trigger (`dailyReminders`, about 9 am) that e-mails renewal reminders 5 days before a subscription ends. Running `setup` again after updating `Code.gs` adds any new columns.

## 1A. Make the signing keys (once)
The service signs each subscription statement and download ticket; the tool checks them with the matching public key.

**Easiest way:** open `make-keys.html` (in this folder, or at https://tools.complypro.co.in/epfo-member-generator/backend/make-keys.html), press **Make a new key pair**, copy the private key into the script property `SIGN_PRIVATE_KEY`, and keep the public key for `config.js`. It runs only in your browser.

**Alternative, with OpenSSL:**

```
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out epfo_sign_private.pem
openssl pkey -in epfo_sign_private.pem -pubout -outform DER | base64 -w0 > epfo_sign_public.b64
```
- Paste the whole content of `epfo_sign_private.pem` (including the BEGIN/END lines) into the script property `SIGN_PRIVATE_KEY`. Never put it in the repository or send it to anyone.
- Put the single line from `epfo_sign_public.b64` into `pub` in `config.js` (step 3). It is public and safe to commit.
- If either key is missing the paid feature stays locked (error EP-SEC-001). That is intended.

## 2. Deploy
Deploy → New deployment → Web app. Execute as **Me**, access **Anyone**. Copy the `/exec` URL.

## 3. Connect the tool
Put the URL in `epfo-member-generator/config.js`:
`window.EPCFG = { api: "https://script.google.com/macros/s/…/exec", pub: "<contents of epfo_sign_public.b64>", product: "EPFO_MEMBER_GENERATOR", base: 149, gstPercent: 18 };`
Commit and push. While `api` is empty the tool runs without registration or payment.

## 4. Connect the Techmin console
Open the console → **EPFO Member Generator → Employers & payments**, paste the same `/exec` URL and the `ADMIN_KEY`.
The tab lists registrations, subscription end dates, TXT download counts and payments, downloads CSV, adds a month after a manual payment (with a UTR), disables or enables an account, resends a receipt and shows the activity (audit) log per employer or for all, with CSV download.

## 5. Test before going live
Use the Razorpay test key: register with a test e-mail, pay with a Razorpay test card/UPI, check the receipt e-mail and the console. Then replace the two Razorpay properties with the live key and the new deployment version.

## Notes
- Model: prepaid, one month per payment, no auto-debit. A payment while the period is running adds a month after the current end date; renewal opens 7 days before the end (`RENEW_WINDOW_DAYS`). Constants at the top of `Code.gs`: `BASE_RUPEES`, `GST_PERCENT`, `PERIOD_MONTHS`, `REMIND_DAYS`.
- Price: Rs 149 + GST 18% = 175.82, rounded to Rs 176 a month.
- The software sends a **payment receipt** (with the registration details), not a GST tax invoice. Issue GST tax invoices from your accounting software when a customer asks.
- The policies in the Help menu (Terms, Refund, Privacy, Security, Support) set out the service terms. The Grievance Officer shown is Soumya VM, Office Manager, Techmin Wealth Partners. Change `BASE_RUPEES` / `GST_PERCENT` in `Code.gs` and `config.js` together.
- After editing `Code.gs`, use Deploy → Manage deployments → Edit → New version so the URL stays the same.
- Security model: the subscription is a signed statement (RSA-SHA256) checked in the browser, and each TXT build needs a signed single-use ticket from the service, which also counts and logs the download. Because the file is built in the browser from local data, a person who rewrites the page code on their own device could still skip the checks; the Terms forbid it and the activity log helps detect it.
- The Audit sheet is the activity log (kept 3 years per the Privacy policy). Archive old rows from time to time.
- Mail quota: a consumer Google account can send about 100 e-mails a day (Workspace about 1,500).

## Free tools with registration (same service)
The same Apps Script web app also serves the free tools that ask for a one-time registration: GSTR-2B Reconciliation, GSTR-7 Return Preparer, PF ECR File Creator, ESIC Monthly Contribution Creator, Statutory Payroll Planner, Techmin Payroll Manager, Income Tax Calculator for Government Employees, Indian Financial Statements Studio and TECHMIN Bank Reconciliation. After pasting the new `Code.gs`, run `setup` once so the **Tool_Users** sheet is created, then Deploy → Manage deployments → Edit → New version. No new script properties are needed: the signing key and `ADMIN_KEY` are shared.
- Registration is free; sign-in is by a 6-digit e-mailed code (15 minutes, 5 tries, 45 s between codes). One person can register separately for each tool. Each registration is e-mailed to the owner address (vinodnkunni@gmail.com) when it starts and when the e-mail is verified, and is listed in the console under **Free tools: users** (filter by tool; enable or disable).
- To add another tool: add it to the `TOOLS` table in `Code.gs` and to `shared/gate-tools.js`, and load `shared/gate.js` in the tool page with `data-product`.
- Error codes start with GR-ACC (account); the client adds TG-NET (network) and TG-SEC (sign-in security).

## Paid report products: CMA Report Maker and Project Report Generator (same service)
The same web app serves two products that are free to register for and paid per report: `CMA_REPORT_MAKER` (Rs 399 + 18% GST = 470.82, rounded to Rs 471) and `PROJECT_REPORT_GENERATOR` (Rs 499 + 18% GST = 588.82, rounded to Rs 589). The price is set in the `TOOLS` table in `Code.gs` (`paid: {price, gst, total}`) and must match `shared/gate-tools.js`; the server uses its own table, never a price sent by the browser.
- After pasting the new `Code.gs`, run `setup` once. It creates the sheets **Reports** (one row per saved report: owner, business, proprietor, status, version, download counts), **ReportData** (the report JSON, chunked) and **RPayments** (receipt, Razorpay order and payment IDs, amount, GST, round-off). Then Deploy → Manage deployments → Edit → New version.
- The Razorpay `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` script properties are shared with the EPFO tool. Test with the Razorpay test key first, then switch to the live key.
- Flow: `report.save` (server-side name lock once saved) → `report.order` (creates the Razorpay order for the fixed price) → Razorpay Checkout → `report.pay_confirm` (HMAC signature, amount and status check with Razorpay, replay guard on the payment ID) → receipt e-mail → `report.download` (single-use, counted and logged; refused until the report is paid).
- Receipts are numbered `CMA-…` and `PRJ-…`. The software issues a **payment receipt**, not a GST tax invoice.
- Registrations and payments are e-mailed to vinodnkunni@gmail.com and listed in the console under **Paid reports** (registrations, reports, payments, the audit log with CSV download, and resend of a receipt).
- Limits (per user per day): saves and downloads are capped (`RP-SEC-005`, `RP-SEC-004`); each user may keep a limited number of saved reports (`RP-REP-004`).
- Error codes: `RP-REP-001..006` (reports), `RP-LOCK-001` (name lock), `RP-PAY-001..020` (payment), `RP-DL-001`, `RP-SEC-004/005`. The client adds `TG-NET`/`TG-SEC`. The user guides list the user-facing solutions.
- Honest limit: the preview that hides the figure sections is applied in the browser, so it is a sign-in and payment step, not a vault. What the server enforces is the payment record, the name lock, the download counts and the audit log. The Terms forbid circumventing the checks.
- Backup is the user's responsibility (Backup and saving, JSON export and restore). Techmin gives no data-recovery assurance.
- Public policies are in `legal/` (terms, privacy, refund, contact). They have been reviewed by the owner's lawyer; re-review them when prices or practices change.


## Version 11: activity counts

Deploy a new version of the web app. Run `setup` once so the `Tool_Activity` sheet is created. The tools send counts only (date, category, number) with `tool.activity`; the Techmin Console reads totals with `admin.tool_activity`.

## Version 12: Partnership Deed Maker sign-in

Adds the product `PARTNERSHIP_DEED_MAKER` to the tool list, so the Partnership Deed Maker uses the same register and sign-in service as the other tools. It has no price here: the Rs 599 per deed is taken by the tool's own payment flow. Deploy a new version of the web app; no new sheet is needed.

## Version 13: TECHMIN Bank Reconciliation (4 December 2026)

Deployed on 4 December 2026 as version 13 of the existing web-app deployment ("Bank Reconciliation 2.0.0: BANK_RECONCILIATION product, export_download event, admin.tool_audit"). The URL is unchanged. No new sheet or script property is needed.

- `TOOLS.BANK_RECONCILIATION` — label *TECHMIN Bank Reconciliation*, URL https://tools.complypro.co.in/bank-reconciliation/. It is free, with no price, and uses the same register, verify, sign-in and session calls as the other free tools (`tool.register`, `tool.verify`, `tool.login_start`, `tool.login`, `tool.me`, `tool.logout`). Registrations are e-mailed to the owner address and listed in the console.
- `RPT_EVENTS` gains `export_download`. Bank Reconciliation sends `app_open`, `export_download` (detail: file type), `backup_download` (detail: file type) and `import_data` (detail: `restore`) through `report.events`. These are written to the **Audit** sheet with `source = BANK_RECONCILIATION`.
- The tool also sends daily counts of its audit actions by type through `tool.activity` (sheet **Tool_Activity**), like the other free tools.
- New admin call `admin.tool_audit` (filters: `product`, `email`, `event`, `limit` up to 3000). It returns activity rows for free tools (products without a price, events in `RPT_EVENTS`) and a count per tool and event. The console shows this in the *Free-tool activity and downloads* card under *Free tools: registered users*.
- No bank data, amounts, narrations, account numbers, company names or file contents are ever sent to the service. Detail strings pass through `cleanDetail_`, which masks long digit runs and limits the length.
- Rollback: Deploy → Manage deployments → Edit → choose version 12 → Deploy. The tool then shows "Unknown product" (EP-ACC-000) at sign-in, and the other tools keep working.



## Subscription per establishment (versions 21 to 23, 12 December 2026)
Deployed on 12 December 2026 as versions 21, 22 and 23 of the existing web-app deployment (same URL). Each establishment is paid, unpaid or expired on its own (Rs 249 + GST a month each).
- New sheets, created automatically on first use: **Tool_Est** (one row per establishment of an account: id, name, paid_until, last receipt, removed flag) and **Tool_Est_Pay** (one row per establishment on every payment, for the console). No setup run is needed.
- Routes: `sub.sync` and `sub.status` accept the list of establishments (id and name only); `sub.order` takes `est_ids` and charges Rs 294 for each; `sub.quote` returns the lines and price; `admin.sub_list` returns each account's establishments with PAID, UNPAID, EXPIRED or COMPLIMENTARY, the user's name and the payments by establishment; `admin.sub_add_month` takes `est_ids`.
- Receipts and GST tax invoices list each establishment; renewal reminders name the establishments. Complimentary accounts (vinodnkunni@gmail.com, vinoddecpl@gmail.com) have every establishment unlocked.
- Version 22 writes an account row with one read and one write (faster sign-in codes). Version 23 adds the user's name to the console list.
- The live script also holds the media-studio location functions that are not in this file; paste only the subscription and sign-in sections when updating, as was done here.

## Billing, invoice PDF and blog feed (versions 24 to 26, 12 December 2026)
Deployed as versions 24, 25 and 26 of the existing web-app deployment (same URL). Only the subscription region, the route lines and `mail_` were replaced in the live script; the live-only functions were kept.
- New routes: `sub.billing` (the signed-in user's receipts with establishments and periods), `sub.invoice_pdf` (one receipt's GST invoice as a PDF, base64; error SB-SUB-013 if the receipt is not the user's) and `blog.list` (public: latest posts of https://www.complypro.co.in/ from the Blogger JSON feed, cached for an hour under `blog_list_v3`).
- The invoice e-mail attaches the PDF, which carries the Techmin Wealth Partners logo read from https://tools.complypro.co.in/shared/techmin-logo.png (cached 6 hours). If the PDF cannot be made, the e-mail still goes and `invoice_pdf_error` is logged.
- `mail_(to, subject, body, html, attachments)` now takes attachments. `admin.sub_list` returns the latest 2000 establishment payments for the console revenue CSV.
- UrlFetchApp (logo and blog) uses the external-request permission; if Apps Script asks for authorisation after a deploy, approve it once from the owner account.
- Rollback: Manage deployments, Edit, choose version 23.

## v27: filing reminders (PF ECR File Creator 1.22.0)
1. Paste the block between `REMINDERS-START` and `REMINDERS-END` from Code.gs (it is placed before the "GSTR-2B Reconciliation: free registration" comment), add the line `try { filingReminders_(); } catch (e) {}` after the `subReminders_()` line in `dailyReminders`, and add the three `case 'rem.*'` lines after `case 'blog.list'` in `handle_`.
2. In Gmail of the account that owns the script (admin@techmincsc.in), Settings, Accounts, "Send mail as", add info@techmincsc.in and verify it. Then run `remindersDryRun()` from the editor: the log must list info@techmincsc.in under aliases. The first run asks for permission to send mail with Gmail; approve it once from that account.
3. Deploy a new version of the web app. The existing daily trigger (`dailyReminders`) does the rest; no new trigger is needed.
4. Optional: run `remindersSendTest()` to send one sample to the owner.
