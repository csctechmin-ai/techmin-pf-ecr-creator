/*
 * TECHMIN MEDIA STUDIO — Techmin Console location-consent adapter.
 *
 * Rules implemented here:
 *  - Disabled unless console-config.js provides an HTTPS endpoint (nothing is invented).
 *  - Location is requested only after the in-page consent box AND a button press.
 *  - The browser permission prompt is never bypassed; if permission is already "denied"
 *    the user is not prompted again.
 *  - One event per page session; retries reuse the same event_id so the backend can de-duplicate.
 *  - Coordinates are never written to local storage and media files are never sent.
 *  - Console failures never block the media tools.
 * The module exposes buildPayload() for tests.
 */
(() => {
  "use strict";
  const SESSION_KEY = "techmin_console_location_event_v1";
  const cfg = Object.assign({ enabled: true, locationEventUrl: "", sendCredentials: true, coordinateDecimals: null, reportDeniedEvents: true, requestTimeoutMs: 15000, csrfHeaderName: "X-CSRF-Token" }, window.TECHMIN_CONSOLE_CONFIG || {});

  const configured = () => cfg.enabled !== false && typeof cfg.locationEventUrl === "string" && /^https:\/\/[^\s]+$/i.test(cfg.locationEventUrl);
  const newId = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `evt-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const round = (v, d) => (d === null || d === undefined || !Number.isInteger(d)) ? v : Number(v.toFixed(Math.max(0, Math.min(8, d))));

  function buildPayload({ eventId, permission, position, identity }) {
    const p = {
      event_id: eventId,
      event_type: "media_studio_location_consent",
      product: "TECHMIN_MEDIA_STUDIO",
      occurred_at: new Date().toISOString(),
      permission,
      consent: true,
      source: "browser_geolocation",
      coordinates: null
    };
    if (permission === "granted" && position) {
      p.coordinates = {
        latitude: round(position.coords.latitude, cfg.coordinateDecimals),
        longitude: round(position.coords.longitude, cfg.coordinateDecimals),
        accuracy_m: Math.round(position.coords.accuracy)
      };
      p.position_timestamp = new Date(position.timestamp || Date.now()).toISOString();
    }
    if (identity && identity.userId) p.user_id = String(identity.userId);
    return p;
  }

  async function send(payload) {
    const headers = { "Content-Type": "application/json", "Idempotency-Key": payload.event_id };
    if (typeof cfg.getAuthToken === "function") { const t = await cfg.getAuthToken(); if (t) headers.Authorization = `Bearer ${t}`; }
    if (typeof cfg.getCsrfToken === "function") { const t = await cfg.getCsrfToken(); if (t) headers[cfg.csrfHeaderName || "X-CSRF-Token"] = t; }
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), cfg.requestTimeoutMs || 15000);
    try {
      const r = await fetch(cfg.locationEventUrl, { method: "POST", headers, credentials: cfg.sendCredentials ? "include" : "omit", body: JSON.stringify(payload), signal: ctl.signal, cache: "no-store", referrerPolicy: "strict-origin-when-cross-origin" });
      if (!r.ok) throw new Error(`Console API returned ${r.status}`);
      return true;
    } catch (e) {
      throw new Error(e && e.name === "AbortError" ? "Console API did not respond in time" : (e && e.message) || "network error");
    } finally { clearTimeout(timer); }
  }

  function init({ consentBox, button, statusEl, audit }) {
    let inFlight = false, pending = null; // pending = { eventId, permission, position } awaiting a successful send
    const setStatus = t => { statusEl.textContent = t; };
    const recorded = () => { try { return sessionStorage.getItem(SESSION_KEY); } catch { return null; } };
    const markRecorded = p => { try { sessionStorage.setItem(SESSION_KEY, p); } catch { /* storage may be blocked */ } };
    const refresh = () => { button.disabled = inFlight || !configured() || !consentBox.checked || !!recorded(); };

    if (!configured()) {
      setStatus("Techmin Console connection is not configured yet. Location will not be requested until the Console endpoint is connected. All media tools work without it.");
      consentBox.disabled = true; refresh(); return { configured: false };
    }
    if (recorded()) setStatus(`Location consent result (${recorded()}) already recorded for this browser session.`);
    else setStatus("Optional. Tick the consent box, then press the button. Your browser will ask for permission.");
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: "geolocation" }).then(st => {
        if (st.state === "denied" && !recorded()) setStatus("Location permission is blocked in this browser's site settings. The studio will not ask again; media tools remain available.");
      }).catch(() => {});
    }
    consentBox.addEventListener("change", refresh);

    async function deliver() {
      let identity = null;
      if (typeof cfg.getUserIdentity === "function") { try { identity = await cfg.getUserIdentity(); } catch { identity = null; } }
      await send(buildPayload({ eventId: pending.eventId, permission: pending.permission, position: pending.position, identity }));
      markRecorded(pending.permission);
      const acc = pending.position ? ` Accuracy: about ${Math.round(pending.position.coords.accuracy)} m.` : "";
      setStatus(pending.permission === "granted" ? `Location shared with Techmin Console.${acc}` : `Location ${pending.permission}; the result was recorded in Techmin Console. You can keep using the studio.`);
      audit && audit("Console location event recorded", pending.permission);
      pending = null;
    }

    button.addEventListener("click", async () => {
      if (inFlight || !configured() || !consentBox.checked || recorded()) return;
      inFlight = true; refresh();
      try {
        if (pending) { setStatus("Retrying Techmin Console…"); await deliver(); return; }
        if (!navigator.geolocation) { pending = { eventId: newId(), permission: "unavailable", position: null }; if (cfg.reportDeniedEvents) await deliver(); else setStatus("This browser does not support location access."); return; }
        let state = "prompt";
        if (navigator.permissions && navigator.permissions.query) { try { state = (await navigator.permissions.query({ name: "geolocation" })).state; } catch { /* Safari may not support the query */ } }
        let permission, position = null;
        if (state === "denied") permission = "denied";
        else {
          setStatus("Waiting for your browser's location permission…");
          audit && audit("Location permission requested");
          try {
            position = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 }));
            permission = "granted";
          } catch (err) { permission = err && err.code === 1 ? "denied" : err && err.code === 3 ? "timeout" : "unavailable"; }
        }
        pending = { eventId: newId(), permission, position };
        if (permission !== "granted" && !cfg.reportDeniedEvents) { setStatus(`Location ${permission}. Nothing was sent. Media tools remain available.`); markRecorded(permission); pending = null; return; }
        await deliver();
      } catch (e) {
        setStatus(`Techmin Console could not record the event (${e.message}). Press the button to retry. Coordinates were not saved on this device.`);
        audit && audit("Console location sync failed", e.message);
      } finally { inFlight = false; refresh(); }
    });
    refresh();
    return { configured: true };
  }

  window.TechminConsoleAdapter = Object.freeze({ init, buildPayload, isConfigured: configured });
})();
