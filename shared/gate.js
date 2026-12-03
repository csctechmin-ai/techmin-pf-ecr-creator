/* Techmin free tools: home page, free registration and sign-in by an e-mailed code. No payment, no password.
   The service returns a pass signed with its private key; this page checks it with the public key in gate-config.js,
   so a pass edited in the browser is rejected. The tool itself runs in the browser; this gate is a sign-in step, not a vault. */
(function () {
  "use strict";
  var me = document.currentScript, PRODUCT = me && me.getAttribute("data-product");
  var CFG = window.TGCFG || { api: "" }, T = (window.TGTOOLS || {})[PRODUCT];
  if (!PRODUCT || !T) return;
  var LS = "tg-account-" + PRODUCT, root = document.documentElement;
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
    if (!enabled()) return Promise.reject({ code: "TG-NET-002", message: "The account service is not set up yet." });
    var ctl = typeof AbortController !== "undefined" ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 30000);
    return fetch(CFG.api, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ action: action, product: PRODUCT }, body || {})), redirect: "follow", credentials: "omit", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.text(); })
      .then(function (t) { clearTimeout(to); var j; try { j = JSON.parse(t); } catch (e) { throw { code: "TG-NET-003", message: "The service sent an unexpected reply. Please try again." }; } if (!j.ok) throw { code: (j.error && j.error.code) || "TG-ACC-999", message: (j.error && j.error.message) || "Something went wrong.", field: j.error && j.error.field }; return j.data; },
        function (e) { clearTimeout(to); throw e && e.code ? e : { code: "TG-NET-001", message: "Could not reach the Techmin service. Check your internet connection and try again." }; });
  }
  function fail(e) { toast((e && e.message ? e.message : "Something went wrong.") + (e && e.code ? " [" + e.code + "]" : ""), "err"); }

  /* ---------- locking the tool until signed in ---------- */
  var saved = null; try { saved = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) {}
  var hasSaved = !!(enabled() && saved && saved.token && saved.account && saved.pass);
  if (enabled() && !hasSaved) root.classList.add("tg-locked");
  var ready = hasSaved ? verifyPass(saved.pass, saved.account.email).then(function () { st.token = saved.token; st.account = saved.account; st.pass = saved.pass; st.ok = true; }, function () { try { localStorage.removeItem(LS); } catch (e) {} root.classList.add("tg-locked"); }) : Promise.resolve();

  function signedIn() { return !enabled() || st.ok; }
  function signOut(silent) {
    var t = st.token; st.token = ""; st.account = null; st.pass = null; st.ok = false; save();
    if (t) call("tool.logout", { token: t }).catch(function () {});
    root.classList.add("tg-locked"); window.scrollTo(0, 0); mount(); if (!silent) toast("Signed out.", "ok");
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
  function done(r) { return setSession(r).then(function () { closeDlg(); root.classList.remove("tg-locked"); mount(); window.scrollTo(0, 0); toast("Signed in as " + r.account.name + ".", "ok"); }); }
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
    box.appendChild(h("p", { class: "tg-small tg-mut" }, "New here? ", h("button", { type: "button", class: "tg-link", text: "Register first", onclick: function () { view(box, "register", {}); } }), ". It is free."));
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
      busy(go, true); call("tool.register", Object.assign({ accept: true }, v)).then(function (r) { view(box, "code", { email: v.email, masked: r.email_masked, purpose: "register", minutes: r.code_minutes }); }, function (x) { busy(go, false); setErr(x.field ? "r_" + x.field : "r_accept", x.message); if (!x.field && !/^GR-ACC-(004|011|012)$/.test(x.code || "")) fail(x); });
    }, "primary");
    box.appendChild(tabs(box, "register"));
    box.appendChild(h("p", { class: "tg-small", text: "Registration is free and takes a minute. We e-mail a 6-digit code to confirm your address." }));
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
    box.appendChild(h("h3", { text: reg ? "Check your e-mail" : "Enter your code" }));
    box.appendChild(h("p", { class: "tg-small" }, "We sent a 6-digit code to ", h("b", { text: d.masked }), ". It is valid for " + (d.minutes || 15) + " minutes. If it does not arrive, check the spam folder."));
    box.appendChild(field("c_code", "Code", code));
    box.appendChild(h("div", { class: "tg-row" }, go, again, btn("Back", function () { view(box, reg ? "register" : "login", { email: d.email }); }, "small")));
  }

  /* ---------- documents: what is new, terms, privacy, support ---------- */
  function DOC(k) {
    var n = T.name, p = function (x) { return "<p>" + x + "</p>"; }, meta = "<p class='tg-meta'>" + n + " &middot; Version " + T.v + " &middot; " + T.date + " &middot; Techmin HR Solutions</p>";
    if (k === "new") return "<h1>What is new in " + T.v + "</h1>" + meta + "<ul><li><b>Free registration and sign-in by e-mailed code.</b> Register once with name, firm, mobile and e-mail (GSTIN optional); sign in later with a 6-digit code sent to your e-mail. No password and no payment.</li><li><b>New home page</b> for the tool, with how it works, questions and policies.</li><li><b>Refreshed look</b> for the whole tool: cleaner header, cards and buttons. The calculations and reports are unchanged.</li><li>Terms of use, Privacy policy and Support pages added. Registration details are visible to Techmin and e-mailed to the Techmin administrator.</li></ul>" + p("Earlier release notes and the user guide for " + n + " are in the tool's Release notes section and in the PDF on the Techmin tools page.");
    if (k === "terms") return "<h1>Terms of Use</h1>" + meta + "<ol><li><b>Free service.</b> " + n + " is free. Registration needs true details and a working e-mail address. You are responsible for what is done with your sign-in.</li><li><b>Working aid.</b> Results depend on the data you enter and on rules that change. The tool is not legal, tax or payroll advice and is not an official government application. Check results before you rely on them or file anything.</li><li><b>Your data.</b> It is processed in your browser. You must have the right to use the data you enter, including data of employees and clients.</li><li><b>Fair use.</b> No automated or abusive use of the sign-in service, and no attempt to get round the sign-in.</li><li><b>No warranty, limited liability.</b> The tool is provided as it is. To the extent the law allows, Techmin is not liable for loss from reliance on its results or for interruptions.</li><li><b>Changes and suspension.</b> We may change the tool or these terms, and may suspend an account that breaks them.</li><li><b>Law.</b> Indian law applies; courts at Ernakulam, Kerala have jurisdiction, subject to any right you have by law.</li></ol>" + p("These terms have not been reviewed by a lawyer.");
    if (k === "privacy") return "<h1>Privacy Policy</h1>" + meta + "<h2>What stays on your computer</h2>" + p("The data you enter or import into " + n + " is processed in your browser and is not uploaded to Techmin or anyone else. Work saved by the tool is kept in this browser's own storage; clearing browser data removes it, so keep backups where the tool offers them.") + "<h2>What we collect when you register</h2>" + p("Name, firm name, optional GSTIN, mobile number, e-mail address and your role, the dates you registered and verified, and the dates and number of your sign-ins. We use them to verify your e-mail, let you sign in, tell you about changes or problems with the tool, and answer your queries. We do not sell them and do not use them for advertising.") + "<h2>Where it goes</h2>" + p("The details are kept in a Google Sheet operated by Techmin on Google Apps Script, and sign-in codes are sent from Techmin's Google account. A copy of each registration is e-mailed to the Techmin administrator and is visible in the Techmin Console. Sign-in codes are stored only as a hash and expire in 15 minutes.") + "<h2>In your browser</h2>" + p("After you sign in, the browser keeps a session token and a signed pass (key <code>" + LS + "</code>) so you stay signed in for 30 days. Sign out removes them.") + "<h2>Your choices</h2>" + p("To see, correct or delete your registration, write to the Grievance Officer (see Support). We keep registration details while your account is active and for a reasonable period afterwards for records and security.") + p("This policy is a working document and has not been reviewed by a lawyer.");
    if (k === "support") return "<h1>Support and Grievance</h1>" + meta + "<h2>Help</h2>" + p("Write to <b>info@techmincsc.in</b> with the tool name, what you were doing and your browser. Do not send client or employee data.") + "<h2>Grievance Officer</h2>" + p("Soumya VM, Office Manager, Techmin Wealth Partners &middot; info@techmincsc.in. We acknowledge a grievance within 3 working days and aim to resolve it within 15 days.");
    return "";
  }
  function docs(k) {
    var pages = [["new", "What is new"], ["terms", "Terms of use"], ["privacy", "Privacy"], ["support", "Support"]], body = h("div", { class: "tg-doc" });
    var nav = h("div", { class: "tg-tabs" }, pages.map(function (x) { return h("button", { type: "button", class: "tg-tab" + (x[0] === k ? " on" : ""), text: x[1], onclick: function () { docs(x[0]); } }); }));
    body.innerHTML = DOC(k);
    modal(T.name + ": information", h("div", null, nav, body), true);
  }

  /* ---------- the home page ---------- */
  function home() {
    var wrap = h("div", { id: "tg-root", class: "tg-home" });
    var top = h("header", { class: "tg-top" }, h("div", { class: "tg-brand" }, h("span", { class: "tg-mark", text: "T", "aria-hidden": "true" }), h("div", null, h("strong", { text: T.name }), h("small", { text: "Techmin HR Solutions · v" + T.v }))), h("div", { class: "tg-topbtns" }, btn("Sign in", function () { openAuth("login"); }), btn("Register", function () { openAuth("register"); }, "primary")));
    var hero = h("section", { class: "tg-hero" }, h("h1", { text: T.head }), h("p", { class: "tg-lead", text: T.lead }), h("div", { class: "tg-cta" }, btn("Register free", function () { openAuth("register"); }, "primary big"), btn("Sign in", function () { openAuth("login"); }, "big")), h("p", { class: "tg-note", text: "Free. No payment and no password: sign in with a code sent to your e-mail." }));
    var trust = h("section", { class: "tg-trust" }, [["Private by design", "Your data is processed in your browser and is not uploaded."], ["Free, one-time registration", "Register once; sign in later with an e-mailed code."], ["Made in Kerala", "By Techmin HR Solutions, Aluva."]].map(function (x) { return h("div", null, h("b", { text: x[0] }), h("span", { text: x[1] })); }));
    var how = h("section", { class: "tg-sec" }, h("h2", { text: "How it works" }), h("ol", { class: "tg-steps" }, T.steps.map(function (s, i) { return h("li", null, h("span", { class: "tg-no", text: String(i + 1) }), h("h3", { text: s[0] }), h("p", { text: s[1] })); })));
    var feat = h("section", { class: "tg-sec" }, h("h2", { text: "What you get" }), h("div", { class: "tg-feats" }, T.feats.map(function (f) { return h("div", { class: "tg-feat" }, h("h3", { text: f[0] }), h("p", { text: f[1] })); })));
    var join = h("section", { class: "tg-join" }, h("div", null, h("h2", { text: "Free to use. Register in a minute." }), h("p", { text: "Name, firm, mobile and e-mail. GSTIN is optional." })), h("div", { class: "tg-cta" }, btn("Register free", function () { openAuth("register"); }, "primary big"), btn("Sign in", function () { openAuth("login"); }, "big")));
    var faqs = T.faq.concat([["How do I sign in later?", "Press Sign in and enter your registered e-mail address. We send a 6-digit code to it. There is no password to remember or reset."], ["Is it an official government tool?", "No. It is an independent working aid from Techmin. Verify the results before you rely on them."]]);
    var faq = h("section", { class: "tg-sec" }, h("h2", { text: "Questions" }), faqs.map(function (q) { return h("details", { class: "tg-q" }, h("summary", { text: q[0] }), h("p", { text: q[1] })); }));
    function lk(l, k) { return h("button", { type: "button", class: "tg-link", text: l, onclick: function () { docs(k); } }); }
    var foot = h("footer", { class: "tg-foot" }, h("p", null, lk("What is new", "new"), " · ", lk("Terms of use", "terms"), " · ", lk("Privacy policy", "privacy"), " · ", lk("Support and grievance", "support"), " · ", h("a", { href: "/", class: "tg-link", text: "All ComplyPro tools" })), h("p", { class: "tg-small tg-mut", text: "An independent working aid by Techmin HR Solutions, a subsidiary of Techmin Wealth Partners. Not an official government application, and not legal, tax or payroll advice." }));
    wrap.appendChild(top); wrap.appendChild(h("main", { class: "tg-wrap" }, hero, trust, how, feat, join, faq, foot));
    return wrap;
  }

  function chip() {
    var c = h("div", { id: "tg-chip", class: "tg-chip" }), nm = (st.account && st.account.name) || "?";
    c.appendChild(h("span", { class: "tg-av", text: nm.trim().charAt(0).toUpperCase(), "aria-hidden": "true" }));
    c.appendChild(h("span", { class: "tg-nm" }, h("b", { text: nm }), h("small", { text: (st.account && (st.account.firm || st.account.email)) || "" })));
    c.appendChild(btn("Help and policies", function () { docs("new"); }, "small"));
    c.appendChild(btn("Sign out", function () { signOut(); }, "small", { title: "Sign out of your account" }));
    return c;
  }
  function mount() {
    ["tg-root", "tg-chip"].forEach(function (id) { var o = document.getElementById(id); if (o) o.remove(); });
    if (!enabled()) return;
    if (!st.ok) document.body.appendChild(home()); else document.body.appendChild(chip());
  }

  function start() { ready.then(function () { if (!st.ok) root.classList.add("tg-locked"); mount(); if (st.ok) refresh(); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.TGATE = { docHTML: DOC, signedIn: signedIn, openAuth: openAuth, signOut: signOut, account: function () { return st.account; } };
})();
