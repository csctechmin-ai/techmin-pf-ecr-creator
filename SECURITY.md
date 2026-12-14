# Security

## What these tools do
Most tools run entirely in the browser and send no employee or payroll data to a server. The exceptions are the tools with a sign-in service: the CMA Report Maker and the Project Report Generator save the user's reports in the user's account on Techmin's Google Apps Script service, and take payment through Razorpay.

## Protections built in (version 1.2.0)
- Content Security Policy (meta tag): scripts only from this site and cdnjs.cloudflare.com; no connections to other hosts; no plug-ins; no framing of forms; `base` tag blocked.
- Clickjacking guard: the page breaks out of any frame.
- Referrer policy and `nosniff` hints.
- Links that open a new tab use `rel="noopener noreferrer"`.
- Uploads are limited in size and rows; backup files are checked and unsafe keys (`__proto__`, `constructor`, `prototype`) are removed when restored; only known fields are kept.
- CSV exports prefix cells that start with `=`, `+`, `-` or `@` so spreadsheets treat them as text.
- User text is HTML-escaped before display.

## Added in the October 2026 hardening
- Every page now has a referrer policy and a clickjacking guard (including the CMA guide, CA Office Manager pages and the old ESIC link page).
- The guide pages carry their own strict Content Security Policy: no connections, no forms, no frames.
- CMA Report Maker builds its PDF in the browser; no CMA figures are sent anywhere.
- The www.complypro.co.in Blogger theme has the same protections plus a form honeypot, a send limit and input length caps.

## Added in December 2026: accounts, saved reports and payments
- Sign-in uses a 6-digit code e-mailed to the user (stored only as a hash, short expiry, limited tries, rate limits per e-mail and per day). No passwords exist to steal.
- The session is a token plus an RSA-signed pass that the browser verifies with WebCrypto against a public key; the private key never leaves the server.
- Reports are stored server-side and are readable only by the signed-in owner and the Techmin administrator. The server checks the owner on every call.
- The business name and proprietor name are locked on the server once a report is saved, not only in the page.
- Payments: the price comes from the server, never from the browser. The Razorpay order is created by the server; the browser only opens Razorpay Checkout. After payment the server verifies the Razorpay HMAC signature, asks Razorpay for the payment, checks its status and amount, and refuses a payment ID that was already used (replay guard). Card, UPI and bank details go to Razorpay only; Techmin never receives or stores them. The Razorpay secret is a script property, never in the repository.
- Downloads are refused until the report is paid and are counted and written to the audit log. Daily limits on saves and downloads reduce abuse.
- Every action after sign-in is written to the Audit log (sign-in, create, edit, delete, order, payment, download, denied download, signature failure).
- Error messages to users name a code and never reveal other users' data.
- Limit: hiding the unpaid parts of a report is done in the browser. It deters casual use but cannot stop a technically skilled person from reading code that runs on their own device. The server-side payment record, name lock, counts and audit log are what is enforced.
- Backup is the user's responsibility; users can export and restore JSON.

## Added in the December 2026 hardening (VLE360 4.1.3)
- Every page of the site now also gets a server header Content-Security-Policy that forbids plug-ins (`object-src 'none'`), foreign `<base>` tags and being framed by other sites (`frame-ancestors 'self'`), on top of each page's own policy.
- The VLE360 *Send to counter by QR* and *Free tools* pages now carry their own strict Content-Security-Policy, like the rest of the app.
- Centre mini-website pages (`tools.complypro.co.in/<centre>`) are sent with HSTS, a cross-origin opener and resource policy and a fuller permissions policy, in addition to their strict policy that blocks framing.
- The repository's `main` branch cannot be deleted or force-pushed and existing tags cannot be moved or deleted (GitHub rulesets). Dependabot alerts and private vulnerability reporting are on.
- The site is served by Cloudflare Pages, which provides HTTPS and absorbs network-level (DDoS) attacks for the `pages.dev` service.

## Reporting a vulnerability
Email info@techmincsc.in with the page, steps to reproduce and the effect. Please do not test with real personal data.

## What a static site cannot do
(Historical note: the site has since moved to Cloudflare Pages, which sends the headers in `_headers`.) GitHub Pages cannot send HTTP response headers (HSTS, X-Frame-Options, a strict header CSP) and cannot absorb a network-level (DDoS) attack. For those, place the domain behind a CDN or proxy such as Cloudflare (recommended before wide promotion of the paid tools) and enable: Always use HTTPS, HSTS, bot and rate limiting, and a WAF. Add header rules there: Content-Security-Policy, X-Content-Type-Options, X-Frame-Options or frame-ancestors, Referrer-Policy and Permissions-Policy.

