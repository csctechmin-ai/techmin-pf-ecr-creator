/*
 * Techmin Console integration bridge — configuration only.
 *
 * Fill this in ONLY with values supplied by the Techmin Console developer.
 * Until locationEventUrl is a confirmed HTTPS endpoint, the location feature stays
 * disabled and the media tools work normally. Never put a permanent secret/API key here.
 * See docs/TECHMIN-CONSOLE-INTEGRATION.md for what each field means.
 */
window.TECHMIN_CONSOLE_CONFIG = {
  // Master switch. The adapter also stays off while locationEventUrl is empty.
  enabled: true,

  // Example only (NOT a confirmed endpoint): "https://tools.complypro.co.in/api/console/media-studio/location-events"
  locationEventUrl: "",

  // Optional: async () => short-lived token from the authenticated Console runtime (sent as Bearer).
  getAuthToken: null,

  // Optional: async () => CSRF token, if the Console uses cookie authentication.
  getCsrfToken: null,
  csrfHeaderName: "X-CSRF-Token",

  // Optional: async () => ({ userId: "..." }) — include ONLY if the backend contract asks the
  // browser to send an identifier. The proposed contract derives identity server-side.
  getUserIdentity: null,

  // Send cookies with the request (needed for cookie-session authentication).
  sendCredentials: true,

  // Round coordinates to this many decimal places before sending (null = as reported by the
  // browser). 3 decimals is roughly 100 m. Use the precision the approved policy permits.
  coordinateDecimals: null,

  // Also send an event when permission is denied / unavailable / timed out (no coordinates).
  reportDeniedEvents: true,

  requestTimeoutMs: 15000
};
