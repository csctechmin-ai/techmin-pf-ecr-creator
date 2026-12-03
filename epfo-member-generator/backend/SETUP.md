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
   | `SELLER_NAME`, `SELLER_GSTIN`, `SELLER_ADDRESS` | optional; printed on invoices (defaults: Techmin HR Solutions, 32AEQPV4581H1ZZ, Aluva address) |
   | `SELLER_SAC` | the SAC code your CA advises; printed on invoices when set |
4. Run the `setup` function once and accept the permissions (Sheets, Mail, external requests, triggers). It creates the sheet with the tabs Accounts, Payments, Sessions and Log, and a daily trigger (`dailyReminders`, about 9 am) that e-mails renewal reminders 5 days before a subscription ends. Running `setup` again after updating `Code.gs` adds any new columns.

## 2. Deploy
Deploy → New deployment → Web app. Execute as **Me**, access **Anyone**. Copy the `/exec` URL.

## 3. Connect the tool
Put the URL in `epfo-member-generator/config.js`:
`window.EPCFG = { api: "https://script.google.com/macros/s/…/exec", product: "EPFO_MEMBER_GENERATOR", base: 149, gstPercent: 18 };`
Commit and push. While `api` is empty the tool runs without registration or payment.

## 4. Connect the Techmin console
Open the console → **EPFO Member Generator → Employers & payments**, paste the same `/exec` URL and the `ADMIN_KEY`.
The tab lists registrations and payments, downloads CSV, marks a manual payment paid (with a UTR), disables or enables an account and resends a receipt.

## 5. Test before going live
Use the Razorpay test key: register with a test e-mail, pay with a Razorpay test card/UPI, check the receipt e-mail and the console. Then replace the two Razorpay properties with the live key and the new deployment version.

## Notes
- Model: prepaid, one month per payment, no auto-debit. A payment while the period is running adds a month after the current end date; renewal opens 7 days before the end (`RENEW_WINDOW_DAYS`). Constants at the top of `Code.gs`: `BASE_RUPEES`, `GST_PERCENT`, `PERIOD_MONTHS`, `REMIND_DAYS`.
- Price: Rs 149 + GST 18% = 175.82, rounded to Rs 176 a month.
- Invoices are e-mailed as "Tax invoice / receipt" with CGST+SGST when the customer GSTIN starts with 32 (Kerala), IGST otherwise. Have your CA confirm the format and SAC.
- The policies in the Help menu (Terms, Refund, Privacy, Security, Support) are written as a starting point. Have your lawyer review them, and fill in the name of the Grievance Officer. Change `BASE_RUPEES` / `GST_PERCENT` in `Code.gs` and `config.js` together.
- After editing `Code.gs`, use Deploy → Manage deployments → Edit → New version so the URL stays the same.
- Gating is applied in the browser, because employee processing is local. It stops casual use, not a determined developer.
- Mail quota: a consumer Google account can send about 100 e-mails a day (Workspace about 1,500).
