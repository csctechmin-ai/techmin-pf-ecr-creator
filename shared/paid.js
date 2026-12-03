/* Techmin paid-report kit. Works with shared/gate.js (sign-in) and the Techmin service.
   Gives a tool: saved reports (list, create, open, edit, delete), the price and payment dialog (Razorpay),
   download gating with a counted, signed download pass, an activity log, and "My account".
   Prices and the paid/unpaid state are decided by the service; this file only shows them. */
(function () {
  "use strict";
  var G = window.TGATE; if (!G || !G.tool || !G.tool.paid) return;
  var h = G.h, btn = G.btn, busy = G.busy, toast = G.toast, T = G.tool, PRICE = { base: T.paid.price, gst: T.paid.gst, total: T.paid.total, round_off: Math.round((T.paid.total - T.paid.price - T.paid.gst) * 100) / 100 };
  var VER = T.v, queue = [], timer = 0, cache = { reports: null };
  function rs(n) { return "Rs " + Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function dt(s) { if (!s) return ""; var d = new Date(s); return isNaN(d) ? "" : d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
  function agent() { return (navigator.userAgent || "").slice(0, 140); }
  function api(a, b) { return G.api(a, Object.assign({ ver: VER, agent: agent() }, b || {})); }

  /* ---------- activity events (batched) ---------- */
  function event(e, d) { queue.push({ e: e, d: String(d || "").slice(0, 200), t: Date.now() }); if (queue.length >= 20) flush(); else if (!timer) timer = setTimeout(flush, 4000); }
  function flush() {
    clearTimeout(timer); timer = 0; if (!queue.length || !G.account()) return;
    var batch = queue.splice(0, 50);
    api("report.events", { events: batch }).catch(function () { if (queue.length < 100) queue = batch.concat(queue); });
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(); });
  window.addEventListener("pagehide", flush);

  /* ---------- reports on the server ---------- */
  function list() { return api("report.list").then(function (r) { cache.reports = r.reports; if (r.price) PRICE = r.price; return r.reports; }); }
  /* show the last known list at once, then refresh it (the service can take several seconds) */
  function listFast() { return { then: function (ok, bad) { if (cache.reports) { try { ok(cache.reports); } catch (e) { /* ignore */ } } return list().then(ok, bad); } }; }
  function get(id) { return api("report.get", { id: id }); }
  function save(rep) { return api("report.save", rep); }
  function del(id) { return api("report.delete", { id: id }); }
  function auditLog() { return api("report.audit", { limit: 150 }); }

  /* ---------- payment ---------- */
  function loadCheckout() {
    return new Promise(function (ok, no) {
      if (window.Razorpay) return ok();
      var s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.async = true;
      s.onload = ok; s.onerror = function () { no({ code: "RP-PAY-020", message: "The payment window could not be loaded. Check your connection, or any blocker, and try again." }); };
      document.head.appendChild(s);
    });
  }
  function pay(rep) {
    return new Promise(function (resolve, reject) {
      var box = G.modal("Pay for this report", h("div")), inner = box.querySelector(".tg-mb") || box, go, cancelled = true;
      inner.innerHTML = "";
      inner.appendChild(h("p", null, "Report: ", h("b", { text: rep.business || rep.title }), " (", rep.proprietor || "", ")"));
      inner.appendChild(h("div", { class: "tp-pay" }, h("div", null, h("span", { text: "Report charge" }), h("span", { text: rs(PRICE.base) })), h("div", null, h("span", { text: "GST at " + (PRICE.gst_percent || 18) + "%" }), h("span", { text: rs(PRICE.gst) })), h("div", null, h("span", { text: "Rounded to the nearest rupee" }), h("span", { text: rs(PRICE.round_off) })), h("div", { class: "t" }, h("span", { text: "You pay" }), h("span", { text: rs(PRICE.total) }))));
      inner.appendChild(h("p", { class: "tp-note", text: "One payment unlocks every download of this report, including after you edit it. You get a payment receipt by e-mail. Payments are handled by Razorpay; Techmin never sees your card or bank details." }));
      var msg = h("div", { class: "tg-ferr" });
      go = btn("Pay " + rs(PRICE.total).replace(".00", ""), function () {
        busy(go, true); msg.textContent = ""; event("payment_started", rep.id);
        var order;
        api("report.order", { id: rep.id }).then(function (o) { order = o; return loadCheckout(); }).then(function () {
          var rz = new window.Razorpay({
            key: order.key_id, amount: order.amount, currency: order.currency, order_id: order.order_id, name: "Techmin HR Solutions", description: order.description,
            prefill: { name: order.name, email: order.email, contact: order.contact }, theme: { color: "#0B7A8A" },
            handler: function (r) {
              cancelled = false; msg.textContent = "Confirming your payment...";
              api("report.pay_confirm", { id: rep.id, order_id: r.razorpay_order_id, payment_id: r.razorpay_payment_id, signature: r.razorpay_signature }).then(function (c) { G.closeDlg(); toast("Payment received. Receipt " + (c.receipt_no || "") + " was e-mailed to you.", "ok"); resolve(c.report); }, function (e) { busy(go, false); msg.textContent = e.message + " [" + e.code + "]"; });
            },
            modal: { ondismiss: function () { if (cancelled) { busy(go, false); event("payment_cancelled", rep.id); } } }
          });
          rz.on("payment.failed", function (r) { msg.textContent = (r.error && r.error.description) || "The payment failed. You were not charged, or the amount will be returned by your bank."; busy(go, false); });
          rz.open();
        }).catch(function (e) { busy(go, false); msg.textContent = (e.message || "Payment could not be started.") + (e.code ? " [" + e.code + "]" : ""); });
      }, "primary big");
      inner.appendChild(msg);
      inner.appendChild(h("div", { class: "tg-row" }, go, btn("Not now", function () { G.closeDlg(); reject({ code: "RP-PAY-CANCEL", message: "Payment cancelled." }); })));
    });
  }

  /* ---------- download: the one function a tool calls before it gives a file ---------- */
  function download(rep, kind) {
    function ask() { return api("report.download", { id: rep.id, kind: kind }); }
    return ask().catch(function (e) {
      if (e && e.code === "RP-PAY-010") return pay(rep).then(ask);
      throw e;
    });
  }

  /* ---------- My account ---------- */
  function openAccount(onOpen) {
    var body = h("div"), tabs = [["Reports", rep], ["Payments", payv], ["Activity", act], ["Account", acc]], cur = 0;
    var box = G.modal("My account", body, true);
    function show(i) { cur = i; body.innerHTML = ""; body.appendChild(h("div", { class: "tg-tabs" }, tabs.map(function (t, k) { return h("button", { type: "button", class: "tg-tab" + (k === i ? " on" : ""), text: t[0], onclick: function () { show(k); } }); }))); var pane = h("div", null, h("p", { class: "tg-mut", text: "Loading... the service can take up to 20 seconds when it has been idle." })); body.appendChild(pane); tabs[i][1](pane); }
    function rep(pane) {
      listFast().then(function (rs_) {
        pane.innerHTML = "";
        if (!rs_.length) return pane.appendChild(h("p", { text: "You have no saved reports yet. Close this window and create one." }));
        var t = h("table", { class: "tp-tbl" }, h("thead", null, h("tr", null, ["Report", "Status", "Changed", "Downloads", ""].map(function (x) { return h("th", { text: x }); }))));
        var tb = h("tbody"); rs_.forEach(function (r) {
          tb.appendChild(h("tr", null, h("td", null, h("b", { text: r.business }), h("br"), h("small", { class: "tg-mut", text: r.proprietor })), h("td", null, h("span", { class: "tp-pill " + (r.status === "PAID" ? "ok" : "dr"), text: r.status === "PAID" ? "Paid" : "Draft" })), h("td", { text: dt(r.updated) }), h("td", { text: String(r.downloads) }),
            h("td", null, btn("Open", function () { G.closeDlg(); if (onOpen) onOpen(r); }, "small"), " ", r.status === "PAID" ? "" : btn("Delete", function () { if (!confirm("Delete the unpaid report for " + r.business + "? This cannot be undone.")) return; del(r.id).then(function () { toast("Deleted.", "ok"); show(0); if (window.TPK && TPK.onDeleted) TPK.onDeleted(r.id); }, G.fail); }, "small"))));
        }); t.appendChild(tb); pane.appendChild(t);
      }, function (e) { pane.innerHTML = ""; pane.appendChild(h("p", { class: "tg-ferr", text: e.message })); });
    }
    function payv(pane) {
      listFast().then(function (rs_) {
        pane.innerHTML = ""; var p = rs_.filter(function (r) { return r.status === "PAID"; });
        if (!p.length) return pane.appendChild(h("p", { text: "No payments yet. You pay " + rs(PRICE.total).replace(".00", "") + " (with GST) when you download a report." }));
        var t = h("table", { class: "tp-tbl" }, h("thead", null, h("tr", null, ["Receipt", "Date", "Report", "Amount"].map(function (x) { return h("th", { text: x }); }))));
        var tb = h("tbody"); p.forEach(function (r) { tb.appendChild(h("tr", null, h("td", { text: r.receipt_no || "" }), h("td", { text: dt(r.paid_on) }), h("td", { text: r.business }), h("td", { class: "r", text: rs(PRICE.total) }))); }); t.appendChild(tb); pane.appendChild(t);
        pane.appendChild(h("p", { class: "tg-small tg-mut", text: "Receipts were e-mailed to you. They are payment receipts, not GST tax invoices." }));
      }, function (e) { pane.innerHTML = ""; pane.appendChild(h("p", { class: "tg-ferr", text: e.message })); });
    }
    function act(pane) {
      auditLog().then(function (r) {
        pane.innerHTML = ""; if (!r.rows.length) return pane.appendChild(h("p", { text: "No activity yet." }));
        var t = h("table", { class: "tp-tbl" }, h("thead", null, h("tr", null, ["When", "Activity", "Detail"].map(function (x) { return h("th", { text: x }); })))), tb = h("tbody");
        r.rows.forEach(function (x) { tb.appendChild(h("tr", null, h("td", { text: dt(x.time) }), h("td", { text: String(x.event).replace(/_/g, " ") }), h("td", { text: x.detail }))); }); t.appendChild(tb); pane.appendChild(t);
        pane.appendChild(h("p", { class: "tg-small tg-mut", text: "Showing your latest " + r.rows.length + " of " + r.total + " recorded activities." }));
      }, function (e) { pane.innerHTML = ""; pane.appendChild(h("p", { class: "tg-ferr", text: e.message })); });
    }
    function acc(pane) {
      var a = G.account() || {}; pane.innerHTML = "";
      pane.appendChild(h("table", { class: "tp-tbl" }, h("tbody", null, [["Name", a.name], ["E-mail", a.email], ["Firm", a.firm], ["Mobile", a.mobile], ["GSTIN", a.gstin || "-"]].map(function (r) { return h("tr", null, h("th", { text: r[0] }), h("td", { text: r[1] || "" })); }))));
      pane.appendChild(h("div", { class: "tg-row" }, btn("Terms", function () { G.docs("terms"); }, "small"), btn("Payment and refund", function () { G.docs("refund"); }, "small"), btn("Privacy", function () { G.docs("privacy"); }, "small"), btn("Support", function () { G.docs("support"); }, "small"), btn("Sign out", function () { G.closeDlg(); G.signOut(); }, "small")));
    }
    show(0);
  }

  /* ---------- saving and backup: the user decides ---------- */
  var hooks = {}, BT = 0, PD = { autosave: true, backup: "off" };
  function pkey() { return "tp:prefs:" + G.product + ":" + ((G.account() || {}).email || ""); }
  function prefs() { try { return Object.assign({}, PD, JSON.parse(localStorage.getItem(pkey()) || "{}")); } catch (e) { return Object.assign({}, PD); } }
  function bkTimer() { clearInterval(BT); BT = 0; var b = prefs().backup; if (b === "15" || b === "30") BT = setInterval(function () { if (document.visibilityState === "visible" && hooks.backup) { try { hooks.backup(true); } catch (e) {} } }, Number(b) * 60000); }
  function setPref(k, v) { var p = prefs(); p[k] = v; try { localStorage.setItem(pkey(), JSON.stringify(p)); } catch (e) {} bkTimer(); event("settings_change", k + "=" + v); }
  function beforeSignOut() { return prefs().backup === "exit" && hooks.backup ? Promise.resolve().then(function () { return hooks.backup(true); }).catch(function () {}) : Promise.resolve(); }
  function openSettings() {
    var p = prefs(), body = h("div"), box = G.modal("Saving and backup", body), el = box.querySelector(".tg-mb") || box; el.innerHTML = "";
    var auto = h("input", { type: "checkbox", id: "ps_auto" }); auto.checked = !!p.autosave; auto.onchange = function () { setPref("autosave", auto.checked); };
    var sel = h("select", { id: "ps_bk" }, [["off", "Do not make backup files automatically"], ["exit", "Download a backup file when I sign out"], ["15", "Download a backup file every 15 minutes while I work"], ["30", "Download a backup file every 30 minutes while I work"]].map(function (o) { return h("option", { value: o[0], text: o[1] }); }));
    sel.value = p.backup; sel.onchange = function () { setPref("backup", sel.value); };
    el.appendChild(h("p", { class: "tp-note", text: "Keeping a backup of your work is your responsibility. You decide here how your work is saved and backed up. Backup files are JSON files that you can restore later." }));
    el.appendChild(h("div", { class: "tg-fld tg-chk" }, h("label", null, auto, h("span", null, h("b", { text: "Auto-save to my account" }), " Save changes to your account a few seconds after you stop typing. If you switch this off, press Save now to save."))));
    el.appendChild(h("div", { class: "tg-fld" }, h("label", { for: "ps_bk", text: "Automatic backup file" }), sel));
    var row = h("div", { class: "tg-row" });
    row.appendChild(btn("Save now", function () { if (hooks.saveNow) Promise.resolve(hooks.saveNow()).then(function () { toast("Saved to your account.", "ok"); }, G.fail); }, "primary"));
    row.appendChild(btn("Download a backup now (JSON)", function () { if (hooks.backup) hooks.backup(false); }));
    row.appendChild(btn("Restore from a backup file", function () { G.closeDlg(); if (hooks.restore) hooks.restore(); }));
    el.appendChild(row);
    el.appendChild(h("p", { class: "tg-small tg-mut", text: "Restoring adds the reports in the file to your list. Reports saved to your account are kept safely there, but a backup file on your own device protects you if you ever lose access." }));
  }
  document.addEventListener("tg-auth", function (e) { if (e.detail.state === "in") bkTimer(); else clearInterval(BT); });
  bkTimer();

  window.TPK = { hooks: hooks, pref: function (k) { return prefs()[k]; }, setPref: setPref, openSettings: openSettings, beforeSignOut: beforeSignOut, price: function () { return PRICE; }, event: event, flush: flush, list: list, get: get, save: save, del: del, pay: pay, download: download, openAccount: openAccount, rs: rs, dt: dt, onDeleted: null };
})();
