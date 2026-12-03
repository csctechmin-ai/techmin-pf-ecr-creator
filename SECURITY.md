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

## Reporting a vulnerability
Email info@techmincsc.in with the page, steps to reproduce and the effect. Please do not test with real personal data.

## What a static site cannot do
GitHub Pages cannot send HTTP response headers (HSTS, X-Frame-Options, a strict header CSP) and cannot absorb a network-level (DDoS) attack. For those, place the domain behind a CDN or proxy such as Cloudflare (recommended before wide promotion of the paid tools) and enable: Always use HTTPS, HSTS, bot and rate limiting, and a WAF. Add header rules there: Content-Security-Policy, X-Content-Type-Options, X-Frame-Options or frame-ancestors, Referrer-Policy and Permissions-Policy.

The step-by-step Cloudflare set-up (HSTS, response headers, WAF, bot protection, rate limits, DNSSEC, account hardening) is in `docs/CLOUDFLARE_SECURITY.md`; the `_headers` file carries the same header values.

## Known limitation
The Excel library is loaded from cdnjs.cloudflare.com without a Subresource Integrity hash. Pin one when the file bytes can be verified.

## Reporting
Use the contact in `.well-known/security.txt`.