The step-by-step Cloudflare set-up (HSTS, response headers, WAF, bot protection, rate limits, DNSSEC, account hardening) is in `docs/CLOUDFLARE_SECURITY.md`; the `_headers` file carries the same header values.

## Data safety and activity counts (3 December 2026)
- Every tool keeps its data on the user's computer or browser, offers a chosen save folder, auto-save and JSON backups of one record or of everything, and a local audit log of the user's actions (button used, file chosen, download, with date and time; typed text is not recorded).
- While a user is signed in, the tools send the Techmin service only counts from that log (date, category, number) through the `tool.activity` action. The service validates the keys (date and a short plain category), caps the number of keys and values, stores them in the `Tool_Activity` sheet and shows totals in the Techmin Console. No business data is sent.
- Your data stays on your computer or in this browser. Keeping backups is your responsibility. Techmin is not responsible for any loss of data.
- The privacy policy shown in the tools was changed to describe this.

## Known limitation
Resolved: the Excel and PDF libraries are now served from this site itself (no third-party script CDN). The only outside script is Razorpay's checkout on payment pages, which Razorpay updates in place, so it cannot carry a fixed integrity hash; the page policies limit it to checkout.razorpay.com.

## Reporting
Use the contact in `.well-known/security.txt`.


## Added in December 2026: PF Compliance Manager (versions 1.9 to 1.14)
- Arrear, bulk-exit, challan, filing-register and reconciliation data stays in the browser, in the user's save file and in backups. No payroll, UAN or employee data is sent to Techmin.
- Statutory rules live in an effective-dated rule register with a status (confirmed, operationally confirmed, pending legal verification, pending portal verification, manual review). Unverified rules are never activated silently; manual overrides require a reason and apply to one record only.
- Subscription (Rs 249 + GST 18%, rounded to Rs 294, per establishment and paid separately for each, one month prepaid; only the establishment name and an internal id are sent, never employee or payroll data): price, paid-until date and complimentary accounts are decided by the Techmin service, never by the page. The order is created by the server; the signature, payment status, amount and order are verified before access is extended; a payment ID is used once. Complimentary accounts are set by the owner e-mail, the COMP_EMAILS script property or the console. Enforcement is controlled by the SUB_ENFORCE script property. Card, UPI and bank details go to Razorpay only.
- Subscription enforcement date: the service treats the whole PF ECR File Creator as paid-only from 2026-12-20 (IST) unless the script property SUB_ENFORCE contains OFF; the date can be changed with SUB_ENFORCE_FROM. vinodnkunni@gmail.com and vinoddecpl@gmail.com are permanently complimentary in the service code. The subscription notice acceptance is stored only in the browser.
- Support tickets (`tool.ticket`): session-checked, validated, limited to 5 an hour per account; the message and the latest 200 audit-log lines (time, area, action, file and establishment names, counts; no UAN or wage data) are stored in the `Tool_Tickets` sheet and e-mailed to the owner. `admin.ticket_list` needs the console key.
- A challan can only be marked paid, part-paid or reconciled with a TRRN, a payment date and payment evidence.
- Service source folders and the rule engine carry X-Robots-Tag noindex.
- Limit: gating of the tool in the page is a deterrent only; entitlement and payment records are enforced by the service.

- Billing service (v20 of the Apps Script service): a GST tax invoice e-mail follows each receipt; renewal reminders run inside the existing daily trigger (state kept per e-mail in script properties SUBREM_*); the Console dashboard is returned only to calls carrying the admin key. Page calls wait up to 75 seconds; a timeout shows TG-NET-004.

## Added in December 2026: saved data is private to each sign-in (PF ECR File Creator 1.16.0)

Earlier versions saved establishments, wage months, the audit log and the save-file link in the browser under fixed names, so a second person who signed in on the same browser profile could see the first person's data. From 1.16.0 every saved item carries a scope made from the signed-in e-mail (`TGOWNER()` in `shared/gate.js`, used by `shared/ws.js` and the tool). Signing in as a different account, or signing out, reloads the page so that nothing stays in memory. Data left from older versions is never shown automatically: the first account to sign in is asked once whether it is theirs. The data still never leaves the browser; Techmin servers receive no payroll data. A browser profile that is shared and signed in is still a shared computer: use separate browser profiles for separate people, and sign out when you finish.

