/* GSTR-2B Reconciliation - free registration and sign-in by an e-mailed code. No payment, no password.
   The service returns a pass signed with its private key; this page checks it with the public key in config.js, so a pass edited in the browser is rejected. */
(function () {
  "use strict";
  var CFG = window.GRCFG || { api: "" }, LS = "gr-account-v1";
  var st = { token: "", account: null, pass: null, ok: false };
  function A() { return window.GRAPP; }
  function h() { return A().h.apply(null, arguments); }
  function btn(l, f, c, x) { return A().btn(l, f, c, x); }
  function enabled() { return !!CFG.api; }
  function signedIn() { return !enabled() || st.ok; }
  function account() { return st.account; }

  /* ---------- the signed pass ---------- */
  function u8(b64) { var bin = atob(b64), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; }
  var keyP = null;
  function pubKey() {
    if (!CFG.pub) return Promise.reject({ code: "GR-SEC-001", message: "The security key of this copy of the tool is not set up. Please contact Techmin." });
    if (!window.crypto || !window.crypto.subtle) return Promise.reject({ code: "GR-SEC-001", message: "This browser cannot check your sign-in securely. Use a current version of Chrome, Edge or Firefox over https." });
    return keyP || (keyP = window.crypto.subtle.importKey("spki", u8(CFG.pub), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]));
  }
  function verifyPass(o, email) {
    if (!o || !o.payload || !o.sig) return Promise.reject({ code: "GR-SEC-002", message: "The sign-in could not be verified. Please sign in again." });
    return pubKey().then(function (k) { return window.crypto.subtle.verify("RSASSA-PKCS1-v1_5", k, u8(o.sig), new TextEncoder().encode(o.payload)); }).then(function (ok) {
      var p = ok ? JSON.parse(o.payload) : null, n = Date.now();
      if (!p || p.k !== "g2b" || (email && p.email !== email) || Date.parse(p.until) <= n || p.iat > n + 600000) throw { code: "GR-SEC-002", message: "The sign-in could not be verified or has ended. Please sign in again." };
      return p;
    });
  }
  function save() { try { if (st.token) localStorage.setItem(LS, JSON.stringify({ token: st.token, account: st.account, pass: st.pass })); else localStorage.removeItem(LS); } catch (e) {} }
  function setSession(d) {
    return verifyPass(d.pass, d.account && d.account.email).then(function () { st.token = d.token || st.token; st.account = d.account; st.pass = d.pass; st.ok = true; save(); mountHeader(); });
  }

  /* ---------- service call ---------- */
  function call(action, body) {
    if (!enabled()) return Promise.reject({ code: "GR-NET-002", message: "The account service is not set up yet." });
    var ctl = typeof AbortController !== "undefined" ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 30000);
    return fetch(CFG.api, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ action: action, product: CFG.product }, body || {})), redirect: "follow", credentials: "omit", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.text(); })
      .then(function (t) { clearTimeout(to); var j; try { j = JSON.parse(t); } catch (e) { throw { code: "GR-NET-003", message: "The service sent an unexpected reply. Please try again." }; } if (!j.ok) throw { code: (j.error && j.error.code) || "GR-ACC-999", message: (j.error && j.error.message) || "Something went wrong.", field: j.error && j.error.field }; return j.data; },
        function (e) { clearTimeout(to); throw e && e.code ? e : { code: "GR-NET-001", message: "Could not reach the Techmin service. Check your internet connection and try again." }; });
  }
  function fail(e) { A().toast(e && e.message ? e.message : "Something went wrong.", "error", e && e.code); }

  /* ---------- sign out and refresh ---------- */
  function signOut(silent) {
    var t = st.token; st.token = ""; st.account = null; st.pass = null; st.ok = false; save(); mountHeader();
    if (t) call("gstr2b.logout", { token: t }).catch(function () {});
    A().render(); if (!silent) A().toast("Signed out.", "ok");
  }
  function refresh() {
    if (!st.token) return;
    call("gstr2b.me", { token: st.token }).then(function (d) { return setSession(d); }, function (e) {
      if (/^GR-ACC-01[01]$/.test(e.code)) { signOut(true); A().toast(e.message, "info"); }
    }).catch(function () {});
  }

  /* ---------- header ---------- */
  function mountHeader() {
    var w = document.getElementById("accwrap"); if (!w) return; w.innerHTML = "";
    if (!enabled()) return;
    if (!st.ok) { w.appendChild(btn("Sign in", function () { openAuth("login"); }, "small")); w.appendChild(btn("Register", function () { openAuth("register"); }, "small primary")); return; }
    var nm = st.account.name || "?";
    w.appendChild(h("div", { class: "acc-chip", title: st.account.email }, h("span", { class: "acc-av", text: nm.trim().charAt(0).toUpperCase() }), h("span", { class: "acc-nm" }, h("b", { text: nm }), h("small", { text: st.account.firm || st.account.email }))));
    w.appendChild(btn("Sign out", function () { signOut(); }, "small signout", { title: "Sign out of your account" }));
  }

  /* ---------- registration and sign-in dialogs ---------- */
  var dlg = null;
  function openAuth(mode, pre) {
    if (!enabled()) { A().toast("Registration is not switched on yet.", "info"); return; }
    var box = h("div", { class: "authbox" });
    if (dlg) dlg();
    dlg = A().modal(mode === "register" ? "Register" : "Sign in", box, [{ label: "Close" }]);
    view(box, mode || "login", pre || {});
  }
  function closeAuth() { if (dlg) { dlg(); dlg = null; } }
  function tabs(box, mode) {
    return h("div", { class: "authtabs" }, [["login", "Sign in"], ["register", "Register"]].map(function (t) { return h("button", { type: "button", class: "authtab" + (mode === t[0] ? " on" : ""), onclick: function () { view(box, t[0], {}); } }, t[1]); }));
  }
  function view(box, mode, d) {
    box.innerHTML = "";
    if (mode === "login") loginView(box, d); else if (mode === "register") registerView(box, d); else if (mode === "code") codeView(box, d);
  }
  function busy(b, on) { b.disabled = on; b.setAttribute("aria-busy", on ? "true" : "false"); }
  function field(id, label, input, note) { return h("div", { class: "fld" }, h("label", { for: id }, label), input, note ? h("small", { text: note }) : null, h("div", { class: "ferr", id: id + "_e" })); }
  function setErr(id, msg) { var e = document.getElementById(id + "_e"); if (e) e.textContent = msg || ""; }
  function done(r) { return setSession(r).then(function () { closeAuth(); A().afterSignIn(); A().toast("Signed in as " + r.account.name + ".", "ok"); }); }

  function loginView(box, d) {
    var em = h("input", { id: "l_email", type: "email", autocomplete: "email", value: d.email || "", maxlength: "100" }), go = btn("Send me a code", function () {
      var e = em.value.trim().toLowerCase(); setErr("l_email", "");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return setErr("l_email", "Enter the e-mail address you registered with.");
      busy(go, true); call("gstr2b.login_start", { email: e }).then(function (r) { view(box, "code", { email: e, masked: r.email_masked, purpose: "login", minutes: r.code_minutes }); }, function (x) { busy(go, false); setErr("l_email", x.message); if (x.code && !/^GR-(ACC-003|ACC-005)$/.test(x.code)) fail(x); });
    }, "primary");
    em.addEventListener("keydown", function (e) { if (e.key === "Enter") go.click(); });
    box.appendChild(tabs(box, "login"));
    box.appendChild(h("p", { class: "small", text: "Enter your registered e-mail address. We send a 6-digit code to it; there is no password to remember." }));
    box.appendChild(field("l_email", "E-mail", em)); box.appendChild(h("div", { class: "toolbar" }, go));
    box.appendChild(h("p", { class: "small muted" }, "New here? ", h("button", { type: "button", class: "link2", onclick: function () { view(box, "register", {}); } }, "Register first"), ". It is free."));
  }

  var ROLES = ["Business owner or finance team", "Chartered Accountant", "Accountant or bookkeeper", "GST practitioner", "Other"];
  function registerView(box, d) {
    var el = {
      name: h("input", { id: "r_name", maxlength: "100", autocomplete: "name", value: d.name || "" }),
      firm: h("input", { id: "r_firm", maxlength: "120", autocomplete: "organization", value: d.firm || "" }),
      gstin: h("input", { id: "r_gstin", maxlength: "15", style: "text-transform:uppercase", value: d.gstin || "" }),
      mobile: h("input", { id: "r_mobile", type: "tel", maxlength: "14", autocomplete: "tel", value: d.mobile || "" }),
      email: h("input", { id: "r_email", type: "email", maxlength: "100", autocomplete: "email", value: d.email || "" }),
      role: h("select", { id: "r_role" }, ROLES.map(function (x) { return h("option", { value: x, text: x, selected: d.role === x }); })),
      accept: h("input", { id: "r_accept", type: "checkbox" })
    };
    var go = btn("Register and send my code", function () {
      var v = { name: el.name.value.replace(/\s+/g, " ").trim(), firm: el.firm.value.replace(/\s+/g, " ").trim(), gstin: window.GR.normGstin(el.gstin.value), mobile: el.mobile.value.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, ""), email: el.email.value.trim().toLowerCase(), role: el.role.value };
      var bad = 0; ["name", "firm", "gstin", "mobile", "email", "accept"].forEach(function (k) { setErr("r_" + k, ""); });
      function no(k, m) { setErr("r_" + k, m); bad++; }
      if (v.name.length < 3) no("name", "Enter your name.");
      if (v.firm.length < 2) no("firm", "Enter your firm or organisation name.");
      if (v.gstin && !window.GR.gstinValid(v.gstin)) no("gstin", "That GSTIN does not pass the GSTIN check. Re-check it, or leave it blank.");
      if (!/^[6-9]\d{9}$/.test(v.mobile)) no("mobile", "Enter a 10-digit mobile number starting with 6 to 9.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) no("email", "Enter a valid e-mail address.");
      if (!el.accept.checked) no("accept", "Please tick the box to accept the Terms of use and Privacy policy.");
      if (bad) return;
      busy(go, true); call("gstr2b.register", Object.assign({ accept: true }, v)).then(function (r) { view(box, "code", { email: v.email, masked: r.email_masked, purpose: "register", minutes: r.code_minutes }); }, function (x) { busy(go, false); if (x.field) setErr("r_" + x.field, x.message); else setErr("r_accept", x.message); if (!x.field) fail(x); });
    }, "primary");
    box.appendChild(tabs(box, "register"));
    box.appendChild(h("p", { class: "small", text: "Registration is free and takes a minute. We will e-mail a 6-digit code to confirm your address." }));
    box.appendChild(h("div", { class: "form" }, field("r_name", "Your name", el.name), field("r_firm", "Firm or organisation", el.firm), field("r_gstin", "GSTIN (optional)", el.gstin, "Your own or your client's. Leave it blank if you have none."), field("r_mobile", "Mobile number", el.mobile), field("r_email", "E-mail", el.email, "The sign-in code is sent here."), field("r_role", "You are", el.role),
      h("div", { class: "fld wide chk" }, h("label", null, el.accept, h("span", null, "I accept the ", h("button", { type: "button", class: "link2", onclick: function () { A().openDoc("terms"); } }, "Terms of use"), " and the ", h("button", { type: "button", class: "link2", onclick: function () { A().openDoc("privacy"); } }, "Privacy policy"), ".")), h("div", { class: "ferr", id: "r_accept_e" }))));
    box.appendChild(h("div", { class: "toolbar" }, go));
  }

  function codeView(box, d) {
    var reg = d.purpose === "register";
    var code = h("input", { id: "c_code", inputmode: "numeric", maxlength: "6", autocomplete: "one-time-code", placeholder: "6-digit code" }), go = btn(reg ? "Verify and finish" : "Sign in", function () {
      var c = code.value.replace(/\s+/g, ""); setErr("c_code", "");
      if (!/^\d{6}$/.test(c)) return setErr("c_code", "Enter the 6-digit code from the e-mail.");
      busy(go, true); call(reg ? "gstr2b.verify" : "gstr2b.login", { email: d.email, code: c }).then(done, function (x) { busy(go, false); setErr("c_code", x.message); if (x.code && !/^GR-ACC-0(08|09)$/.test(x.code)) fail(x); });
    }, "primary");
    code.addEventListener("keydown", function (e) { if (e.key === "Enter") go.click(); });
    var again = btn("Send a new code", function () {
      busy(again, true); (reg ? call("gstr2b.resend", { email: d.email }) : call("gstr2b.login_start", { email: d.email })).then(function () { busy(again, false); A().toast("A new code was sent.", "ok"); }, function (x) { busy(again, false); setErr("c_code", x.message); });
    }, "small");
    box.appendChild(h("h3", { text: reg ? "Check your e-mail" : "Enter your code" }));
    box.appendChild(h("p", { class: "small" }, "We sent a 6-digit code to ", h("b", { text: d.masked }), ". It is valid for " + (d.minutes || 15) + " minutes. If it does not arrive, check the spam folder."));
    box.appendChild(field("c_code", "Code", code));
    box.appendChild(h("div", { class: "toolbar" }, go, again, btn("Back", function () { view(box, reg ? "register" : "login", { email: d.email }); }, "small")));
  }

  /* ---------- start: check the saved pass before the tool opens ---------- */
  var ready = Promise.resolve();
  (function load() {
    var x = null; try { x = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) {}
    if (!enabled() || !x || !x.token || !x.account || !x.pass) return;
    ready = verifyPass(x.pass, x.account.email).then(function () { st.token = x.token; st.account = x.account; st.pass = x.pass; st.ok = true; }, function () { try { localStorage.removeItem(LS); } catch (e) {} });
  })();

  window.TGSYNC = function (toolId, counts) { if (!st.ok || !st.token) return Promise.resolve(); return call("tool.activity", { token: st.token, counts: counts }); };
  window.GRACC = { enabled: enabled, signedIn: signedIn, account: account, openAuth: openAuth, signOut: signOut, mountHeader: mountHeader, refresh: refresh, ready: function () { return ready; } };
})();
