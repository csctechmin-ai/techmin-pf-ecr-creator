/* Project Report Generator: account layer. Starts the report app only after sign-in (shared gate), keeps the
   reports in the user's Techmin account, locks the business and proprietor names, and gates every download
   (JSON, text, PDF print) behind the per-report payment. The service enforces payment, the lock and the counts. */
(function () {
  "use strict";
  var G = window.TGATE, PK = window.TPK, DB = "techmin-project-reports", loaded = false, EMAIL = "", MAP = {}, PT = {}, SEEN = {}, h = G && G.h;
  if (!G || !PK) return;
  function mk() { return "prx:map:" + EMAIL; }
  function loadMap() { try { MAP = JSON.parse(localStorage.getItem(mk()) || "{}") || {}; } catch (e) { MAP = {}; } }
  function saveMap() { try { localStorage.setItem(mk(), JSON.stringify(MAP)); } catch (e) {} }
  function sidOf(id) { return MAP[id] || null; }
  function say(m) { G.toast(m, "err"); }

  /* ---- local store (the same IndexedDB the app uses) ---- */
  function db() {
    return new Promise(function (ok, no) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("reports", { keyPath: "id" }).createIndex("owner", "ownerEmail"); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); };
    });
  }
  function dbAll() { return db().then(function (d) { return new Promise(function (ok, no) { var q = d.transaction("reports").objectStore("reports").index("owner").getAll(EMAIL); q.onsuccess = function () { ok(q.result || []); }; q.onerror = function () { no(q.error); }; }); }); }
  function dbPut(o) { return db().then(function (d) { return new Promise(function (ok, no) { var q = d.transaction("reports", "readwrite").objectStore("reports").put(o); q.onsuccess = function () { ok(); }; q.onerror = function () { no(q.error); }; }); }); }
  function dbDel(id) { return db().then(function (d) { return new Promise(function (ok, no) { var q = d.transaction("reports", "readwrite").objectStore("reports").delete(id); q.onsuccess = function () { ok(); }; q.onerror = function () { no(q.error); }; }); }); }
  function names(r) { var b = (r && r.business) || {}; return { b: String(b.name || "").replace(/\s+/g, " ").trim(), p: String(b.contactName || "").replace(/\s+/g, " ").trim() }; }
  function ok2(r) { var n = names(r); return n.b.length >= 2 && n.p.length >= 2; }

  /* ---- server ---- */
  function body(r, m) {
    var o = JSON.parse(JSON.stringify(r)); if (m) { o.business.name = m.b; o.business.contactName = m.p; }
    return o;
  }
  function push(r, first) {
    var m = sidOf(r.id), n = names(r), o = body(r, m);
    return PK.save({ id: m ? m.sid : undefined, business: m ? m.b : n.b, proprietor: m ? m.p : n.p, title: (r.meta && r.meta.title) || n.b, data: JSON.stringify(o), base_version: m ? m.ver : undefined }).then(function (x) {
      MAP[r.id] = { sid: x.report.id, ver: x.report.version, b: x.report.business, p: x.report.proprietor, status: x.report.status, downloads: x.report.downloads }; saveMap(); return MAP[r.id];
    });
  }
  function pushSoon(r) { var m = sidOf(r.id); if (!m || PK.pref("autosave") === false) return; clearTimeout(PT[r.id]); PT[r.id] = setTimeout(function () { push(r).catch(function (e) { if (e && e.code === "RP-REP-005") say("This report was changed somewhere else. Reload the page to get the latest version."); }); }, 2500); }
  function syncDown() {
    loadMap();
    return PK.list().then(function (rs) {
      var rev = {}; Object.keys(MAP).forEach(function (k) { rev[MAP[k].sid] = k; });
      return Promise.all(rs.map(function (r) {
        var lid = rev[r.id], m = lid ? MAP[lid] : null;
        if (m) { m.status = r.status; m.downloads = r.downloads; if (Number(r.version) <= Number(m.ver)) return null; }
        return PK.get(r.id).then(function (x) {
          var o = JSON.parse(x.data); o.ownerEmail = EMAIL; o.business = o.business || {}; o.business.name = x.report.business; o.business.contactName = x.report.proprietor;
          return dbPut(o).then(function () { MAP[o.id] = { sid: r.id, ver: x.report.version, b: x.report.business, p: x.report.proprietor, status: r.status, downloads: r.downloads }; });
        });
      })).then(saveMap);
    });
  }

  /* ---- hooks the app calls ---- */
  var PRX = {
    put: function (r) { if (!r || r.ownerEmail !== EMAIL) return; SEEN[r.id] = 1; pushSoon(r); },
    locked: function (id) { return !!sidOf(id); },
    say: say,
    del: function (id) {
      var m = sidOf(id); if (!m) return Promise.resolve(true);
      if (m.status === "PAID") { say("A paid report cannot be deleted because it is part of the payment record."); return Promise.resolve(false); }
      return PK.del(m.sid).then(function () { delete MAP[id]; saveMap(); return true; }, function (e) { say(e.message + " [" + e.code + "]"); return false; });
    },
    dl: function (r, kind, fn) {
      if (isSample(r)) { PK.event("preview", "sample " + kind); fn(); return Promise.resolve(); }
      if (!ok2(r)) { say("Enter the business name and the proprietor name (Step 1) before you download."); return Promise.resolve(); }
      var m = sidOf(r.id), first = m ? Promise.resolve(true) : confirmLock(r);
      return first.then(function (go) {
        if (!go) return;
        return push(r).then(function (mm) { return PK.download({ id: mm.sid, business: mm.b, proprietor: mm.p, title: r.meta && r.meta.title }, kind); }).then(function (x) {
          var mm = sidOf(r.id); if (mm) { mm.status = "PAID"; mm.downloads = x.downloads; saveMap(); } fn();
        }, function (e) { if (e && e.code !== "RP-PAY-CANCEL") say((e.message || "The download could not be started.") + (e.code ? " [" + e.code + "]" : "")); });
      });
    }
  };
  /* parts of the report that stay hidden until the report is paid for (the service decides what is paid) */
  function isSample(r) { return !!(r && r.business && r.business.contactName === "Sample Promoter"); }
  var HID = { "ch-finance": 1, "ch-loan": 1, "ch-depreciation": 1, "ch-profit": 1, "ch-dscr": 1, "ch-ratios": 1, "ch-sensitivity": 1, "ch-assumptions": 1, "ch-conclusion": 1, "ch-annexures": 1 }, VIEW = null;
  PRX.view = function (r) { VIEW = r; };
  PRX.hidden = function (ch) { if (!HID[ch] || !VIEW) return false; var m = sidOf(VIEW.id); return !(m && m.status === "PAID") && !isSample(VIEW); };
  PRX.price = function () { return PK.price().total; };
  PRX.unlock = function () { if (!VIEW) return; var r = VIEW; if (!ok2(r)) { say("Enter the business name and the proprietor name (Step 1) first."); return; }
    (sidOf(r.id) ? Promise.resolve(true) : confirmLock(r)).then(function (go) { if (!go) return; return push(r).then(function (m) { return PK.pay({ id: m.sid, business: m.b, proprietor: m.p, title: r.meta && r.meta.title }); }).then(function (x) { var m = sidOf(r.id); if (m) { m.status = "PAID"; saveMap(); } if (PRX.rerender) PRX.rerender(); }, function (e) { if (e && e.code !== "RP-PAY-CANCEL") say((e.message || "Payment could not be started.") + (e.code ? " [" + e.code + "]" : "")); }); }); };
  PRX.out = function () { return PK.beforeSignOut(); };
  PK.hooks.saveNow = function () { return dbAll().then(function (rs) { return Promise.all(rs.filter(function (r) { return sidOf(r.id) && ok2(r); }).map(function (r) { return push(r); })); }); };
  PK.hooks.backup = function () { if (window.PRXB) window.PRXB(); else say("Open the My reports page to download a backup."); };
  PK.hooks.restore = function () { var b = [].filter.call(document.querySelectorAll("button"), function (x) { return /^Restore backup$/.test(x.textContent.trim()); })[0]; if (b) b.click(); else say("Go to My reports and press Restore backup."); };
  window.PRX = PRX;

  function confirmLock(r) {
    return new Promise(function (res) {
      var n = names(r), box = G.modal("Save this report to your account", h("div")), el = box.querySelector(".tg-mb") || box;
      el.innerHTML = "";
      el.appendChild(h("p", null, "Business name: ", h("b", { text: n.b })));
      el.appendChild(h("p", null, "Proprietor name: ", h("b", { text: n.p })));
      el.appendChild(h("p", { class: "tp-note", text: "These two names are locked once the report is saved to your account. They cannot be edited later. For a different business, create a new report." }));
      var yes = G.btn("Save and lock the names", function () { G.closeDlg(); res(true); }, "primary"), no = G.btn("Go back and check", function () { G.closeDlg(); res(false); });
      el.appendChild(h("div", { class: "tg-row" }, yes, no));
    });
  }

  /* keep the two name fields read-only on screen as soon as a report is locked (the app also does it on its next render) */
  var LT = 0;
  function lockDom() {
    var vals = {}; Object.keys(MAP).forEach(function (k) { vals[MAP[k].b] = 1; vals[MAP[k].p] = 1; });
    [].forEach.call(document.querySelectorAll("label.field"), function (l) {
      var t = (l.querySelector(".flabel") || {}).textContent || ""; if (!/^(Proposed business name|Proprietor name)/.test(t)) return;
      var i = l.querySelector("input"); if (i && vals[i.value] && !i.readOnly) { i.readOnly = true; i.setAttribute("aria-readonly", "true"); i.style.background = "#EEF2F6"; i.style.cursor = "not-allowed"; i.title = "Locked after the report was saved"; }
    });
  }
  new MutationObserver(function () { clearTimeout(LT); LT = setTimeout(lockDom, 150); }).observe(document.documentElement, { childList: true, subtree: true });

  /* ---- floating account bar ---- */
  function bar() {
    if (document.getElementById("prx-bar")) return;
    var b = h("div", { id: "prx-bar", class: "tg-bar noprint" }, h("span", { class: "tg-mut", text: "Rs " + PK.price().total + " per report" }),
      G.btn("My account", function () { PK.openAccount(function () { location.reload(); }); }, "small"),
      G.btn("Save now", function () { PK.hooks.saveNow().then(function () { G.toast("Saved to your account.", "ok"); }, function (e) { say(e.message + " [" + e.code + "]"); }); }, "small"), G.btn("Backup and saving", function () { PK.openSettings(); }, "small"), G.btn("Save reports to my account", saveDialog, "small"));
    document.body.appendChild(b);
  }
  function saveDialog() {
    dbAll().then(function (rs) {
      var box = G.modal("Your reports", h("div"), true), el = box.querySelector(".tg-mb") || box; el.innerHTML = "";
      var t = h("table", { class: "tp-tbl" }, h("thead", null, h("tr", null, ["Business", "Proprietor", "Status", ""].map(function (x) { return h("th", { text: x }); })))), tb = h("tbody");
      rs.forEach(function (r) {
        var n = names(r), m = sidOf(r.id), st = m ? (m.status === "PAID" ? "Paid, locked" : "Saved, locked") : "Only on this device";
        var act = h("td");
        if (!m && ok2(r)) act.appendChild(G.btn("Save and lock", function () { confirmLock(r).then(function (go) { if (go) push(r).then(function () { G.toast("Saved to your account.", "ok"); saveDialog(); }, function (e) { say(e.message + " [" + e.code + "]"); }); }); }, "small"));
        else if (!m) act.appendChild(h("small", { class: "tg-mut", text: "Enter both names first" }));
        tb.appendChild(h("tr", null, h("td", { text: n.b || "(no name yet)" }), h("td", { text: n.p }), h("td", { text: st }), act));
      });
      if (!rs.length) tb.appendChild(h("tr", null, h("td", { colspan: "4", text: "No reports yet." })));
      t.appendChild(tb); el.appendChild(t);
      el.appendChild(h("p", { class: "tg-small tg-mut", text: "A report saved to your account can be opened on any device after you sign in. Its business and proprietor names are locked." }));
    });
  }

  /* ---- start ---- */
  function startApp() {
    if (loaded) return; loaded = true;
    try { sessionStorage.setItem("prg.session", JSON.stringify({ token: "local", email: EMAIL, name: (G.account() || {}).name, isAdmin: false, expiresAt: Date.now() + 12 * 3600 * 1000 })); } catch (e) {}
    var s = document.createElement("script"); s.src = "app.js?v=2.0.0"; document.body.appendChild(s); setTimeout(bar, 800);
  }
  function begin() {
    var a = G.account(); if (!a) return;
    if (loaded && EMAIL && EMAIL !== a.email) { location.reload(); return; }
    EMAIL = a.email; PK.event("session_start", "Project Report Generator 2.0.0"); PK.event("app_open", "2.0.0");
    syncDown().then(startApp, function (e) { say("Could not load your saved reports. " + (e.message || "") + (e.code ? " [" + e.code + "]" : "")); startApp(); });
  }
  document.addEventListener("tg-auth", function (e) {
    if (e.detail.state === "in") { if (loaded) location.reload(); else begin(); }
    else { try { sessionStorage.removeItem("prg.session"); } catch (x) {} if (loaded) location.reload(); }
  });
  window.addEventListener("beforeunload", function () { PK.flush(); });
})();
