/* Registration, sign-in and activation payment for Generate EPFO TXT. Talks to the Techmin account service (backend/Code.gs). */
(function () {
  "use strict";
  var A = window.EPAPP, CFG = window.EPCFG || { api: "" }, h = A.h, btn = A.btn, esc = A.esc, LS = "ep-account-v1";
  var st = { token: "", account: null, ent: null, offline: false, busy: false };
  function load() { try { var x = JSON.parse(localStorage.getItem(LS) || "null"); if (x && x.token) { st.token = x.token; st.account = x.account || null; } } catch (e) {} if (st.account) checkEnt(st.account); }
  function save() { try { if (st.token) localStorage.setItem(LS, JSON.stringify({ token: st.token, account: st.account })); else localStorage.removeItem(LS); } catch (e) {} }
  function enabled() { return !!CFG.api; }
  function signedIn() { return !!(st.token && st.account); }
  /* The subscription is trusted only from a statement signed by the Techmin service and checked here with the public key in config.js.
     Editing the stored account data in the browser therefore unlocks nothing. Every TXT build also needs a single-use signed ticket (authorize). */
  function u8(b64) { var bin = atob(b64), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; }
  var keyP = null;
  function pubKey() {
    if (!CFG.pub) return Promise.reject({ code: "EP-SEC-001", message: "The security key of this copy of the tool is not set up. Please contact Techmin." });
    if (!window.crypto || !window.crypto.subtle) return Promise.reject({ code: "EP-SEC-001", message: "This browser cannot check the subscription securely. Use a current version of Chrome, Edge or Firefox over https." });
    return keyP || (keyP = window.crypto.subtle.importKey("spki", u8(CFG.pub), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]));
  }
  function verifySigned(o) {
    return pubKey().then(function (k) { return window.crypto.subtle.verify("RSASSA-PKCS1-v1_5", k, u8(o.sig), new TextEncoder().encode(o.payload)); })
      .then(function (ok) { if (!ok) throw { code: "EP-SEC-002", message: "The service reply could not be verified. Please reload the page and sign in again." }; return JSON.parse(o.payload); });
  }
  function checkEnt(acc) {
    st.ent = null;
    if (!acc || !acc.ent) return Promise.resolve();
    return verifySigned(acc.ent).then(function (p) { if (p.k === "ent" && p.email === acc.email && st.account === acc) { st.ent = p; refreshHeader(); A.render(); } }, function () { st.ent = null; });
  }
  function setAccount(acc) { st.account = acc; save(); return checkEnt(acc); }
  function until() { return st.ent && st.ent.until ? Date.parse(st.ent.until) : 0; }
  function paid() { var e = st.ent, n = Date.now(); return !!(e && e.until && Date.parse(e.until) > n && n > e.iat - 600000 && n < e.iat + 3 * 86400000); }
  function fdate(v) { return new Date(v).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); }
  function daysLeft() { return Math.ceil((until() - Date.now()) / 86400000); }
  function payLabel() { return (st.account && st.account.ever_paid ? "Renew for 1 month: " : "Subscribe: ") + inr(price().total); }
  function allowed() { return !enabled() || (signedIn() && paid()); }
  function inr(n) { return "₹" + Number(n).toFixed(2); }
  function price() { var a = st.account && st.account.price; if (a) return a; var g = CFG.base * CFG.gstPercent / 100, t = Math.round(CFG.base + g); return { base: CFG.base, gst_percent: CFG.gstPercent, gst: Math.round(g * 100) / 100, round_off: Math.round((t - CFG.base - g) * 100) / 100, total: t }; }

  /* ---------- service call ---------- */
  function call(action, body) {
    if (!enabled()) return Promise.reject({ code: "EP-NET-002", message: "The account service is not set up yet." });
    var ctl = typeof AbortController !== "undefined" ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 30000);
    return fetch(CFG.api, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ action: action, product: CFG.product }, body || {})), redirect: "follow", credentials: "omit", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.text(); })
      .then(function (t) { clearTimeout(to); var j; try { j = JSON.parse(t); } catch (e) { throw { code: "EP-NET-003", message: "The service sent an unexpected reply. Please try again." }; } if (!j.ok) throw { code: (j.error && j.error.code) || "EP-ACC-999", message: (j.error && j.error.message) || "Something went wrong." }; return j.data; }, function () { clearTimeout(to); throw { code: "EP-NET-001", message: "Could not reach the Techmin service. Check your internet connection and try again." }; });
  }
  function fail(e) { A.toast(e && e.message ? e.message : "Something went wrong.", "error", e && e.code); }

  /* ---------- session ---------- */
  // From the home page, signing in opens the Dashboard; from any other page it stays where the person was.
  function toTool() { if (A.S && A.S.page === "home") { try { sessionStorage.setItem("ep-entered", "1"); } catch (e) {} A.go("dashboard"); } else A.render(); }
  function setSession(d) { st.token = d.token; st.offline = false; setAccount(d.account); refreshHeader(); audit("session_start", ""); }
  function refresh() {
    if (!enabled() || !st.token) return Promise.resolve();
    return call("epfo.me", { token: st.token }).then(function (a) { st.offline = false; return setAccount(a).then(function () { refreshHeader(); A.render(); }); }, function (e) {
      if (e.code === "EP-NET-001") { st.offline = true; refreshHeader(); return; }
      if (/^EP-ACC-01[01]$|^EP-ACC-010$/.test(e.code)) { st.token = ""; st.account = null; save(); refreshHeader(); A.render(); A.toast("Please sign in again.", "info"); }
    });
  }
  function signOut() { var t = st.token; flush(true); st.token = ""; st.account = null; st.ent = null; save(); refreshHeader(); A.render(); if (t) call("epfo.logout", { token: t }).catch(function () {}); A.toast("Signed out.", "ok"); }

  /* ---------- activity log: sent to the Techmin service while signed in (counts and file names only, never employee details) ---------- */
  var Q = [], timer = 0;
  function audit(e, d) { if (!enabled() || !st.token) return; Q.push({ e: e, d: String(d || "").slice(0, 200), t: Date.now() }); if (Q.length > 200) Q.shift(); if (!timer) timer = setTimeout(function () { flush(false); }, 2500); }
  function flush(unload) {
    clearTimeout(timer); timer = 0; if (!Q.length || !st.token) return;
    var batch = Q.splice(0, 50), body = { action: "epfo.audit", product: CFG.product, token: st.token, events: batch, ver: window.EP ? window.EP.VERSION : "", agent: navigator.userAgent.slice(0, 140) };
    if (unload && navigator.sendBeacon) { try { navigator.sendBeacon(CFG.api, new Blob([JSON.stringify(body)], { type: "text/plain;charset=UTF-8" })); } catch (x) {} if (Q.length) flush(true); return; }
    call("epfo.audit", body).then(function () { if (Q.length) timer = setTimeout(function () { flush(false); }, 1000); }, function (e) { if (e && e.code === "EP-NET-001") Q = batch.concat(Q).slice(0, 200); });
  }
  window.addEventListener("pagehide", function () { flush(true); });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(true); });
  function authorize(records, layout, kind) {
    if (!enabled()) return Promise.resolve({ nonce: "" });
    if (!signedIn()) return Promise.reject({ code: "EP-ACC-010", message: "Please sign in again." });
    return call("epfo.download_begin", { token: st.token, records: records, layout: layout, kind: kind }).then(verifySigned).then(function (p) {
      if (p.k !== "ticket" || p.email !== st.account.email || !(p.exp > Date.now())) throw { code: "EP-SEC-002", message: "The service reply could not be verified. Please try again." };
      return p;
    });
  }
  function downloadDone(tk, file, records, bytes) {
    if (!tk || !tk.nonce) return Promise.resolve();
    return call("epfo.download_done", { token: st.token, nonce: tk.nonce, file: file, records: records, bytes: bytes, ver: window.EP ? window.EP.VERSION : "", agent: navigator.userAgent.slice(0, 140) }).then(function (r) { if (st.account) { st.account.downloads = r.downloads; st.account.last_download = r.last_download; save(); } });
  }

  /* ---------- small form helpers ---------- */
  function field(id, label, o) {
    o = o || {}; var inp = o.area ? h("textarea", { id: id, rows: 2, maxlength: o.max || 300, autocomplete: o.ac || "off" }) : h("input", { id: id, type: o.type || "text", maxlength: o.max || 120, autocomplete: o.ac || "off", inputmode: o.mode || null, placeholder: o.ph || null });
    if (o.value) inp.value = o.value; if (o.readonly) inp.readOnly = true; if (o.upper) inp.addEventListener("input", function () { var p = inp.selectionStart; inp.value = inp.value.toUpperCase(); try { inp.setSelectionRange(p, p); } catch (e) {} });
    return h("div", { class: "fld" + (o.wide ? " wide" : ""), id: "f_" + id }, h("label", { for: id, text: label + (o.opt ? " (optional)" : " *") }), inp, o.hint ? h("small", { text: o.hint }) : null, h("div", { class: "ferr", id: "e_" + id, role: "alert" }));
  }
  function val(id) { var e = document.getElementById(id); return e ? e.value.replace(/\s+/g, " ").trim() : ""; }
  function bad(id, msg) { var e = document.getElementById("e_" + id), f = document.getElementById("f_" + id); if (e) e.textContent = msg || ""; if (f) f.classList.toggle("bad", !!msg); return !msg; }
  function clearErr(ids) { ids.forEach(function (i) { bad(i, ""); }); }
  var RX = { email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, gstin: /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, mobile: /^[6-9]\d{9}$/, est: /^[A-Z0-9]{10,20}$/ };
  function checkProfile(pre, withEmail) {
    var ok = true, g = function (k) { return val(pre + k); };
    ok = bad(pre + "name", g("name").length < 3 ? "Enter the employer name." : "") && ok;
    ok = bad(pre + "address", g("address").length < 8 ? "Enter the full address." : "") && ok;
    var gs = g("gstin").replace(/\s/g, "").toUpperCase(); ok = bad(pre + "gstin", gs && !RX.gstin.test(gs) ? "This GSTIN is not in the correct format. Leave it blank if there is no GST registration." : "") && ok;
    var mb = g("mobile").replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, ""); ok = bad(pre + "mobile", !RX.mobile.test(mb) ? "Enter a 10-digit mobile number starting with 6 to 9." : "") && ok;
    if (withEmail) ok = bad(pre + "email", !RX.email.test(g("email").toLowerCase()) ? "Enter a valid e-mail address." : "") && ok;
    var es = g("est").replace(/\s/g, "").toUpperCase(); ok = bad(pre + "est", !RX.est.test(es) ? "Enter the EPF establishment code (letters and digits only)." : "") && ok;
    return ok;
  }
  function profileBody(pre) { return { name: val(pre + "name"), address: val(pre + "address"), gstin: val(pre + "gstin"), mobile: val(pre + "mobile"), est_code: val(pre + "est"), email: val(pre + "email") }; }
  function pwFields(box) {
    var show = h("input", { type: "checkbox", id: "pw_show" }); show.addEventListener("change", function () { ["pw1", "pw2"].forEach(function (i) { var e = document.getElementById(i); if (e) e.type = show.checked ? "text" : "password"; }); });
    return [field("pw1", "Create a password", { type: "password", ac: "new-password", max: 64, hint: "8 to 64 characters with at least one letter and one digit." }), field("pw2", "Confirm password", { type: "password", ac: "new-password", max: 64 }), h("div", { class: "fld chk" }, h("label", null, show, " Show password"))];
  }
  function checkPw() { var p = document.getElementById("pw1").value, q = document.getElementById("pw2").value, ok = true; ok = bad("pw1", p.length < 8 || p.length > 64 || !/[A-Za-z]/.test(p) || !/\d/.test(p) ? "Use 8 to 64 characters with at least one letter and one digit." : "") && ok; ok = bad("pw2", p !== q ? "The two passwords are not the same." : "") && ok; return ok; }
  function busy(b, on, label) { if (!b) return; b.disabled = on; if (label) b.textContent = on ? "Please wait..." : label; }

  /* ---------- sign-in / register dialog ---------- */
  var dlg = null;
  function openAuth(mode, pre) {
    if (!enabled()) { A.toast("Accounts are not switched on yet.", "info"); return; }
    var box = h("div", { class: "authbox" });
    if (dlg) dlg();
    dlg = A.modal("Techmin account", box, [{ label: "Close" }]);
    view(box, mode || "login", pre || {});
  }
  function closeAuth() { if (dlg) { dlg(); dlg = null; } }
  function tabs(box, mode) {
    return h("div", { class: "authtabs" }, [["login", "Sign in"], ["register", "Register"]].map(function (t) { return h("button", { type: "button", class: "authtab" + (mode === t[0] ? " on" : ""), onclick: function () { view(box, t[0], {}); } }, t[1]); }));
  }
  function view(box, mode, d) {
    box.innerHTML = "";
    if (mode === "login") loginView(box, d); else if (mode === "register") registerView(box, d); else if (mode === "verify") verifyView(box, d); else if (mode === "forgot") forgotView(box, d); else if (mode === "reset") resetView(box, d);
  }
  function loginView(box, d) {
    var go = btn("Sign in", function () {
      clearErr(["l_email", "l_pw"]); var em = val("l_email").toLowerCase(), pw = document.getElementById("l_pw").value, ok = true;
      ok = bad("l_email", !RX.email.test(em) ? "Enter your registered e-mail address." : "") && ok; ok = bad("l_pw", !pw ? "Enter your password." : "") && ok; if (!ok) return;
      busy(go, true); call("epfo.login", { email: em, password: pw }).then(function (r) { setSession(r); closeAuth(); toTool(); A.toast("Signed in as " + r.account.name + ".", "ok"); }, function (e) { busy(go, false, "Sign in"); if (e.code === "EP-ACC-007" || e.code === "EP-ACC-008") bad("l_pw", e.message); else fail(e); });
    }, "primary");
    box.appendChild(tabs(box, "login"));
    box.appendChild(h("div", { class: "form one" }, field("l_email", "E-mail", { type: "email", ac: "username", value: d.email || "" }), field("l_pw", "Password", { type: "password", ac: "current-password", max: 64 })));
    box.appendChild(h("div", { class: "toolbar" }, go, h("button", { type: "button", class: "link", onclick: function () { view(box, "forgot", { email: val("l_email") }); } }, "Forgot password?")));
    box.appendChild(h("p", { class: "small muted", text: "New here? Choose Register above. You can use the tool without an account; an account and a monthly subscription are needed only for Generate EPFO TXT." }));
    box.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") go.click(); });
  }
  function registerView(box, d) {
    var agree = h("input", { type: "checkbox", id: "r_agree" }), go = btn("Register", function () {
      clearErr(["r_name", "r_address", "r_gstin", "r_mobile", "r_email", "r_est", "r_agree"]);
      var ok = checkProfile("r_", true); if (!document.getElementById("r_agree").checked) { bad("r_agree", "Please tick to continue."); ok = false; } if (!ok) return;
      var body = profileBody("r_"); busy(go, true);
      call("epfo.register", body).then(function (r) { view(box, "verify", { email: body.email.toLowerCase(), masked: r.email_masked, minutes: r.code_minutes }); }, function (e) { busy(go, false, "Register"); if (e.code === "EP-ACC-004") bad("r_email", e.message); else fail(e); });
    }, "primary");
    box.appendChild(tabs(box, "register"));
    box.appendChild(h("p", { class: "small muted", text: "Register your establishment. A verification code will be sent to your e-mail, and then you create a password." }));
    box.appendChild(h("div", { class: "form" },
      field("r_name", "Employer / establishment name", { wide: true, ac: "organization" }),
      field("r_address", "Address", { wide: true, area: true, ac: "street-address" }),
      field("r_gstin", "GSTIN", { opt: true, upper: true, max: 15, hint: "Leave blank if the establishment is not GST registered. Enter it if you want to claim input tax credit on the subscription fee; it cannot be changed after the first payment." }),
      field("r_est", "EPF establishment code", { upper: true, max: 20, ph: "e.g. KRKCH0012345000" }),
      field("r_mobile", "Mobile number", { type: "tel", mode: "numeric", max: 14, ac: "tel" }),
      field("r_email", "E-mail", { type: "email", ac: "email", hint: "The verification code is sent here." })));
    box.appendChild(h("div", { class: "fld chk", id: "f_r_agree" }, h("label", null, agree, " I have read and agree to the ", docLink("terms", "Terms of service"), ", ", docLink("refund", "Refund and cancellation policy"), " and ", docLink("privacy", "Privacy policy"), ", and agree that Techmin HR Solutions may store these details to run my account and contact me about it."), h("div", { class: "ferr", id: "e_r_agree" })));
    box.appendChild(h("div", { class: "toolbar" }, go));
  }
  function verifyView(box, d) {
    var go = btn("Verify and create account", function () {
      clearErr(["v_code", "pw1", "pw2"]); var code = val("v_code").replace(/\s/g, ""), ok = bad("v_code", !/^\d{6}$/.test(code) ? "Enter the 6-digit code from your e-mail." : ""); ok = checkPw() && ok; if (!ok) return;
      busy(go, true); call("epfo.verify", { email: d.email, code: code, password: document.getElementById("pw1").value }).then(function (r) { setSession(r); closeAuth(); try { sessionStorage.setItem("ep-entered", "1"); } catch (e) {} A.go("account"); A.toast("Your account is ready.", "ok"); }, function (e) { busy(go, false, "Verify and create account"); if (e.code === "EP-ACC-009") bad("v_code", e.message); else fail(e); });
    }, "primary");
    box.appendChild(h("h3", { text: "Check your e-mail" }));
    box.appendChild(h("p", { text: "We sent a 6-digit code to " + (d.masked || d.email) + ". It is valid for " + (d.minutes || 15) + " minutes. Look in Spam or Promotions if you do not see it." }));
    box.appendChild(h("div", { class: "form one" }, field("v_code", "Verification code", { mode: "numeric", max: 6, ac: "one-time-code" }), pwFields(box)));
    box.appendChild(h("div", { class: "toolbar" }, go, h("button", { type: "button", class: "link", onclick: function () { call("epfo.resend", { email: d.email }).then(function () { A.toast("A new code was sent.", "ok"); }, fail); } }, "Send the code again")));
  }
  function forgotView(box, d) {
    var go = btn("Send code", function () {
      clearErr(["f_email"]); var em = val("f_email").toLowerCase(); if (!bad("f_email", !RX.email.test(em) ? "Enter your registered e-mail address." : "")) return;
      busy(go, true); call("epfo.forgot", { email: em }).then(function (r) { view(box, "reset", { email: em, masked: r.email_masked, minutes: r.code_minutes }); }, function (e) { busy(go, false, "Send code"); fail(e); });
    }, "primary");
    box.appendChild(h("h3", { text: "Reset your password" })); box.appendChild(h("p", { class: "small muted", text: "Enter your registered e-mail. We will send a code to it." }));
    box.appendChild(h("div", { class: "form one" }, field("f_email", "E-mail", { type: "email", ac: "username", value: d.email || "" })));
    box.appendChild(h("div", { class: "toolbar" }, go, h("button", { type: "button", class: "link", onclick: function () { view(box, "login", {}); } }, "Back to sign in")));
  }
  function resetView(box, d) {
    var go = btn("Save new password", function () {
      clearErr(["v_code", "pw1", "pw2"]); var code = val("v_code").replace(/\s/g, ""), ok = bad("v_code", !/^\d{6}$/.test(code) ? "Enter the 6-digit code from your e-mail." : ""); ok = checkPw() && ok; if (!ok) return;
      busy(go, true); call("epfo.reset", { email: d.email, code: code, password: document.getElementById("pw1").value }).then(function (r) { setSession(r); closeAuth(); toTool(); A.toast("Password changed. You are signed in.", "ok"); }, function (e) { busy(go, false, "Save new password"); if (e.code === "EP-ACC-009") bad("v_code", e.message); else fail(e); });
    }, "primary");
    box.appendChild(h("h3", { text: "Enter the code" })); box.appendChild(h("p", { text: "If " + (d.masked || d.email) + " is registered, a 6-digit code is on its way. It is valid for " + (d.minutes || 15) + " minutes." }));
    box.appendChild(h("div", { class: "form one" }, field("v_code", "Code", { mode: "numeric", max: 6, ac: "one-time-code" }), pwFields(box)));
    box.appendChild(h("div", { class: "toolbar" }, go));
  }

  /* ---------- payment ---------- */
  function priceTable(p) {
    return h("table", { class: "grid pricetbl" }, h("tbody", null,
      h("tr", null, h("td", { text: "Generate EPFO TXT subscription (1 month)" }), h("td", { class: "n", text: inr(p.base) })),
      h("tr", null, h("td", { text: "GST @ " + p.gst_percent + "%" }), h("td", { class: "n", text: inr(p.gst) })),
      h("tr", null, h("td", { text: "Round off" }), h("td", { class: "n", text: (p.round_off >= 0 ? "+" : "-") + inr(Math.abs(p.round_off)) })),
      h("tr", { class: "tot" }, h("td", { text: "Total to pay" }), h("td", { class: "n", text: inr(p.total) }))));
  }
  function rzp() { return window.Razorpay ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = ok; s.onerror = function () { no({ code: "EP-PAY-008", message: "The payment window could not be loaded. Check your internet connection and try again." }); }; document.head.appendChild(s); }); }
  function pay(button) { audit("payment_started", "");
    if (!signedIn()) { openAuth("login"); return; }
    busy(button, true);
    call("epfo.order", { token: st.token }).then(function (o) {
      return rzp().then(function () {
        return new Promise(function (resolve, reject) {
          var r = new window.Razorpay({ key: o.key_id, amount: o.amount, currency: o.currency, order_id: o.order_id, name: "Techmin HR Solutions", description: "EPFO Member Registration File Generator - 1 month subscription", prefill: { name: o.name, email: o.email, contact: o.contact }, theme: { color: "#0f8a8c" },
            handler: function (resp) { resolve({ resp: resp, o: o }); }, modal: { ondismiss: function () { audit("payment_cancelled", ""); reject({ code: "", message: "" }); } } });
          r.on("payment.failed", function (x) { reject({ code: "EP-PAY-009", message: (x && x.error && x.error.description) || "The payment did not go through. You have not been charged, or the bank will refund it." }); });
          r.open();
        });
      });
    }).then(function (x) {
      A.toast("Payment received. Confirming...", "info");
      return call("epfo.pay_confirm", { token: st.token, order_id: x.resp.razorpay_order_id, payment_id: x.resp.razorpay_payment_id, signature: x.resp.razorpay_signature });
    }).then(function (acc) { return setAccount(acc).then(function () { refreshHeader(); A.render(); A.toast("Subscription active until " + fdate(acc.paid_until) + ". Receipt sent to your e-mail.", "ok"); }); },
      function (e) { busy(button, false, payLabel()); if (e && e.message) fail(e); });
  }

  /* ---------- gate shown on the Generate page ---------- */
  function gateCard() {
    var p = price(), c = h("div", { class: "card gate" });
    c.appendChild(h("h2", { text: st.account && st.account.ever_paid ? "Your subscription has ended" : "Subscribe to Generate EPFO TXT" }));
    c.appendChild(h("p", { text: "Adding members, importing, checking and the employee PDF are free. Downloading the EPFO file needs an active monthly subscription. It is prepaid and does not renew by itself." }));
    c.appendChild(priceTable(p));
    if (!signedIn()) {
      c.appendChild(h("p", { class: "muted small", text: "Register your establishment or sign in, then pay for a month. Renew only when you need another file." }));
      c.appendChild(h("div", { class: "toolbar" }, btn("Register", function () { openAuth("register"); }, "primary"), btn("Sign in", function () { openAuth("login"); })));
    } else {
      if (enabled() && !CFG.pub) c.appendChild(A.notice("warn", "<strong>Security key not set up.</strong> This copy of the tool cannot confirm subscriptions (EP-SEC-001). Please contact Techmin."));
      if (!st.account.gstin) c.appendChild(A.notice("warn", "<strong>No GSTIN on your account.</strong> If you want to claim input tax credit, add your GSTIN in My Account before you pay. It cannot be changed afterwards."));
      var pb = btn(payLabel(), function () { pay(pb); }, "gold");
      c.appendChild(h("div", { class: "toolbar" }, pb, btn("My account", function () { A.go("account"); })));
      c.appendChild(h("p", { class: "small muted", text: "Secure payment by Razorpay (UPI, cards, net banking). A receipt is e-mailed to you. Prepaid, no automatic renewal. See Terms and Refund policy in Help." }));
    }
    return c;
  }

  /* ---------- My Account page ---------- */
  function docLink(k, t) { return h("a", { href: "#", onclick: function (e) { e.preventDefault(); A.openDoc(k); } }, t); }
  function pageAccount(main) {
    main.appendChild(h("h2", { text: "My Account" }));
    if (!enabled()) { main.appendChild(h("div", { class: "card" }, h("p", { text: "Accounts are not switched on in this copy of the tool. Everything, including Generate EPFO TXT, is available without signing in." }))); return; }
    if (!signedIn()) {
      main.appendChild(h("div", { class: "card hero" }, h("h3", { text: "Create your free account" }), h("p", { text: "Register your establishment, sign in whenever you need, and subscribe to Generate EPFO TXT for " + inr(price().total) + " (" + inr(price().base) + " + GST " + price().gst_percent + "%, rounded to the nearest rupee)." }),
        h("div", { class: "toolbar" }, btn("Register", function () { openAuth("register"); }, "primary"), btn("Sign in", function () { openAuth("login"); }))));
      return;
    }
    var a = st.account;
    if (st.offline) main.appendChild(A.notice("warn", "You are offline. Showing your last saved account details."));
    var saveBtn = btn("Save changes", function () {
      clearErr(["a_name", "a_address", "a_gstin", "a_mobile", "a_est"]); if (!checkProfile("a_", false)) return; busy(saveBtn, true);
      var b = profileBody("a_"); b.token = st.token; call("epfo.profile_save", b).then(function (acc) { return setAccount(acc).then(function () { refreshHeader(); A.render(); A.toast("Account details saved.", "ok"); }); }, function (e) { busy(saveBtn, false, "Save changes"); if (e.code === "EP-ACC-014") bad("a_gstin", e.message); else fail(e); });
    }, "primary");
    main.appendChild(h("div", { class: "card" }, h("h3", { text: "Establishment details" }), h("div", { class: "form" },
      field("a_name", "Employer / establishment name", { wide: true, value: a.name }), field("a_address", "Address", { wide: true, area: true, value: a.address }),
      field("a_gstin", "GSTIN", { opt: true, upper: true, max: 15, value: a.gstin, hint: a.ever_paid ? "Locked after the first payment because receipts have been issued." : "Needed only to claim input tax credit. It cannot be changed after payment.", readonly: a.ever_paid }),
      field("a_est", "EPF establishment code", { upper: true, max: 20, value: a.est_code }), field("a_mobile", "Mobile number", { type: "tel", max: 14, value: a.mobile }),
      field("a_email", "E-mail (sign-in ID)", { type: "email", value: a.email, readonly: true })), h("div", { class: "toolbar" }, saveBtn)));
    var act = h("div", { class: "card" }, h("h3", { text: "Generate EPFO TXT" }));
    if (paid()) {
      act.appendChild(h("div", { class: "banner ok" }, h("strong", { text: "Active until " + fdate(a.paid_until) + " (" + Math.max(daysLeft(), 0) + " day" + (daysLeft() === 1 ? "" : "s") + " left). " }), "Last payment " + new Date(a.paid_on).toLocaleDateString("en-IN") + (a.payment_id ? ", payment ID " + a.payment_id : "") + ". Receipts are e-mailed to " + a.email + "."));
      var tb = h("div", { class: "toolbar" }, btn("Go to Generate EPFO TXT", function () { A.go("generate"); }, "gold"));
      if (daysLeft() <= 7) { var rb = btn(payLabel(), function () { pay(rb); }); tb.appendChild(rb); }
      act.appendChild(tb);
      act.appendChild(h("p", { class: "small muted", text: "The subscription is prepaid for one month and does not renew automatically. Renewal opens 7 days before the end date. A new payment adds a month after the current end date." }));
    } else { act.appendChild(h("p", { text: a.ever_paid ? "Your subscription ended on " + fdate(a.paid_until) + ". Your employee data on this device is untouched." : "No active subscription." })); act.appendChild(priceTable(price())); var pb = btn(payLabel(), function () { pay(pb); }, "gold"); act.appendChild(h("div", { class: "toolbar" }, pb)); act.appendChild(h("p", { class: "small muted", text: "Secure payment by Razorpay. If money is deducted but the subscription does not start, write to info@techmincsc.in with the payment ID. See Refund and cancellation in the Help menu." })); }
    main.appendChild(act);
    var logBox = h("div", { class: "card" }, h("h3", { text: "Activity log" }), h("p", { class: "small muted", text: "Every action you take while signed in is recorded here and with Techmin: sign-ins, pages opened, imports, deletions, downloads, settings changes and payments. Only counts and file names are recorded, never employee details." }), h("div", { id: "actlog", class: "muted", text: "Loading…" }));
    main.appendChild(logBox);
    call("epfo.audit_list", { token: st.token, limit: 60 }).then(function (r) {
      var box = document.getElementById("actlog"); if (!box) return; box.className = ""; box.textContent = "";
      box.appendChild(h("p", null, h("strong", { text: "EPFO TXT downloads: " + r.downloads }), r.last_download ? "  (last on " + new Date(r.last_download).toLocaleString("en-IN") + ")" : "", "  ·  " + r.total + " activities recorded"));
      var rows = r.rows.map(function (x) { return h("tr", null, h("td", { class: "nw", text: new Date(x.time).toLocaleString("en-IN") }), h("td", { text: x.event.replace(/_/g, " ") }), h("td", { text: x.detail })); });
      box.appendChild(h("div", { class: "tablewrap", style: "max-height:320px;overflow:auto" }, h("table", { class: "grid" }, h("thead", null, h("tr", null, h("th", { text: "When" }), h("th", { text: "Activity" }), h("th", { text: "Detail" }))), h("tbody", null, rows.length ? rows : h("tr", null, h("td", { colspan: 3, text: "Nothing recorded yet." }))))));
    }, function (e) { var box = document.getElementById("actlog"); if (box) box.textContent = (e && e.message) || "The log could not be loaded."; });
    main.appendChild(h("div", { class: "card" }, h("h3", { text: "Session" }), h("p", { class: "small muted", text: "Signed in as " + a.email + ". Your member data stays only in this browser." }), h("div", { class: "toolbar" }, btn("Sign out", function () { signOut(); try { sessionStorage.removeItem("ep-entered"); } catch (e) {} A.go("home"); }, "danger"))));
  }

  /* ---------- header ---------- */
  function refreshHeader() {
    var w = document.getElementById("accwrap"); if (!w) return; w.innerHTML = "";
    if (!enabled()) return;
    if (!signedIn()) { w.appendChild(btn("Sign in", function () { openAuth("login"); }, "small")); w.appendChild(btn("Register", function () { openAuth("register"); }, "small primary")); return; }
    var init = (st.account.name || "?").trim().charAt(0).toUpperCase();
    w.appendChild(h("button", { type: "button", class: "acc-chip", onclick: function () { A.go("account"); }, title: "My Account" }, h("span", { class: "acc-av", text: init }), h("span", { class: "acc-nm" }, h("b", { text: st.account.name }), h("small", { text: paid() ? "Subscription active" : (st.account.ever_paid ? "Subscription ended" : "No subscription") }))));
    w.appendChild(h("button", { type: "button", class: "btn small signout", title: "Sign out of your account", onclick: function () { signOut(); try { sessionStorage.removeItem("ep-entered"); } catch (e) {} A.go("home"); } }, "Sign out"));
  }
  function mountHeader() { refreshHeader(); }

  load();
  window.EPACC = { enabled: enabled, signedIn: signedIn, allowed: allowed, audit: audit, authorize: authorize, downloadDone: downloadDone, until: until, daysLeft: daysLeft, fdate: fdate, gateCard: gateCard, pageAccount: pageAccount, mountHeader: mountHeader, refresh: refresh, openAuth: openAuth, account: function () { return st.account; }, price: price };
  if (enabled() && st.token) setTimeout(refresh, 800);
})();
