/*
 * TECHMIN MEDIA STUDIO — Techmin Console location-consent adapter (1.0.4).
 *
 *  - Talks to the existing Techmin account service (Apps Script, product MEDIA_STUDIO): plain-text POST,
 *    no custom headers, no cookies. Identity is the server-side session; the browser never asserts who it is.
 *  - Optional sign-in with an e-mailed code (register once: name, firm, mobile, e-mail, terms). Media tools
 *    never require it.
 *  - Location is requested only after sign-in, the consent tick and a button press. The browser prompt is
 *    never bypassed; a blocked permission is not prompted again.
 *  - Coordinates are rounded to 2 decimals here (the server rounds again). One event per page session;
 *    a retry re-sends the same event_id, which the server de-duplicates.
 *  - The session token is kept in localStorage (as the other Techmin tools do); coordinates never are.
 *  - Console failures never block the media tools.
 */
(() => {
  "use strict";
  const DEF = { enabled: true, transport: "apps-script", locationEventUrl: "", product: "MEDIA_STUDIO", appVersion: "", signIn: true,
    termsUrl: "", privacyUrl: "", purpose: "", coordinateDecimals: 2, keepDays: 180, reportDeniedEvents: true, requestTimeoutMs: 30000 };
  const cfg = Object.assign({}, DEF, window.TECHMIN_CONSOLE_CONFIG || {});
  const SESSION_KEY = "techmin_console_location_event_v1";
  const ACCOUNT_KEY = "tg-account-" + cfg.product;

  const configured = () => cfg.enabled !== false && typeof cfg.locationEventUrl === "string" && /^https:\/\/[^\s]+$/i.test(cfg.locationEventUrl);
  const newId = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `evt-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const round = (v, d) => (d === null || d === undefined || !Number.isInteger(d)) ? v : Number(v.toFixed(Math.max(0, Math.min(8, d))));

  function buildPayload({ eventId, permission, position }) {
    const p = { event_id: eventId, consent: true, permission, coordinates: null, app_version: cfg.appVersion };
    if (permission === "granted" && position) {
      p.coordinates = { latitude: round(position.coords.latitude, cfg.coordinateDecimals), longitude: round(position.coords.longitude, cfg.coordinateDecimals), accuracy_m: Math.round(position.coords.accuracy) };
      p.position_timestamp = new Date(position.timestamp || Date.now()).toISOString();
    }
    return p;
  }

  /* ---- service calls (same wire format as shared/gate.js) ---- */
  class ServiceError extends Error { constructor(code, message, field) { super(message); this.code = code; this.field = field; } }
  /* Google's Apps Script front end sometimes rejects a request before the script runs (measured on 11-12-2026:
     roughly 1 in 3 requests from one browser; quick reply without CORS headers, no execution logged). The browser
     reports it as a network error. Retry up to 2 more times (after 1.5 s and 3 s). This is safe for every action:
     a rejected attempt did nothing on the server; if an attempt did run, a repeated code request is answered
     "code sent a moment ago" (treated as success) and tool.location is de-duplicated by event_id. */
  const RETRY_DELAYS = [1500, 3000];
  async function call(action, body) {
    let lastErr;
    for (let attempt = 0; attempt <= RETRY_DELAYS.length; attempt++) {
      if (attempt) await new Promise(r => setTimeout(r, RETRY_DELAYS[attempt - 1]));
      try { return await call1(action, body); }
      catch (e) {
        if (attempt && e.code === "GR-ACC-005" && (action === "tool.login_start" || action === "tool.register")) return { resent: false };
        if (e.code !== "NET") throw e;
        lastErr = e;
      }
    }
    throw lastErr;
  }
  async function call1(action, body) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), cfg.requestTimeoutMs);
    let text;
    try {
      const r = await fetch(cfg.locationEventUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ action, product: cfg.product }, body || {})), redirect: "follow", credentials: "omit", cache: "no-store", signal: ctl.signal });
      text = await r.text();
    } catch (e) {
      throw new ServiceError("NET", e && e.name === "AbortError" ? "Techmin Console did not respond in time." : "Could not reach Techmin Console. Check your internet connection.");
    } finally { clearTimeout(timer); }
    let j; try { j = JSON.parse(text); } catch { throw new ServiceError("NET", "Techmin Console sent an unexpected reply. Please try again."); }
    if (!j.ok) throw new ServiceError((j.error && j.error.code) || "ERR", (j.error && j.error.message) || "Techmin Console could not complete the request.", j.error && j.error.field);
    return j.data;
  }

  /* ---- stored session ---- */
  const loadAccount = () => { try { const a = JSON.parse(localStorage.getItem(ACCOUNT_KEY) || "null"); return a && a.token ? a : null; } catch { return null; } };
  const saveAccount = a => { try { if (a) localStorage.setItem(ACCOUNT_KEY, JSON.stringify({ token: a.token, account: a.account || null })); else localStorage.removeItem(ACCOUNT_KEY); } catch { /* storage blocked */ } };
  const maskEmail = e => String(e || "").replace(/^(.)(.*)(@.*)$/, (m, a, b, c) => a + "*".repeat(Math.min(6, b.length)) + c);

  /* false when the site's Permissions-Policy header switches geolocation off (Chrome/Edge expose this) */
  const policyAllowsLocation = () => { try { const pp = document.permissionsPolicy || document.featurePolicy; return !pp || typeof pp.allowsFeature !== "function" || pp.allowsFeature("geolocation"); } catch { return true; } };

  function init({ root, audit }) {
    const $ = sel => root.querySelector(sel);
    const statusEl = $("#locationStatus"), consentBox = $("#locationConsent"), button = $("#requestLocation");
    const authBox = $("#consoleAuth"), whoEl = $("#consoleWho"), signOutBtn = $("#consoleSignOut");
    let account = loadAccount(), inFlight = false, pending = null, step = "email", email = "";
    const setStatus = t => { statusEl.textContent = t; };
    const recorded = () => { try { return sessionStorage.getItem(SESSION_KEY); } catch { return null; } };
    const markRecorded = p => { try { sessionStorage.setItem(SESSION_KEY, p); } catch { /* ignore */ } };

    function refresh() {
      const signedIn = !!account;
      authBox.hidden = !configured() || signedIn;
      whoEl.parentElement.hidden = !signedIn;
      if (signedIn) whoEl.textContent = maskEmail(account.account && account.account.email);
      consentBox.disabled = !configured() || !signedIn || !!recorded();
      button.disabled = inFlight || !configured() || !signedIn || !consentBox.checked || !!recorded();
      renderAuth();
    }

    /* -- sign-in / registration form (built with DOM APIs; no innerHTML with user data) -- */
    function el(tag, attrs, ...kids) { const n = document.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => { if (k === "text") n.textContent = v; else n.setAttribute(k, v); }); kids.forEach(k => k && n.appendChild(k)); return n; }
    function field(id, label, type = "text", extra = {}) { const i = el("input", Object.assign({ id, type, autocomplete: "off" }, extra)); return el("label", { class: "console-field" }, document.createTextNode(label), i); }
    function renderAuth() {
      if (authBox.hidden || authBox.dataset.step === step) return;
      authBox.dataset.step = step; authBox.textContent = "";
      const form = el("form", { class: "console-form", novalidate: "" });
      const msg = el("p", { class: "console-msg", role: "alert" });
      if (step === "email") {
        form.append(el("p", { class: "field-note", text: "Sign in with your Techmin account to share your location. We e-mail you a 6-digit code — no password. New here? You can register in a minute." }),
          field("cEmail", "E-mail address", "email", { autocomplete: "email", required: "" }), el("button", { class: "button button-secondary", type: "submit", text: "Send sign-in code" }));
      } else if (step === "register") {
        form.append(el("p", { class: "field-note", text: "This e-mail is not registered yet. Register once (free) — the same details as the other Techmin tools." }),
          field("cName", "Your name"), field("cFirm", "Firm or organisation"), field("cMobile", "Mobile number (10 digits)", "tel", { inputmode: "numeric", autocomplete: "tel" }),
          field("cRole", "How you use the tools (optional)"));
        const terms = el("label", { class: "check-inline" }, el("input", { type: "checkbox", id: "cTerms" }), document.createTextNode(" I accept the "));
        terms.append(el("a", { href: cfg.termsUrl, target: "_blank", rel: "noopener", text: "Terms of use" }), document.createTextNode(" and "), el("a", { href: cfg.privacyUrl, target: "_blank", rel: "noopener", text: "Privacy policy" }), document.createTextNode("."));
        form.append(terms, el("button", { class: "button button-secondary", type: "submit", text: "Register and send code" }), el("button", { class: "small-action", type: "button", id: "cBack", text: "Use another e-mail" }));
      } else {
        form.append(el("p", { class: "field-note", text: `Enter the 6-digit code sent to ${maskEmail(email)}. It is valid for 10 minutes.` }),
          field("cCode", "Code", "text", { inputmode: "numeric", autocomplete: "one-time-code", maxlength: "6" }), el("button", { class: "button button-secondary", type: "submit", text: "Sign in" }), el("button", { class: "small-action", type: "button", id: "cBack", text: "Use another e-mail" }));
      }
      form.append(msg); authBox.append(form);
      const back = form.querySelector("#cBack"); if (back) back.addEventListener("click", () => { step = "email"; delete authBox.dataset.step; renderAuth(); });
      form.addEventListener("submit", async ev => {
        ev.preventDefault(); const btn = form.querySelector("button[type=submit]"); btn.disabled = true; msg.textContent = "";
        try {
          if (step === "email") {
            email = form.querySelector("#cEmail").value.trim().toLowerCase();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ServiceError("FORM", "Enter a valid e-mail address.");
            try { await call("tool.login_start", { email }); step = "code-login"; }
            catch (e) { if (e.code === "GR-ACC-003") step = "register"; else throw e; }
          } else if (step === "register") {
            if (!form.querySelector("#cTerms").checked) throw new ServiceError("FORM", "Please tick the box to accept the Terms of use and Privacy policy.");
            await call("tool.register", { email, name: form.querySelector("#cName").value, firm: form.querySelector("#cFirm").value, mobile: form.querySelector("#cMobile").value, role: form.querySelector("#cRole").value, accept: true });
            step = "code-register"; audit && audit("Techmin account registration started");
          } else {
            const code = form.querySelector("#cCode").value.trim();
            const s = await call(step === "code-register" ? "tool.verify" : "tool.login", { email, code });
            account = { token: s.token, account: s.account }; saveAccount(account);
            setStatus("Signed in. Tick the consent box, then press the button to share your location."); audit && audit("Signed in to Techmin Console");
          }
          delete authBox.dataset.step; refresh();
        } catch (e) { msg.textContent = e.message || "Something went wrong. Please try again."; btn.disabled = false; }
      });
    }

    if (!configured()) {
      setStatus("Techmin Console connection is not configured. Location will not be requested. All media tools work without it.");
      consentBox.disabled = true; button.disabled = true; authBox.hidden = true; whoEl.parentElement.hidden = true; return { configured: false };
    }
    if (!policyAllowsLocation()) {
      setStatus("Location sharing is not available on this site yet (it is switched off by the site's security settings). Nothing is requested or sent. All media tools work normally.");
      consentBox.disabled = true; button.disabled = true; authBox.hidden = true; whoEl.parentElement.hidden = true; return { configured: true, policyBlocked: true };
    }
    signOutBtn.addEventListener("click", async () => {
      const t = account && account.token; account = null; saveAccount(null); step = "email"; delete authBox.dataset.step; refresh();
      setStatus("Signed out. Media tools remain available."); if (t) call("tool.logout", { token: t }).catch(() => {});
    });
    consentBox.addEventListener("change", refresh);
    if (recorded()) setStatus(`Location consent result (${recorded()}) already recorded for this browser session.`);
    else setStatus(account ? "Optional. Tick the consent box, then press the button. Your browser will ask for permission." : "Optional. Sign in first if you want to share your location.");
    if (account) call("tool.me", { token: account.token }).then(s => { account = { token: account.token, account: s.account }; saveAccount(account); refresh(); }, e => { if (/^GR-ACC-01[01]$/.test(e.code)) { account = null; saveAccount(null); setStatus("Your sign-in has ended. Sign in again to share your location."); refresh(); } });
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: "geolocation" }).then(st => { if (st.state === "denied" && !recorded()) setStatus("Location permission is blocked in this browser's site settings. The studio will not ask again; media tools remain available."); }).catch(() => {});
    }

    async function deliver() {
      await call("tool.location", Object.assign({ token: account.token }, buildPayload(pending)));
      markRecorded(pending.permission);
      const acc = pending.position ? ` Recorded to about 1 km (reported accuracy ${Math.round(pending.position.coords.accuracy)} m).` : "";
      setStatus(pending.permission === "granted" ? `Location shared with Techmin Console.${acc}` : `Location ${pending.permission}; the result was recorded in Techmin Console. You can keep using the studio.`);
      audit && audit("Console location event recorded", pending.permission);
      pending = null;
    }

    button.addEventListener("click", async () => {
      if (inFlight || !account || !consentBox.checked || recorded()) return;
      inFlight = true; refresh();
      try {
        if (pending) { setStatus("Retrying Techmin Console…"); await deliver(); return; }
        if (!navigator.geolocation) { pending = { eventId: newId(), permission: "unavailable", position: null }; await deliver(); return; }
        let state = "prompt";
        if (navigator.permissions && navigator.permissions.query) { try { state = (await navigator.permissions.query({ name: "geolocation" })).state; } catch { /* Safari */ } }
        let permission, position = null;
        if (state === "denied") permission = "denied";
        else {
          setStatus("Waiting for your browser's location permission…"); audit && audit("Location permission requested");
          try { position = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 })); permission = "granted"; }
          catch (err) { permission = err && err.code === 1 ? "denied" : err && err.code === 3 ? "timeout" : "unavailable"; }
        }
        pending = { eventId: newId(), permission, position };
        if (permission !== "granted" && !cfg.reportDeniedEvents) { setStatus(`Location ${permission}. Nothing was sent.`); markRecorded(permission); pending = null; return; }
        await deliver();
      } catch (e) {
        if (/^GR-ACC-01[01]$/.test(e.code)) { account = null; saveAccount(null); pending = null; setStatus("Your sign-in has ended. Sign in again, then press the button."); }
        else setStatus(`Techmin Console could not record the event (${e.message}). Press the button to retry. Coordinates were not saved on this device.`);
        audit && audit("Console location sync failed", e.message);
      } finally { inFlight = false; refresh(); }
    });
    refresh();
    return { configured: true };
  }

  window.TechminConsoleAdapter = Object.freeze({ init, buildPayload, isConfigured: configured, maskEmail, policyAllowsLocation });
})();
