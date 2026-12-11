# Cloudflare security set-up for tools.complypro.co.in

GitHub Pages cannot send HTTP security headers or absorb attacks. The domain already answers through Cloudflare (responses carry `cf-ray`), so the protections below are switched on in the Cloudflare dashboard. The `_headers` file in the repository carries the same header values and is used automatically if the site is served by Cloudflare Pages.

Do these once, in this order. Each takes under a minute.

## 1. HTTPS and HSTS (SSL/TLS)
- SSL/TLS → Overview: mode **Full (strict)**.
- Edge Certificates: **Always Use HTTPS** on; **Minimum TLS Version 1.2**; **TLS 1.3** on; **Automatic HTTPS Rewrites** on.
- Edge Certificates → **HSTS**: enable, max-age 12 months, include subdomains on, preload on (turn preload on only when every subdomain of complypro.co.in serves HTTPS).

## 2. Security headers (Rules → Transform Rules → Modify Response Header)
Create one rule, "Security headers", applying to all incoming requests of hostname `tools.complypro.co.in`. Set static headers:

| Header | Value |
|---|---|
| X-Content-Type-Options | nosniff |
| X-Frame-Options | SAMEORIGIN |
| Referrer-Policy | strict-origin-when-cross-origin |
| Permissions-Policy | camera=(), microphone=(), geolocation=(), usb=(), serial=(), bluetooth=(), interest-cohort=() |
| Cross-Origin-Opener-Policy | same-origin-allow-popups |
| Cross-Origin-Resource-Policy | same-site |
| X-Permitted-Cross-Domain-Policies | none |

Every page already carries its own strict Content Security Policy in a meta tag. Do not add a header CSP that is stricter than the page meta tags without testing: Razorpay Checkout (`checkout.razorpay.com`, `api.razorpay.com`) and the Apps Script service (`script.google.com`, `script.googleusercontent.com`) must stay allowed on the paid tool pages.

## 3. Web Application Firewall and bots (Security)
- Security → WAF → Managed rules: turn on **Cloudflare Managed Ruleset** and **OWASP Core Ruleset** (sensitivity: medium, action: managed challenge).
- Security → Bots: **Bot Fight Mode** on.
- Security → Settings: Security level **Medium**; Browser Integrity Check on; Challenge Passage 30 minutes.
- WAF custom rule: block requests to `/.git`, `/.env`, `/backend`, `*.gs`, `*.map` that are not needed publicly. (Note: `epfo-member-generator/backend/` holds `Code.gs` and `SETUP.md` as documents. They hold no secrets; the keys are script properties. Blocking them is optional hardening.)

## 4. Rate limiting (Security → WAF → Rate limiting rules)
- Rule "Pages": any URI path on the host, 120 requests per minute per IP, action Managed Challenge for 10 minutes.
- The sign-in, saving, payment and download calls go to Google Apps Script, not to this domain, so they are limited by the service itself: 5 sign-in codes an hour per e-mail, 45 seconds between codes, daily caps on saves (600) and downloads (300), single-use payment IDs.

## 5. DDoS and caching
- DDoS protection is automatic on every Cloudflare plan. Keep **Under Attack Mode** for emergencies only.
- Caching → Configuration: Browser Cache TTL "Respect existing headers"; make sure `sw.js` is not cached for long (it is `no-cache` in `_headers`).

## 6. DNS and account
- DNSSEC: enable (DNS → Settings) and add the DS record at the domain registrar.
- Add CAA records limiting certificate issuers (for example `0 issue "letsencrypt.org"`, `0 issue "pki.goog"`, `0 issue "digicert.com"`).
- Cloudflare account: enable two-factor authentication, use a hardware key if possible, and remove unused API tokens.
- GitHub: enable two-factor authentication, branch protection on `main`, secret scanning and Dependabot alerts.
- Google account that runs the Apps Script (admin@techmincsc.in): 2-Step Verification (or a passkey) and a recovery e-mail. Keep `ADMIN_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `SIGN_PRIVATE_KEY` only in Script properties.
- Razorpay: two-factor authentication, restrict the live key to this use, and watch for webhook or payment alerts.

## 7. Check
- https://securityheaders.com/?q=tools.complypro.co.in should show grade A or better.
- https://www.ssllabs.com/ssltest/ should show A or A+.
- Open a paid tool, register, make a Rs 1 test payment on the Razorpay test key and confirm Checkout still opens (it fails if a header CSP blocks `checkout.razorpay.com`).

## TECHMIN Media Studio: location exception (11 December 2026)
The site is served by Cloudflare Pages, which applies `_headers`. Media Studio 1.0.4 can share an approximate location after sign-in and consent, so `_headers` has a `/media-studio/*` block. It removes the site-wide `Permissions-Policy` (`! Permissions-Policy`) and sets one with `geolocation=(self)`. Every other page keeps `geolocation=()` and the Razorpay `payment=` rule. This was verified with `wrangler pages dev` before deployment. If the site is ever served only through a Cloudflare proxy instead, create the same exception as a Modify Response Header rule matching `starts_with(http.request.uri.path, "/media-studio/")`.