## Added in December 2026: account separation in every gated tool (gate.js, 12 tools)

`shared/gate.js` now adds the signed-in account to the name of every localStorage key and IndexedDB database a gated tool uses, so no tool shows one account's saved data to another account in the same browser profile (PF ECR File Creator does this itself and opts out with `data-scope="own"`). Keys beginning `tg-`, `tp:` and `pdm_` (sign-in, preferences, payment receipts) are left as they are. Data saved before this change is not shown to anyone; the first account to sign in is asked once, per tool, whether it is theirs (Yes copies it into the account and removes the old copy; No hides it from that account for good). `shared/tests/account-separation.e2e.js` checks this with two accounts. A shared browser profile remains a shared computer: use one profile for each person.

### Earlier data and shared computers (gate.js)
Data from before account separation is moved into the signed-in account automatically only when every account seen in the browser's stored names is that same account; otherwise the account is shown what was found (date, establishment, employee rows, size) and chooses Import, Not mine, or later Delete from the account menu. The account menu also has "Remove my data from this browser when I sign out" (off by default); when on, sign-out deletes this tool's saved items for that account only. `shared/tests/account-choices.e2e.js` checks all of this.

## Billing and blog feed (1.19.0)
- `sub.billing` and `sub.invoice_pdf` require a signed-in session and return only the caller's own receipts; a receipt of another account returns SB-SUB-013.
- `blog.list` is public and read-only. It fetches the public Blogger feed of the Techmin blog, accepts no user input, returns only post title, address on www.complypro.co.in, date and a short text, and sends no user data.
- The filing status on Home is computed in the browser from data kept in the browser.

## Employee Master (1.20.0)
Employee Master data lives only in the browser (inside backups and the save file, with the rest of the establishment data). UAN, Member ID and names are masked on screen and in exports unless the user ticks Show full UAN and names; that choice is written to the audit log. Account-level pages show counts only. Selecting an establishment is a convenience guard in the browser, not server-enforced isolation. The audit log remains editable on the device. Backups contain full values and must be kept private.

## Audit chain and backup checksums (1.21.0)
Audit entries carry the SHA-256 of the previous entry, so an edited or removed entry is detectable on the Audit log page. Someone with access to the device can still rewrite the whole log; the chain detects partial tampering only. Backups carry a SHA-256 checksum of their content, which detects accidental damage and edits, not a deliberate rewrite with a recomputed checksum. Neither is a signature. Column-matching choices are kept in this browser only.

## Filing reminder e-mails (1.22.0)
The reminder uses only the registered e-mail address and name and never payroll or filing data. The stop link carries a 32-character token made from the e-mail address and a server-side secret, so it cannot be guessed or made for another address. Reminder preferences are stored in the sheet `Tool_Prefs`. No new secret is stored in the page.

## Date of birth and deletion (1.22.0)
Date of birth is employee data and is handled like UAN and name: it stays in the browser, is masked on screen until unmasked, and is never sent to Techmin servers. Deleting an establishment or employees removes the data from the browser; backups already downloaded are not changed, so keep them private. Logging out of an establishment saves it, hides masked fields and is required before another establishment is opened.

## Month marks (1.22.0)
A month marked Filed (TRRN, date, amount) or Ignored (reason) is a note kept in the browser and in the backup, like other establishment data. It is not sent to Techmin or EPFO and does not change any generated file. The Home overview shows only counts and status.

## Upload check and typed values (1.23.0)
The comparison of an uploaded monthly file with the Employee Master, and values typed into the monthly table, run only in the browser. UAN, names and wages are not sent to Techmin. The mismatch CSV is made on the user's device and contains UAN and names, so it should be stored like any payroll file.

## Challan receipts (1.24.0)
A receipt attached to a challan is stored as part of the establishment data in the browser and in the backup file. It is never sent to Techmin or EPFO. Only PDF, PNG and JPG files up to 1.5 MB are accepted, and the file is opened from a local copy, not from a server.

## Reconciliation and calendar (1.25.0)
The month reconciliation and the automatic calendar entries are worked out in the browser from the payroll rows, challan register and filing register already held on the user's device. Nothing is sent to Techmin or EPFO. The reconciliation CSV contains challan references and totals only, no employee data.
