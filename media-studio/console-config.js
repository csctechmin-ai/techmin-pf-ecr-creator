/*
 * Techmin Console integration bridge — configuration (no secrets here).
 *
 * Connected 11 December 2026 to the existing Techmin account service (Google Apps Script web app that
 * already serves registration and sign-in for the other Techmin tools). Media Studio is product MEDIA_STUDIO.
 * Owner decisions (11-12-2026): optional sign-in only for location sharing; purpose "usage by region";
 * coordinates rounded to 2 decimals (about 1 km) in the browser AND on the server; kept 180 days.
 * See docs/TECHMIN-CONSOLE-INTEGRATION.md.
 */
window.TECHMIN_CONSOLE_CONFIG = {
  enabled: true,

  // "apps-script": plain-text POST {action, product, ...} to the account service; identity comes from the
  // server-side session token, never from the browser. (The "rest" transport is kept for a future JSON API.)
  transport: "apps-script",
  locationEventUrl: "https://script.google.com/macros/s/AKfycbzzCppbKy8WM9_qZWwFoFUHymF0MpqltPJKSbcEAjFwpMp4Gb9zFz0YM5WxgxmPjOrIIg/exec",
  product: "MEDIA_STUDIO",
  appVersion: "1.0.4",

  // Optional sign-in with the same e-mailed code as the other Techmin tools.
  signIn: true,
  termsUrl: "./terms.html",          // Media Studio's own terms (not the CMA / Project Report terms in /legal/)
  privacyUrl: "./privacy.html",

  purpose: "to understand in which regions of India the free tools are used",
  coordinateDecimals: 2,
  keepDays: 180,
  reportDeniedEvents: true,
  requestTimeoutMs: 30000
};
