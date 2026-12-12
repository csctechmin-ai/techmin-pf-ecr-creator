/* Techmin free tools: home page, free registration and sign-in by an e-mailed code. No payment, no password.
   The service returns a pass signed with its private key; this page checks it with the public key in gate-config.js,
   so a pass edited in the browser is rejected. The tool itself runs in the browser; this gate is a sign-in step, not a vault. */
(function () {
  "use strict";
  var me = document.currentScript, PRODUCT = me && me.getAttribute("data-product");
  var CFG = window.TGCFG || { api: "" }, T = (window.TGTOOLS || {})[PRODUCT];
  if (!PRODUCT || !T) return;
  var LS = "tg-account-" + PRODUCT, root = document.documentElement;
  /* Account scope: every tool keeps its saved data under a key made from the signed-in e-mail, so two people using one browser never see each other's data. */
  function hash53(str) { var h1 = 0xdeadbeef, h2 = 0x41c6ce57, i, c; for (i = 0; i < str.length; i++) { c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); }
  function scopeOf(email) { return email ? "u" + hash53(String(email).trim().toLowerCase()) : ""; }
  function peekEmail() { try { var s0 = JSON.parse(localStorage.getItem(LS) || "null"); return s0 && s0.token && s0.account && s0.account.email ? s0.account.email : ""; } catch (e) { return ""; } }
  window.TGOWNER = function () { if (!enabled()) return ""; var em = (window.TGATE && window.TGATE.account && window.TGATE.account() && window.TGATE.account().email) || peekEmail(); return em ? scopeOf(em) : "none"; };
  var st = { token: "", account: null, pass: null, ok: false };

  /* ---------- small helpers ---------- */
  function h(tag, a) {
    var e = document.createElement(tag); a = a || {};
    Object.keys(a).forEach(function (k) { if (k === "text") e.textContent = a[k]; else if (k === "class") e.className = a[k]; else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), a[k]); else if (a[k] !== false && a[k] != null) e.setAttribute(k, a[k]); });
    for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c == null) continue; (Array.isArray(c) ? c : [c]).forEach(function (x) { e.appendChild(typeof x === "string" ? document.createTextNode(x) : x); }); }
    return e;
  }
  function btn(label, fn, cls, extra) { var b = h("button", Object.assign({ type: "button", class: "tg-btn " + (cls || ""), text: label, onclick: fn }, extra || {})); return b; }
  function busy(b, on) { b.disabled = !!on; b.classList.toggle("tg-busy", !!on); }
  function toast(msg, kind) {
    var t = document.getElementById("tg-toast"); if (!t) { t = h("div", { id: "tg-toast", role: "status", "aria-live": "polite" }); document.body.appendChild(t); }
    t.className = "tg-toast " + (kind || ""); t.textContent = msg; t.style.display = "block"; clearTimeout(toast.t); toast.t = setTimeout(function () { t.style.display = "none"; }, 5000);
  }
  function enabled() { return !!CFG.api; }

  /* ---------- the signed pass ---------- */
  function u8(b64) { var bin = atob(b64), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; }
  var keyP = null;
  function pubKey() {
    if (!CFG.pub) return Promise.reject({ code: "TG-SEC-001", message: "The security key of this copy of the tool is not set up. Please contact Techmin." });
    if (!window.crypto || !window.crypto.subtle) return Promise.reject({ code: "TG-SEC-001", message: "This browser cannot check your sign-in securely. Use a current version of Chrome, Edge or Firefox over https." });
    return keyP || (keyP = window.crypto.subtle.importKey("spki", u8(CFG.pub), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]));
  }
  function verifyPass(o, email) {
    if (!o || !o.payload || !o.sig) return Promise.reject({ code: "TG-SEC-002", message: "The sign-in could not be verified. Please sign in again." });
    return pubKey().then(function (k) { return window.crypto.subtle.verify("RSASSA-PKCS1-v1_5", k, u8(o.sig), new TextEncoder().encode(o.payload)); }).then(function (ok) {
      var p = ok ? JSON.parse(o.payload) : null, n = Date.now();
      if (!p || p.k !== PRODUCT || (email && p.email !== email) || Date.parse(p.until) <= n || p.iat > n + 600000) throw { code: "TG-SEC-002", message: "The sign-in could not be verified or has ended. Please sign in again." };
      return p;
    });
  }
  function save() { try { if (st.token) localStorage.setItem(LS, JSON.stringify({ token: st.token, account: st.account, pass: st.pass })); else localStorage.removeItem(LS); } catch (e) {} }
  function setSession(d) { return verifyPass(d.pass, d.account && d.account.email).then(function () { st.token = d.token || st.token; st.account = d.account; st.pass = d.pass; st.ok = true; save(); }); }

  /* ---------- service call ---------- */
  function call(action, body) {
    return call1(action, body).catch(function (e) {
      /* a busy or failed moment on the service: try once more (never for payments or downloads) */
      if (e && (e.code === "EP-SYS-001" || e.code === "EP-ACC-999" || e.code === "TG-NET-003") && !/order|pay|download/.test(action)) return new Promise(function (r) { setTimeout(r, 2500); }).then(function () { return call1(action, body); });
      throw e;
    });
  }
  function slowOn() { var t = setTimeout(function () { if (document.getElementById("tg-slow")) return; var d = document.createElement("div"); d.id = "tg-slow"; d.setAttribute("role", "status"); d.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);top:10px;z-index:99999;background:#fff3cd;color:#5a4300;border:1px solid #e0c36a;border-radius:8px;padding:8px 14px;font:14px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.2)"; d.textContent = "The Techmin service is slow to reply. Please wait; do not press the button again."; document.body.appendChild(d); }, 8000); return function () { clearTimeout(t); var d = document.getElementById("tg-slow"); if (d) d.remove(); }; }
  function call1(action, body) {
    var slowOff = slowOn();
    return call2(action, body).then(function (r) { slowOff(); return r; }, function (e) { slowOff(); throw e; });
  }
  function call2(action, body) {
    if (!enabled()) return Promise.reject({ code: "TG-NET-002", message: "The account service is not set up yet." });
    var ctl = typeof AbortController !== "undefined" ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 75000);
    return fetch(CFG.api, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ action: action, product: PRODUCT }, body || {})), redirect: "follow", credentials: "omit", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.text(); })
      .then(function (t) { clearTimeout(to); var j; try { j = JSON.parse(t); } catch (e) { throw { code: "TG-NET-003", message: "The service sent an unexpected reply. Please try again." }; } if (!j.ok) throw { code: (j.error && j.error.code) || "TG-ACC-999", message: (j.error && j.error.message) || "Something went wrong.", field: j.error && j.error.field }; return j.data; },
        function (e) { clearTimeout(to); if (e && e.name === "AbortError") throw { code: "TG-NET-004", message: "The service took too long to reply. Your step may already have been saved: press Sign in to continue, or try again." }; throw e && e.code ? e : { code: "TG-NET-001", message: "Could not reach the Techmin service. Check your internet connection and try again." }; });
  }
  function fail(e) { toast((e && e.message ? e.message : "Something went wrong.") + (e && e.code ? " [" + e.code + "]" : ""), "err"); }

  /* ---------- locking the tool until signed in ---------- */
  var saved = null; try { saved = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) {}
  var SCOPE0 = window.TGOWNER();
  /* Account separation for every tool that uses this gate: the names of everything a tool saves in this browser (localStorage keys and IndexedDB databases) get the signed-in account added, so a second account never sees the first one's data. Tools do not need to change. */
  var SEEN = { ls: {}, idb: {} }, NATIVE = null, SCOPED = me.getAttribute("data-scope") !== "own" && enabled() && typeof Storage !== "undefined";
  if (SCOPED) (function () {
    var SKIP = /^(tg-|tp:|pdm_)/, P = Storage.prototype, g = P.getItem, st0 = P.setItem, rm = P.removeItem, key0 = P.key, clr = P.clear, IF = window.IDBFactory && IDBFactory.prototype, op = IF && IF.open, del = IF && IF.deleteDatabase, dbs = IF && IF.databases;
    function sfx() { var o = window.TGOWNER(); return o ? "~" + o : ""; }
    function isLocal(t) { try { return t === window.localStorage; } catch (e) { return false; } }
    function mapKey(k) { k = String(k); if (SKIP.test(k)) return k; var q = sfx(); if (!q || k.slice(-q.length) === q) return k; SEEN.ls[k] = 1; return k + q; }
    function mapDb(n) { n = String(n); var q = sfx(); if (!q || n.slice(-q.length) === q) return n; SEEN.idb[n] = 1; return n + q; }
    P.getItem = function (k) { return g.call(this, isLocal(this) ? mapKey(k) : k); };
    P.setItem = function (k, v) { return st0.call(this, isLocal(this) ? mapKey(k) : k, v); };
    P.removeItem = function (k) { return rm.call(this, isLocal(this) ? mapKey(k) : k); };
    P.clear = function () { if (!isLocal(this)) return clr.call(this); var q = sfx(), del2 = [], i, k; for (i = 0; i < this.length; i++) { k = key0.call(this, i); if (k && !SKIP.test(k) && q && k.slice(-q.length) === q) del2.push(k); } del2.forEach(function (x) { rm.call(window.localStorage, x); }); };
    if (IF) { IF.open = function (n, v) { return v === undefined ? op.call(this, mapDb(n)) : op.call(this, mapDb(n), v); }; IF.deleteDatabase = function (n) { return del.call(this, mapDb(n)); }; }
    var DBS0 = null; try { if (dbs) dbs.call(indexedDB).then(function (l) { DBS0 = (l || []).map(function (x) { return x.name; }); }, function () {}); } catch (e) {}
    NATIVE = { get: function (k) { try { return g.call(window.localStorage, k); } catch (e) { return null; } }, set: function (k, v) { try { st0.call(window.localStorage, k, v); } catch (e) {} }, rm: function (k) { try { rm.call(window.localStorage, k); } catch (e) {} }, key: function (i) { return key0.call(window.localStorage, i); }, len: function () { return window.localStorage.length; }, op: op, del: del, sfx: sfx, dbs0: function () { return DBS0; }, dbs: function () { return dbs ? dbs.call(indexedDB).then(function (l) { return (l || []).map(function (x) { return x.name; }); }) : Promise.resolve([]); } };
  })();
  /* Data saved by earlier versions has no owner. It stays hidden. If every sign-in seen in this browser is the current account it is moved in with a notice; otherwise the account is shown what was found and asked. */
  var EMAILRE = /[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/g;
  function evidenceEmails() { var set = {}, i, k, m; try { for (i = 0; i < window.localStorage.length; i++) { k = window.localStorage.key(i); if (!k || k.indexOf("~u") > 0 || /^tg-account-/.test(k)) continue; m = k.match(EMAILRE); if (m) m.forEach(function (e) { set[e.toLowerCase()] = 1; }); } } catch (e) {} return Object.keys(set); }
  function legacyState() {
    if (!NATIVE || !st.ok) return null; var o = window.TGOWNER(); if (!o || o === "none") return null;
    var q = NATIVE.sfx(), names = Object.keys(SEEN.ls).filter(function (n) { return !/theme$/i.test(n); }), items = [], i, k;
    for (i = 0; i < NATIVE.len(); i++) { k = NATIVE.key(i); if (!k || /^(tg-|tp:|pdm_)/.test(k) || k.indexOf("~u") > 0 || /theme$/i.test(k)) continue; if (names.some(function (n) { return k === n || k.indexOf(n + "-") === 0; }) && NATIVE.get(k + q) === null) items.push(k); }
    var d0 = NATIVE.dbs0(), idbs = Object.keys(SEEN.idb).filter(function (n) { return d0 && d0.indexOf(n) >= 0 && d0.indexOf(n + q) < 0; });
    return items.length || idbs.length ? { items: items, idbs: idbs, q: q, o: o } : null;
  }
  function summarize(ls) {
    var b = { date: "", est: "", rows: 0, kb: 0 };
    ls.items.forEach(function (k) { var v = NATIVE.get(k) || ""; b.kb += v.length; try { var o = JSON.parse(v); if (o && typeof o === "object") { if (typeof o.savedAt === "string" && o.savedAt > b.date) b.date = o.savedAt; if (o.workspace && Array.isArray(o.workspace.records) && o.workspace.records.length) b.est = o.workspace.records.map(function (r) { return r.name; }).slice(0, 3).join(", "); else if (o.establishment && o.establishment.name) b.est = o.establishment.name; if (Array.isArray(o.rows)) b.rows = Math.max(b.rows, o.rows.length); } } catch (e) {} });
    var d = b.date ? new Date(b.date) : null, parts = [];
    if (d && !isNaN(d)) parts.push("saved on " + d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }));
    if (b.est) parts.push("for " + b.est); if (b.rows) parts.push(b.rows + " employee row" + (b.rows === 1 ? "" : "s"));
    parts.push("about " + Math.max(1, Math.round(b.kb / 1024)) + " KB" + (ls.idbs.length ? " plus saved files" : ""));
    return parts.join(", ");
  }
  function legacyAsk(ls, fromMenu) {
    var dk = "tg-legacy-no-" + PRODUCT + "-" + ls.o, em = (st.account && st.account.email) || "this account";
    var row = h("div", { class: "tg-row" }, btn("Import into this account", function () { migrate(ls.items, ls.idbs, ls.q); }, "primary"), btn("Not mine", function () { NATIVE.set(dk, "1"); closeDlg(); }));
    if (fromMenu) row.appendChild(btn("Delete it from this browser", function () { if (window.confirm("Delete this earlier data from this browser? This cannot be undone. Make sure you have a backup if you need it.")) { ls.items.forEach(function (k) { NATIVE.rm(k); }); var d = ls.idbs.length; ls.idbs.forEach(function (n) { var r = NATIVE.del.call(indexedDB, n); r.onsuccess = r.onerror = r.onblocked = function () { if (--d <= 0) { closeDlg(); toast("The earlier data was deleted from this browser.", "ok"); } }; }); if (!d) { closeDlg(); toast("The earlier data was deleted from this browser.", "ok"); } } }, "small"));
    modal("Earlier data found in this browser", h("div", null, h("p", null, "This browser holds data from before accounts were kept apart: ", h("b", { text: summarize(ls) + "." })), h("p", { text: "It has no owner on record, so it is not shown to anyone until you decide. Import it only if it is yours; it then becomes part of " + em + " and is removed from the shared place." }), row));
  }
  function legacyCheck() {
    var ls = legacyState(); if (!ls) return; var dk = "tg-legacy-no-" + PRODUCT + "-" + ls.o; if (NATIVE.get(dk)) return;
    var ev = evidenceEmails(), me = ((st.account && st.account.email) || "").toLowerCase();
    if (ev.length && me && ev.every(function (e) { return e === me; })) { migrate(ls.items, ls.idbs, ls.q); return; }
    legacyAsk(ls, false);
  }
  function migrate(items, idbs, q) {
    items.forEach(function (k) { var v = NATIVE.get(k); if (v !== null) { NATIVE.set(k + q, v); NATIVE.rm(k); } });
    var jobs = idbs.map(function (n) { return new Promise(function (res) {
      try { var r = NATIVE.op.call(indexedDB, n); r.onerror = function () { res(); }; r.onsuccess = function () { var src = r.result, names = Array.prototype.slice.call(src.objectStoreNames);
        if (!names.length) { src.close(); res(); return; }
        var t = NATIVE.op.call(indexedDB, n + q); t.onerror = function () { src.close(); res(); };
        t.onsuccess = function () { var dst = t.result, both = names.filter(function (x) { return dst.objectStoreNames.contains(x); });
          if (!both.length) { src.close(); dst.close(); res(); return; }
          var rt = src.transaction(both, "readonly"), data = {}, left = both.length;
          both.forEach(function (sn) { data[sn] = []; var c = rt.objectStore(sn).openCursor(); c.onsuccess = function () { var cur = c.result; if (cur) { data[sn].push([cur.key, cur.value]); cur.continue(); } else if (--left === 0) write(); }; c.onerror = function () { if (--left === 0) write(); }; });
          function write() { try { var wt = dst.transaction(both, "readwrite"); both.forEach(function (sn) { var s2 = wt.objectStore(sn); data[sn].forEach(function (e2) { try { if (s2.keyPath) s2.put(e2[1]); else s2.put(e2[1], e2[0]); } catch (x) {} }); }); wt.oncomplete = function () { src.close(); dst.close(); var dr = NATIVE.del.call(indexedDB, n); dr.onsuccess = dr.onerror = dr.onblocked = function () { res(); }; }; wt.onerror = function () { src.close(); dst.close(); res(); }; } catch (x) { res(); } }
        }; }; } catch (e) { res(); } }); });
    Promise.all(jobs).then(function () { try { sessionStorage.setItem("tg-msg", "Your earlier data now belongs to this account."); } catch (e) {} location.reload(); });
  }
  var hasSaved = !!(enabled() && saved && saved.token && saved.account && saved.pass);
  if (enabled() && !hasSaved) root.classList.add("tg-locked");
  var ready = hasSaved ? verifyPass(saved.pass, saved.account.email).then(function () { st.token = saved.token; st.account = saved.account; st.pass = saved.pass; st.ok = true; }, function () { try { localStorage.removeItem(LS); } catch (e) {} root.classList.add("tg-locked"); }) : Promise.resolve();

  function fire(w) { try { document.dispatchEvent(new CustomEvent("tg-auth", { detail: { state: w, account: st.account } })); } catch (e) {} }
  function signedIn() { return !enabled() || st.ok; }
  function signOut(silent) {
    var co = clearOnOut(), own = window.TGOWNER(), t = st.token; st.token = ""; st.account = null; st.pass = null; st.ok = false; save();
    var wipe = co ? wipeMine(own) : Promise.resolve(); var lo = Promise.all([t ? call("tool.logout", { token: t }).catch(function () {}) : null, wipe]);
    root.classList.add("tg-locked"); try { sessionStorage.setItem("tg-msg", silent ? "Your sign-in ended. Sign in again to continue." : "Signed out."); } catch (e) {} var rl = function () { location.reload(); }; lo.then(rl, rl); setTimeout(rl, 2500); return;
  }
  function refresh() {
    if (!st.token) return;
    call("tool.me", { token: st.token }).then(setSession, function (e) { if (/^GR-ACC-01[01]$/.test(e.code)) { signOut(true); toast(e.message); } }).catch(function () {});
  }

  /* ---------- dialogs ---------- */
  var dlg = null;
  function closeDlg() { if (dlg) { dlg.remove(); dlg = null; } document.removeEventListener("keydown", esc); }
  function esc(e) { if (e.key === "Escape") closeDlg(); }
  function modal(title, body, wide) {
    closeDlg();
    var box = h("div", { class: "tg-modal" + (wide ? " wide" : ""), role: "dialog", "aria-modal": "true", "aria-label": title }, h("div", { class: "tg-mh" }, h("h2", { text: title }), h("button", { type: "button", class: "tg-x", "aria-label": "Close", text: "×", onclick: closeDlg })), h("div", { class: "tg-mb" }, body));
    dlg = h("div", { class: "tg-back", onmousedown: function (e) { if (e.target === dlg) closeDlg(); } }, box); document.body.appendChild(dlg); document.addEventListener("keydown", esc);
    var f = dlg.querySelector("input,select,button.tg-btn"); if (f) f.focus(); return box;
  }
  function field(id, label, input, note) { return h("div", { class: "tg-fld" }, h("label", { for: id, text: label }), input, note ? h("small", { text: note }) : null, h("div", { class: "tg-ferr", id: id + "_e" })); }
  function setErr(id, m) { var e = document.getElementById(id + "_e"); if (e) e.textContent = m || ""; }
  function done(r) { return setSession(r).then(function () { if (window.TGOWNER() !== SCOPE0) { try { sessionStorage.setItem("tg-welcome", r.account.name || ""); } catch (e) {} location.reload(); return; } closeDlg(); root.classList.remove("tg-locked"); mount(); window.scrollTo(0, 0); toast("Signed in as " + r.account.name + ".", "ok"); fire("in"); }); }
  var CODEERR = /^GR-ACC-0(08|09)$/;

  function openAuth(mode) {
    var box = modal(mode === "register" ? "Register" : "Sign in", h("div", { class: "tg-auth" })), inner = box.querySelector(".tg-auth");
    view(inner, mode, {});
  }
  function view(box, mode, d) { box.innerHTML = ""; if (mode === "code") codeView(box, d); else if (mode === "register") registerView(box, d); else loginView(box, d); var f = box.querySelector("input,select"); if (f) f.focus(); }
  function tabs(box, mode) { return h("div", { class: "tg-tabs" }, [["login", "Sign in"], ["register", "Register"]].map(function (t) { return h("button", { type: "button", class: "tg-tab" + (mode === t[0] ? " on" : ""), text: t[1], onclick: function () { view(box, t[0], {}); } }); })); }

  function loginView(box, d) {
    var em = h("input", { id: "l_email", type: "email", autocomplete: "email", value: d.email || "", maxlength: "100" });
    var go = btn("Send me a code", function () {
      var e = em.value.trim().toLowerCase(); setErr("l_email", "");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return setErr("l_email", "Enter the e-mail address you registered with.");
      busy(go, true); call("tool.login_start", { email: e }).then(function (r) { view(box, "code", { email: e, masked: r.email_masked, purpose: "login", minutes: r.code_minutes }); }, function (x) { busy(go, false); setErr("l_email", x.message); if (x.code && !/^GR-ACC-(003|005)$/.test(x.code)) fail(x); });
    }, "primary");
    em.addEventListener("keydown", function (e) { if (e.key === "Enter") go.click(); });
    box.appendChild(tabs(box, "login"));
    box.appendChild(h("p", { class: "tg-small", text: "Enter your registered e-mail address. We send a 6-digit code to it; there is no password to remember." }));
    box.appendChild(field("l_email", "E-mail", em)); box.appendChild(h("div", { class: "tg-row" }, go));
    box.appendChild(h("p", { class: "tg-small tg-mut" }, "New here? ", h("button", { type: "button", class: "tg-link", text: "Register first", onclick: function () { view(box, "register", {}); } }), T.paid ? ". Registration is free; you pay only when you download a report." : ". It is free."));
  }

  var ROLES = ["Business owner or finance team", "Chartered Accountant", "Accountant or bookkeeper", "HR or payroll professional", "Other"];
  function registerView(box, d) {
    var el = {
      name: h("input", { id: "r_name", maxlength: "100", autocomplete: "name", value: d.name || "" }),
      firm: h("input", { id: "r_firm", maxlength: "120", autocomplete: "organization", value: d.firm || "" }),
      gstin: h("input", { id: "r_gstin", maxlength: "15", style: "text-transform:uppercase", value: d.gstin || "" }),
      mobile: h("input", { id: "r_mobile", type: "tel", maxlength: "14", autocomplete: "tel", value: d.mobile || "" }),
      email: h("input", { id: "r_email", type: "email", maxlength: "100", autocomplete: "email", value: d.email || "" }),
      role: h("select", { id: "r_role" }, ROLES.map(function (x) { return h("option", { value: x, text: x }); })),
      accept: h("input", { id: "r_accept", type: "checkbox" })
    };
    if (d.role) el.role.value = d.role;
    var go = btn("Register and send my code", function () {
      var v = { name: el.name.value.replace(/\s+/g, " ").trim(), firm: el.firm.value.replace(/\s+/g, " ").trim(), gstin: el.gstin.value.replace(/\s+/g, "").toUpperCase(), mobile: el.mobile.value.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, ""), email: el.email.value.trim().toLowerCase(), role: el.role.value };
      var bad = 0; ["name", "firm", "gstin", "mobile", "email", "accept"].forEach(function (k) { setErr("r_" + k, ""); });
      function no(k, m) { setErr("r_" + k, m); bad++; }
      if (v.name.length < 3) no("name", "Enter your name.");
      if (v.firm.length < 2) no("firm", "Enter your firm or organisation name.");
      if (v.gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v.gstin)) no("gstin", "That GSTIN is not in the correct format. Re-check it, or leave it blank.");
      if (!/^[6-9]\d{9}$/.test(v.mobile)) no("mobile", "Enter a 10-digit mobile number starting with 6 to 9.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) no("email", "Enter a valid e-mail address.");
      if (!el.accept.checked) no("accept", "Please tick the box to accept the Terms of use and Privacy policy.");
      if (bad) return;
      busy(go, true); call("tool.register", Object.assign({ accept: true }, v)).then(function (r) { view(box, "code", { email: v.email, masked: r.email_masked, purpose: "register", minutes: r.code_minutes }); }, function (x) { busy(go, false); if (x.code === "GR-ACC-004") { view(box, "login", { email: v.email }); toast("This e-mail is already registered. Press Send me a code to sign in.", "ok"); return; } setErr(x.field ? "r_" + x.field : "r_accept", x.message); if (!x.field && !/^GR-ACC-(004|011|012)$/.test(x.code || "")) fail(x); });
    }, "primary");
    box.appendChild(tabs(box, "register"));
    box.appendChild(h("p", { class: "tg-small", text: T.paid ? "Registration is free and takes a minute. We e-mail a 6-digit code to confirm your address. Each report costs Rs " + T.paid.total + " (Rs " + T.paid.price + " + 18% GST, rounded), paid when you download that report." : "Registration is free and takes a minute. We e-mail a 6-digit code to confirm your address." }));
    box.appendChild(h("div", { class: "tg-form" }, field("r_name", "Your name", el.name), field("r_firm", "Firm or organisation", el.firm), field("r_gstin", "GSTIN (optional)", el.gstin, "Your own or your client's. Leave blank if you have none."), field("r_mobile", "Mobile number", el.mobile), field("r_email", "E-mail", el.email, "The sign-in code is sent here."), field("r_role", "You are", el.role),
      h("div", { class: "tg-fld wide tg-chk" }, h("label", null, el.accept, h("span", null, "I accept the ", h("button", { type: "button", class: "tg-link", text: "Terms of use", onclick: function () { docs("terms"); } }), " and the ", h("button", { type: "button", class: "tg-link", text: "Privacy policy", onclick: function () { docs("privacy"); } }), ".")), h("div", { class: "tg-ferr", id: "r_accept_e" }))));
    box.appendChild(h("div", { class: "tg-row" }, go));
  }

  function codeView(box, d) {
    var reg = d.purpose === "register";
    var code = h("input", { id: "c_code", inputmode: "numeric", maxlength: "6", autocomplete: "one-time-code", placeholder: "6-digit code" });
    var go = btn(reg ? "Verify and finish" : "Sign in", function () {
      var c = code.value.replace(/\s+/g, ""); setErr("c_code", "");
      if (!/^\d{6}$/.test(c)) return setErr("c_code", "Enter the 6-digit code from the e-mail.");
      busy(go, true); call(reg ? "tool.verify" : "tool.login", { email: d.email, code: c }).then(done, function (x) { busy(go, false); setErr("c_code", x.message); if (x.code && !CODEERR.test(x.code)) fail(x); });
    }, "primary");
    code.addEventListener("keydown", function (e) { if (e.key === "Enter") go.click(); });
    var again = btn("Send a new code", function () {
      busy(again, true); (reg ? call("tool.resend", { email: d.email }) : call("tool.login_start", { email: d.email })).then(function () { busy(again, false); toast("A new code was sent.", "ok"); }, function (x) { busy(again, false); setErr("c_code", x.message); });
    }, "small");
    (function () { /* a new code can be asked for after 60 seconds, so a slow mail is not requested twice */
      var left = 60, lab = again.textContent, iv;
      function tick() { if (!document.body.contains(again)) { clearInterval(iv); return; } if (left > 0) { again.disabled = true; again.textContent = "Send a new code in " + left + "s"; left--; } else { clearInterval(iv); again.disabled = false; again.textContent = lab; } }
      var orig = again.onclick; again.addEventListener("click", function () { left = 60; clearInterval(iv); iv = setInterval(tick, 1000); tick(); });
      iv = setInterval(tick, 1000); tick();
    })();
    box.appendChild(h("h3", { text: reg ? "Check your e-mail" : "Enter your code" }));
    box.appendChild(h("p", { class: "tg-small" }, "We sent a 6-digit code to ", h("b", { text: d.masked }), ". It is valid for " + (d.minutes || 15) + " minutes. If it does not arrive, check the spam folder."));
    box.appendChild(field("c_code", "Code", code));
    box.appendChild(h("div", { class: "tg-row" }, go, again, btn("Back", function () { view(box, reg ? "register" : "login", { email: d.email }); }, "small")));
  }

  /* ---------- documents: what is new, terms, privacy, support ---------- */
  function DOC(k) {
    var n = T.name, p = function (x) { return "<p>" + x + "</p>"; }, meta = "<p class='tg-meta'>" + n + " &middot; Version " + T.v + " &middot; " + T.date + " &middot; Techmin HR Solutions</p>";
    if (T.sub) { var sd = DOCSUB(k, n, p, meta); if (sd) return sd; }
    if (T.paid) return DOCP(k, n, p, meta);
    if (k === "new") return "<h1>What is new in " + T.v + "</h1>" + meta + "<ul><li><b>Free registration and sign-in by e-mailed code.</b> Register once with name, firm, mobile and e-mail (GSTIN optional); sign in later with a 6-digit code sent to your e-mail. No password and no payment.</li><li><b>New home page</b> for the tool, with how it works, questions and policies.</li><li><b>Refreshed look</b> for the whole tool: cleaner header, cards and buttons. The calculations and reports are unchanged.</li><li><b>Several records, auto-save and backups.</b> You can keep several establishments or clients, the tool asks where to save your files, saves automatically and lets you download a JSON backup of one record or of everything. An audit log of your actions is kept on your device.</li><li><b>Data-loss notice.</b> Your data stays on your computer or in this browser. Keeping backups is your responsibility. Techmin is not responsible for any loss of data.</li><li>Terms of use, Privacy policy and Support pages added. Registration details are visible to Techmin and e-mailed to the Techmin administrator.</li></ul>" + p("Earlier release notes and the user guide for " + n + " are in the tool's Release notes section and in the PDF on the Techmin tools page.");
    if (k === "terms") return "<h1>Terms of Use</h1>" + meta + "<ol><li><b>Free service.</b> " + n + " is free. Registration needs true details and a working e-mail address. You are responsible for what is done with your sign-in.</li><li><b>Working aid.</b> Results depend on the data you enter and on rules that change. The tool is not legal, tax or payroll advice and is not an official government application. Check results before you rely on them or file anything.</li><li><b>Your data.</b> It is processed in your browser. You must have the right to use the data you enter, including data of employees and clients.</li><li><b>Backups.</b> Your data stays on your computer or in this browser. Keeping backups is your responsibility. Techmin is not responsible for any loss of data.</li><li><b>Fair use.</b> No automated or abusive use of the sign-in service, and no attempt to get round the sign-in.</li><li><b>No warranty, limited liability.</b> The tool is provided as it is. To the extent the law allows, Techmin is not liable for loss from reliance on its results or for interruptions.</li><li><b>Changes and suspension.</b> We may change the tool or these terms, and may suspend an account that breaks them.</li><li><b>Law.</b> Indian law applies; courts at Ernakulam, Kerala have jurisdiction, subject to any right you have by law.</li></ol>";
    if (k === "privacy") return "<h1>Privacy Policy</h1>" + meta + "<h2>What stays on your computer</h2>" + p("The data you enter or import into " + n + " is processed in your browser and is not uploaded to Techmin or anyone else. Work saved by the tool is kept in this browser's own storage; clearing browser data removes it, so keep backups where the tool offers them.") + "<h2>What we collect when you register</h2>" + p("Name, firm name, optional GSTIN, mobile number, e-mail address and your role, the dates you registered and verified, and the dates and number of your sign-ins. We use them to verify your e-mail, let you sign in, tell you about changes or problems with the tool, and answer your queries. We do not sell them and do not use them for advertising.") + "<h2>Where it goes</h2>" + p("The details are kept in a Google Sheet operated by Techmin on Google Apps Script, and sign-in codes are sent from Techmin's Google account. A copy of each registration is e-mailed to the Techmin administrator and is visible in the Techmin Console. Sign-in codes are stored only as a hash and expire in 15 minutes.") + "<h2>Saving, audit log and backups</h2>" + p("After you sign in for the first time on a browser, the tool shows a window called Set up where your work is kept. You must tick that you understand that keeping and checking backups is your responsibility before you continue. On browsers that allow it you can choose a folder, and the tool then writes a copy there after every change. It also keeps an audit log of what you do in the tool (button used, file chosen, file downloaded, with date and time) on your device. Your data stays on your computer or in this browser. Keeping backups is your responsibility. Techmin is not responsible for any loss of data.") + "<h2>Activity counts sent to Techmin</h2>" + p("While you are signed in, the tool sends Techmin only counts taken from that audit log: a date, a category such as Backup or Records, and a number. No names, figures, file names or other business data are sent. We use the counts to see how the tools are used and to help with support. They are visible to the Techmin administrator in the Techmin Console.") + "<h2>In your browser</h2>" + p("After you sign in, the browser keeps a session token and a signed pass (key <code>" + LS + "</code>) so you stay signed in for 30 days. Sign out removes them.") + "<h2>Your choices</h2>" + p("To see, correct or delete your registration, write to the Grievance Officer (see Support). We keep registration details while your account is active and for a reasonable period afterwards for records and security.");
    if (k === "support") return "<h1>Support and Grievance</h1>" + meta + "<h2>Help</h2>" + p("Write to <b>info@techmincsc.in</b> with the tool name, what you were doing and your browser. Do not send client or employee data.") + "<h2>Grievance Officer</h2>" + p("Soumya VM, Office Manager, Techmin Wealth Partners &middot; info@techmincsc.in. We acknowledge a grievance within 3 working days and aim to resolve it within 15 days.");
    return "";
  }

  function DOCSUB(k, n, p, meta) {
    var S = T.sub, price = "Rs " + S.price + " + GST 18% Rs " + S.gst + " + round off Rs " + S.round + " = <b>Rs " + S.total + " a month</b>";
    var pol = "<p>The full policies are also on the web: <a href='/pf-ecr-creator/policies/" + (k === "new" ? "terms" : k === "support" ? "refund" : k) + "/' target='_blank' rel='noopener'>open the page</a>.</p>";
    if (k === "new") return "<h1>What is new in " + T.v + "</h1>" + meta + "<ul><li><b>Statutory rules updated.</b> Central Government EPS share 1.16% of wages up to Rs 15,000 (at most Rs 174) in its own ledger, EDLI wage base, September 2026 consolidated ECR, EPS eligibility transition. EDLI rate and administrative charges stay pending.</li><li><b>Subscription notice.</b> The whole tool (" + S.mods + ") needs a subscription from " + S.from + " for every account that is not complimentary. A notice with an Accept button is shown once. Until the subscription is active only sign-in and payment are available; your data stays in your browser and opens again after payment.</li><li><b>Support button.</b> Send a support ticket from inside the tool. The audit log of your actions (no UAN, wage or contribution figures) goes with it automatically.</li><li><b>Policies updated</b> for the price and for support tickets.</li></ul>" + p("Earlier release notes and the user guide are in the Release notes tab of the tool.");
    if (k === "terms") return "<h1>Terms of Use</h1>" + meta + "<ol><li><b>Registration.</b> Register with true details and a working e-mail address. You sign in with a code sent to that address and are responsible for what is done with your sign-in.</li><li><b>Free and paid parts.</b> Registration is free. The whole tool (" + S.mods + ") needs a subscription from " + S.from + " for existing users and from first use for new registrations. Before that date the tool is free to use. While no subscription is active only sign-in and payment are available.</li><li><b>Price.</b> " + price + ", prepaid through Razorpay for one month at a time. It does not renew automatically. A receipt is e-mailed after each payment; a GST tax invoice (SAC 997331) is issued on request. Complimentary accounts may be given by Techmin and may be withdrawn.</li><li><b>Working aid.</b> Results depend on the data you enter and on rules that change. The tool is not legal, tax or payroll advice and is not an EPFO product. Files are drafts: check every figure and the file layout against current EPFO instructions before you file or pay.</li><li><b>Your data.</b> It is processed in your browser. You must have the right to use the data you enter, including data of employees.</li><li><b>Backups.</b> Your data stays on your computer or in this browser. Keeping backups is your responsibility. Techmin is not responsible for any loss of data.</li><li><b>Support tickets.</b> A ticket carries the audit log of your actions in the tool. Do not type employee data in the message.</li><li><b>Fair use.</b> No automated or abusive use of the sign-in, payment or support services.</li><li><b>Liability.</b> The tool is provided as is. Techmin accepts no liability for penalties, interest or other loss from use of or reliance on the tool; for a paid month our liability is limited to the amount paid for it.</li></ol>" + pol;
    if (k === "refund") return "<h1>Payment, Refund and Cancellation</h1>" + meta + "<h2>What you pay</h2>" + p(price + ", for one month of the whole tool. Payment is online through Razorpay (UPI, cards, net banking, wallets). Techmin does not see or store your card or bank details.") + "<h2>Cancellation</h2>" + p("The subscription is prepaid and never renews on its own, so there is nothing to cancel. If you do not pay again, access to the tool ends when the paid month ends. Your data stays in your browser.") + "<h2>Refunds</h2>" + p("A payment is not refundable once the month has started, except if you were charged twice for the same month, money was deducted but the subscription was not activated, or a fault stopped you from using the tool for the paid month. Write to info@techmincsc.in with the Razorpay payment ID. We correct the account or refund to the original payment method, normally within 7 working days.") + "<h2>Receipt and tax invoice</h2>" + p("A receipt is e-mailed after each payment. A GST tax invoice is issued on request to info@techmincsc.in.") + pol;
    if (k === "privacy") return "<h1>Privacy Policy</h1>" + meta + "<h2>What stays on your computer</h2>" + p("The payroll data you enter or upload is processed in your browser and saved in this browser or the folder you choose. It is not uploaded to Techmin.") + "<h2>What we collect</h2>" + p("When you register: name, firm, optional GSTIN, mobile, e-mail, role and sign-in dates. For payments: receipt number, date, amount, GST, Razorpay order and payment IDs and the service period. Razorpay processes the payment under its own privacy policy. We do not sell your details or use them for advertising.") + "<h2>Support tickets and the audit log</h2>" + p("A ticket sends your message and the latest 200 entries of the audit log of your actions in this tool: time, area, action and a short detail such as a file name, an establishment name or a count. The audit log has no UAN, wage or contribution figures. It is added automatically so that we can find the cause.") + "<h2>Activity counts</h2>" + p("While you are signed in, the tool sends only counts (a date, a category and a number). No names, figures or file names.") + "<h2>Where it goes</h2>" + p("Records are kept in a Google Sheet operated by Techmin on Google Apps Script. Codes and receipts are sent from Techmin's Google account; a copy of each registration, receipt and ticket goes to the Techmin administrator. Sign-in codes are stored only as a hash and expire in 15 minutes.") + "<h2>In your browser</h2>" + p("After you sign in, the browser keeps a session token and a signed pass (key <code>" + LS + "</code>) for 30 days. Sign out removes them.") + "<h2>Your choices</h2>" + p("To see, correct or delete your registration or tickets, write to the Grievance Officer (see Support). We keep payment records for accounting and legal purposes.") + pol;
    if (k === "support") return "<h1>Support and Grievance</h1>" + meta + "<h2>Help</h2>" + p("Use the <b>Support</b> button in the tool to send a ticket; the audit log of your actions goes with it. Or write to <b>info@techmincsc.in</b> with the tool name, your registered e-mail and what you were doing. For a payment problem include the Razorpay payment ID. Do not send employee data.") + "<h2>Grievance Officer</h2>" + p("Soumya VM, Office Manager, Techmin Wealth Partners &middot; info@techmincsc.in. We acknowledge a grievance within 3 working days and aim to resolve it within 15 days.");
    return "";
  }
  function DOCP(k, n, p, meta) {
    var P = T.paid, price = "Rs " + P.price + " plus 18% GST (Rs " + P.gst + "), rounded to the nearest rupee: <b>Rs " + P.total + "</b>";
    if (k === "new") return "<h1>What is new in " + T.v + "</h1>" + meta + "<ul>" + T.news.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" + p("Earlier release notes and the user guide for " + n + " are in the PDF on the Techmin tools page.");
    if (k === "terms") return "<h1>Terms of Use</h1>" + meta + "<ol><li><b>Registration.</b> Register with true details and a working e-mail address. You sign in with a code sent to that address and are responsible for what is done with your sign-in.</li><li><b>Charges.</b> Registration, preparing and editing a report are free. Each report costs " + price + ". The charge is for every report, is paid once for that report, and then lets you download that report as many times as you need, including after you edit it. A payment receipt is e-mailed to you. We issue a payment receipt, not a GST tax invoice.</li><li><b>Locked names.</b> The business name and the proprietor name are fixed when a report is created and cannot be edited afterwards. Create a new report (and pay for it) for a different business.</li><li><b>Saved reports.</b> Your reports are stored in your account so that you can open and edit them after you sign in. You can delete a report that you have not paid for. A paid report is kept as part of the payment record.</li><li><b>Activity log.</b> After you sign in, Techmin records your activity in the tool (sign-ins, reports created and edited, payments and each download with its number) for security, support and accounting.</li><li><b>Working aid.</b> Results depend on the data you enter and on norms that change. The tool is not legal, tax, audit or credit advice and does not guarantee that a bank will accept a report. Check every figure before you submit it.</li><li><b>Your data.</b> You must have the right to use the data you enter, including data about your client or borrower.</li><li><b>Fair use.</b> No automated or abusive use, and no attempt to get round the sign-in, the payment or the lock on names.</li><li><b>No warranty, limited liability.</b> The tool is provided as it is. To the extent the law allows, Techmin is not liable for loss from reliance on its results or for interruptions, and its liability is limited to the amount you paid for the report concerned.</li><li><b>Changes and suspension.</b> We may change the tool or these terms, and may suspend an account that breaks them.</li><li><b>Law.</b> Indian law applies; courts at Ernakulam, Kerala have jurisdiction, subject to any right you have by law.</li></ol>";
    if (k === "refund") return "<h1>Payment, Refund and Cancellation</h1>" + meta + "<h2>What you pay</h2>" + p("Each report: " + price + ". Payment is made online through Razorpay (UPI, cards, net banking, wallets). Techmin does not see or store your card or bank details.") + "<h2>What you get</h2>" + p("Payment unlocks the download of that report (PDF, Excel and data file) for as long as the report stays in your account, including after you edit it. A payment receipt is e-mailed to you and to Techmin. It is a receipt for the amount paid, not a GST tax invoice.") + "<h2>Refunds</h2>" + p("Because the report is delivered as soon as it is paid for, payments are not refundable once you have downloaded the report. If you were charged twice for the same report, if money was deducted but the report was not unlocked, or if a fault in the tool stopped you from downloading a paid report, write to the Grievance Officer with the payment ID and we will correct it or refund the amount to the original payment method, normally within 7 working days.") + "<h2>Cancellation</h2>" + p("You may delete a report that you have not paid for at any time, at no charge. A paid report cannot be deleted because it is part of the payment record.");
    if (k === "privacy") return "<h1>Privacy Policy</h1>" + meta + "<h2>What we collect when you register</h2>" + p("Name, firm name, optional GSTIN, mobile number, e-mail address and your role, the dates you registered and verified, and the dates and number of your sign-ins. We use them to verify your e-mail, let you sign in, send receipts, tell you about changes or problems with the tool, and answer your queries. We do not sell them and do not use them for advertising.") + "<h2>Your reports are stored</h2>" + p("Unlike our free tools, " + n + " saves your reports in your account so that you can open and edit them after you sign in. A report holds the figures and text you enter, the business name and the proprietor name. Only you (after signing in with your code) and the Techmin administrator can see it. We use it only to provide the service and to help you if you ask for support.") + "<h2>Activity log and payments</h2>" + p("After you sign in we record your activity in the tool: sign-ins, reports created, opened, edited and deleted, payments, and every download with its number and time, with the version of the tool and your browser type. We keep a payment record (receipt number, amount, GST, Razorpay payment ID, report). The log is used for security, support and accounting and is visible to the Techmin administrator.") + "<h2>Where it goes</h2>" + p("The data is kept in a Google Sheet operated by Techmin on Google Apps Script. Codes and receipts are sent from Techmin's Google account. A copy of each registration and each payment receipt is e-mailed to the Techmin administrator and is visible in the Techmin Console. Payments are processed by Razorpay under its own privacy policy. Sign-in codes are stored only as a hash and expire in 15 minutes.") + "<h2>In your browser</h2>" + p("After you sign in, the browser keeps a session token and a signed pass (key <code>" + LS + "</code>) so you stay signed in for 30 days, and a copy of your reports for speed. Sign out removes the session.") + "<h2>Your choices</h2>" + p("To see, correct or delete your registration or an unpaid report, write to the Grievance Officer (see Support). Paid reports and payment records are kept for accounting and legal purposes.");
    if (k === "support") return "<h1>Support and Grievance</h1>" + meta + "<h2>Help</h2>" + p("Write to <b>info@techmincsc.in</b> with the tool name, your registered e-mail, the report name, what you were doing and the error code shown. For a payment problem include the Razorpay payment ID.") + "<h2>Grievance Officer</h2>" + p("Soumya VM, Office Manager, Techmin Wealth Partners &middot; info@techmincsc.in. We acknowledge a grievance within 3 working days and aim to resolve it within 15 days.");
    return "";
  }
  function docs(k) {
    var pages = [["new", "What is new"], ["terms", "Terms of use"]].concat(T.paid || T.sub ? [["refund", "Payment and refund"]] : []).concat([["privacy", "Privacy"], ["support", "Support"]]), body = h("div", { class: "tg-doc" });
    var nav = h("div", { class: "tg-tabs" }, pages.map(function (x) { return h("button", { type: "button", class: "tg-tab" + (x[0] === k ? " on" : ""), text: x[1], onclick: function () { docs(x[0]); } }); }));
    body.innerHTML = DOC(k);
    modal(T.name + ": information", h("div", null, nav, body), true);
  }

  /* ---------- the home page ---------- */
  var ACC = { PF_ECR_CREATOR: ["pf-ecr-creator", "#0F6B74", "#A9E2E6"], ESIC_MC_CREATOR: ["esic-mc-creator", "#0F6B74", "#A9E2E6"], PAYROLL_PLANNER: ["payroll-planner", "#0F6B74", "#A9E2E6"], GOVT_TAX_CALCULATOR: ["govt-tax-calculator", "#A65A0C", "#FFD9A0"], FS_STUDIO: ["fs-studio", "#A65A0C", "#FFD9A0"], PAYROLL_MANAGER: ["payroll-manager", "#0F6B74", "#A9E2E6"], FINAL_ACCOUNTS_BUILDER: ["final-accounts-builder", "#12345A", "#9CC9F0"], GSTR7_PREPARER: ["gstr7-utility", "#3F4FA3", "#C9D0FB"], PARTNERSHIP_DEED_MAKER: ["partnership-deed-maker", "#12345A", "#9CC9F0"], CMA_REPORT_MAKER: ["cma-report-maker", "#12345A", "#9CC9F0"], PROJECT_REPORT_GENERATOR: ["project-report", "#12345A", "#9CC9F0"], BANK_RECONCILIATION: ["bank-reconciliation", "#1E6B4F", "#B5EBD3"] };
  function home() {
    var ac = ACC[PRODUCT] || ["", "#0F6B74", "#A9E2E6"], logo = ac[0] ? "/assets/logos/" + ac[0] + ".svg" : "";
    document.documentElement.style.setProperty("--tg-a", ac[1]);
    var wrap = h("div", { id: "tg-root", class: "tg-home", style: "--a:" + ac[1] + ";--at:" + ac[2] });
    var top = h("header", { class: "tg-top" }, h("div", { class: "tg-brand" }, logo ? h("img", { src: logo, alt: "", width: "38", height: "38" }) : h("span", { class: "tg-mark", text: "T", "aria-hidden": "true" }), h("div", null, h("strong", { text: T.name }), h("small", { text: "Version " + T.v + " · Techmin" }))), h("div", { class: "tg-topbtns" }, btn("Sign in", function () { openAuth("login"); }), btn("Register", function () { openAuth("register"); }, "primary")));
    var sheet = h("aside", { class: "tg-sheet", "aria-label": "How it works" }, h("h2", null, logo ? h("img", { src: logo, alt: "", width: "26", height: "26" }) : "", "How it works"), h("ol", { class: "tg-steps" }, T.steps.map(function (s, i) { return h("li", null, h("span", { class: "tg-no", text: String(i + 1) }), h("h3", { text: s[0] }), h("p", { text: s[1] })); })));
    var hero = h("section", { class: "tg-hero" }, h("div", { class: "tg-hin" }, h("div", null, h("h1", { text: T.head }), h("p", { class: "tg-lead", text: T.lead }), h("div", { class: "tg-cta" }, btn(T.paid || T.sub ? "Register" : "Register free", function () { openAuth("register"); }, "primary big"), btn("Sign in", function () { openAuth("login"); }, "big")), h("p", { class: "tg-note", text: T.sub ? "Registration is free. The whole tool is Rs " + T.sub.total + " a month including GST, from " + T.sub.from + " for existing users. No password: sign in with a code sent to your e-mail." : T.paid ? "Registration is free. Pay Rs " + T.paid.total + " only for each report you download. No password: sign in with a code sent to your e-mail." : "Free. No payment and no password: sign in with a code sent to your e-mail." })), sheet));
    var trust = h("section", { class: "tg-trust" }, (T.paid ? [["Your reports, saved", "Open and edit any report after you sign in."], ["Pay per report", "Rs " + T.paid.total + " with GST, once per report, unlimited downloads of it."], ["Made in Kerala", "By Techmin HR Solutions, Aluva."]] : [["Private by design", "Your data is processed in your browser and is not uploaded."], T.sub ? ["One simple plan", "Rs " + T.sub.total + " a month for every activity from " + T.sub.from + ", prepaid, no automatic renewal."] : ["Free, one-time registration", "Register once; sign in later with an e-mailed code."], ["Made in Kerala", "By Techmin HR Solutions, Aluva."]]).map(function (x) { return h("div", null, h("b", { text: x[0] }), h("span", { text: x[1] })); }));
    var feat = h("section", { class: "tg-sec" }, h("h2", { text: "What you get" }), h("div", { class: "tg-feats" }, T.feats.map(function (f) { return h("div", { class: "tg-feat" }, h("h3", { text: f[0] }), h("p", { text: f[1] })); })));
    var join = h("section", { class: "tg-join" }, h("div", null, h("h2", { text: T.paid ? "Register in a minute. Pay only for the reports you download." : T.sub ? "Register in a minute. One plan, Rs " + T.sub.total + " a month for everything from " + T.sub.from + "." : "Free to use. Register in a minute." }), h("p", { text: "Name, firm, mobile and e-mail. GSTIN is optional." })), h("div", { class: "tg-cta" }, btn(T.paid || T.sub ? "Register" : "Register free", function () { openAuth("register"); }, "primary big"), btn("Sign in", function () { openAuth("login"); }, "big")));
    var faqs = T.faq.concat([["How do I sign in later?", "Press Sign in and enter your registered e-mail address. We send a 6-digit code to it. There is no password to remember or reset."], ["Is it an official government tool?", "No. It is an independent working aid from Techmin. Verify the results before you rely on them."]]);
    var faq = h("section", { class: "tg-sec" }, h("h2", { text: "Questions" }), faqs.map(function (q) { return h("details", { class: "tg-q" }, h("summary", { text: q[0] }), h("p", { text: q[1] })); }));
    function lk(l, k) { return h("button", { type: "button", class: "tg-link", text: l, onclick: function () { docs(k); } }); }
    var foot = h("footer", { class: "tg-foot" }, h("p", null, lk("What is new", "new"), " · ", lk("Terms of use", "terms"), " · ", T.paid || T.sub ? lk("Payment and refund", "refund") : "", T.paid || T.sub ? " · " : "", lk("Privacy policy", "privacy"), " · ", lk("Support and grievance", "support"), " · ", h("a", { href: "/", class: "tg-link", text: "All ComplyPro tools" })), h("p", { class: "tg-small tg-mut", text: "An independent working aid by Techmin HR Solutions, a subsidiary of Techmin Wealth Partners. Not an official government application, and not legal, tax or payroll advice." }));
    var price = T.sub && !T.paid ? h("section", { class: "tg-sec tg-price" }, h("h2", { text: "Simple pricing" }), h("div", { class: "tg-pbox" }, h("div", null, h("div", { class: "tg-pbig", text: "Rs " + T.sub.total }), h("div", { class: "tg-mut", text: "per month for each establishment, all activities, GST included" })), h("table", { class: "tg-ptab" }, h("tbody", null, [["Subscription fee", "Rs " + T.sub.price], ["GST at 18%", "Rs " + T.sub.gst], ["Round off", "Rs " + T.sub.round], ["You pay for one establishment", "Rs " + T.sub.total + ".00"], ["Two establishments", "Rs " + (T.sub.total * 2) + ".00 (and so on)"]].map(function (r, i) { return h("tr", { class: i === 3 ? "tot" : "" }, h("td", { text: r[0] }), h("td", { text: r[1], class: "r" })); }))), h("ul", { class: "tg-plist" }, ["Free: registration and sign-in.", "Paid: " + T.sub.mods + ", all in one monthly subscription.", "Prepaid through Razorpay for one month at a time. No automatic renewal.", "Needed from " + T.sub.from + " for existing users. A receipt is e-mailed; a GST tax invoice is issued on request."].map(function (x) { return h("li", { text: x }); })))) : !T.paid ? null : h("section", { class: "tg-sec tg-price" }, h("h2", { text: "Simple pricing" }), h("div", { class: "tg-pbox" }, h("div", null, h("div", { class: "tg-pbig", text: "Rs " + T.paid.total }), h("div", { class: "tg-mut", text: "per report, all taxes included" })), h("table", { class: "tg-ptab" }, h("tbody", null, [["Report charge", "Rs " + T.paid.price + ".00"], ["GST at 18%", "Rs " + T.paid.gst.toFixed(2)], ["Rounded to the nearest rupee", "Rs " + (T.paid.total - T.paid.price - T.paid.gst).toFixed(2)], ["You pay", "Rs " + T.paid.total + ".00"]].map(function (r, i) { return h("tr", { class: i === 3 ? "tot" : "" }, h("td", { text: r[0] }), h("td", { text: r[1], class: "r" })); }))), h("ul", { class: "tg-plist" }, ["Registration, preparing and editing are free.", "Pay when you download a report. The charge is for every report.", "After payment, download that report as often as you need, even after edits.", "A payment receipt is e-mailed to you."].map(function (x) { return h("li", { text: x }); }))));
    wrap.appendChild(top); wrap.appendChild(hero); wrap.appendChild(h("main", { class: "tg-wrap" }, trust, feat, price, join, faq, foot));
    return wrap;
  }

  function chip() {
    var c = h("div", { id: "tg-chip", class: "tg-chip" }), nm = (st.account && st.account.name) || "?";
    var tog = h("button", { type: "button", class: "tg-av tg-avb", "aria-haspopup": "menu", "aria-expanded": "false", title: "Account menu: " + nm, "aria-label": "Account menu", text: nm.trim().charAt(0).toUpperCase() });
    var menu = h("div", { class: "tg-menu", role: "menu", hidden: "hidden" },
      h("div", { class: "tg-mh" }, h("b", { text: nm }), h("small", { text: (st.account && (st.account.firm || st.account.email)) || "" })),
      h("button", { type: "button", class: "tg-mi", role: "menuitem", text: "Help and policies", onclick: function () { close(); docs("new"); } }),
      h("button", { type: "button", class: "tg-mi", role: "menuitem", id: "tg-mi-legacy", hidden: "hidden", text: "Earlier data in this browser", onclick: function () { close(); if (window.TGATE) window.TGATE.legacyOpen(); } }),
      h("button", { type: "button", class: "tg-mi", role: "menuitem", id: "tg-mi-clear", text: "", onclick: function () { var on = clearOnOut(); if (!on && !window.confirm("When you sign out, this tool's saved data for your account is removed from this browser. Download a backup first if you need one. Turn this on?")) return; setClearOut(!on); close(); toast(!on ? "On. Your data will be removed from this browser when you sign out." : "Off. Your data stays in this browser after you sign out.", "ok"); } }),
      h("button", { type: "button", class: "tg-mi", role: "menuitem", text: "Sign out", onclick: function () { close(); signOut(); } }));
    function close() { menu.hidden = true; tog.setAttribute("aria-expanded", "false"); }
    tog.addEventListener("click", function (e) { e.stopPropagation(); var open = menu.hidden; var lg = menu.querySelector("#tg-mi-legacy"), cl = menu.querySelector("#tg-mi-clear"); if (lg) lg.hidden = !(window.TGATE && window.TGATE.legacyExists()); if (cl) cl.textContent = "Remove my data from this browser when I sign out: " + (clearOnOut() ? "On" : "Off"); menu.hidden = !open; tog.setAttribute("aria-expanded", String(open)); if (open) { var f = menu.querySelector(".tg-mi"); if (f) f.focus(); } });
    document.addEventListener("click", function (e) { if (!c.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { close(); tog.focus(); } });
    c.appendChild(tog); c.appendChild(menu);
    return c;
  }
  function mount() {
    ["tg-root", "tg-chip"].forEach(function (id) { var o = document.getElementById(id); if (o) o.remove(); });
    if (!enabled()) return;
    if (!st.ok) document.body.appendChild(home()); else if (!T.paid) document.body.appendChild(chip());
  }

  function start() { ready.then(function () { try { var m0 = sessionStorage.getItem("tg-msg"), w0 = sessionStorage.getItem("tg-welcome"); sessionStorage.removeItem("tg-msg"); sessionStorage.removeItem("tg-welcome"); if (m0) setTimeout(function () { toast(m0, "ok"); }, 400); else if (w0 !== null && st.ok) setTimeout(function () { toast("Signed in as " + (w0 || (st.account && st.account.name) || "") + ".", "ok"); }, 400); } catch (e) {} if (!st.ok) root.classList.add("tg-locked"); mount(); if (st.ok) { refresh(); fire("in"); setTimeout(legacyCheck, 3500); } }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  function api(action, body) {
    if (!st.token) return Promise.reject({ code: "TG-ACC-001", message: "Please sign in again." });
    return call(action, Object.assign({ token: st.token }, body || {})).catch(function (e) { if (/^GR-ACC-01[01]$/.test(e.code)) { signOut(true); toast(e.message); } throw e; });
  }
  /* counts only (a date, a category and a number) from the tool's audit log; never any business data */
  window.TGSYNC = function (toolId, counts) { if (!st.ok || !st.token) return Promise.resolve(); return api("tool.activity", { counts: counts }); };
  /* "Remove my data from this browser when I sign out": deletes only this tool's saved items for this account */
  function CO() { return "tg-clearout-" + PRODUCT + "-" + (window.TGOWNER() || ""); }
  function clearOnOut() { try { return window.localStorage.getItem(CO()) === "1"; } catch (e) { return false; } }
  function setClearOut(v) { try { if (v) window.localStorage.setItem(CO(), "1"); else window.localStorage.removeItem(CO()); } catch (e) {} }
  function wipeMine(o) {
    o = o || window.TGOWNER(); if (!o || o === "none") return Promise.resolve();
    var re = new RegExp("[-~]" + o + "(-|$)"), ends = function (k) { return re.test(k); };
    var X = window.TGCLEAR || {}, lsP = (X.ls || []).slice(), idbP = (X.idb || []).slice();
    Object.keys(SEEN.ls).forEach(function (n) { lsP.push(n); }); Object.keys(SEEN.idb).forEach(function (n) { idbP.push(n); });
    var del = [], i, k, ls = window.localStorage;
    for (i = 0; i < ls.length; i++) { k = ls.key(i); if (k && !/^(tg-|tp:|pdm_)/.test(k) && ends(k) && lsP.some(function (p) { return k.indexOf(p) === 0; })) del.push(k); }
    del.forEach(function (x) { try { if (NATIVE) NATIVE.rm(x); else ls.removeItem(x); } catch (e) {} });
    if (!window.indexedDB || !indexedDB.databases) return Promise.resolve();
    return indexedDB.databases().then(function (l) { return Promise.all((l || []).map(function (d) { var n = d.name || ""; if (!ends(n) || !idbP.some(function (p) { return n.indexOf(p) === 0; })) return null; return new Promise(function (res) { var r = (NATIVE ? NATIVE.del : IDBFactory.prototype.deleteDatabase).call(indexedDB, n); r.onsuccess = r.onerror = r.onblocked = function () { res(); }; setTimeout(res, 1500); }); })); }, function () {});
  }
  window.TGATE = { api: api, product: PRODUCT, tool: T, h: h, btn: btn, busy: busy, toast: toast, modal: modal, closeDlg: closeDlg, docs: docs, fail: fail, docHTML: DOC, signedIn: signedIn, openAuth: openAuth, signOut: signOut, account: function () { return st.account; }, evidence: evidenceEmails, clearOnSignOut: clearOnOut, setClearOnSignOut: setClearOut, legacyOpen: function () { var ls = legacyState(); if (ls) legacyAsk(ls, true); return !!ls; }, legacyExists: function () { return !!legacyState(); } };
})();
