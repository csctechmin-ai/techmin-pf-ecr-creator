/* Techmin workspace: several records (establishments, employees, clients ...) in one tool.
   The tool keeps its own saving, backup and audit log. This module only manages the list of records
   and the bar to switch between them. The whole list travels inside the tool's own save file and backup
   (TWS.export() / TWS.import()), so one backup holds every record.
   Version 1.0.0 */
(function () {
  "use strict";
  var NOTICE = "Your data stays on your computer or in this browser. Keeping backups is your responsibility. Techmin is not responsible for any loss of data.";
  var MAX = 200, cfg = null, recs = [], cur = null, root = null, lastName = "", timer = null;

  function uid() { return "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function toast(t) { try { if (cfg && cfg.toast) cfg.toast(t); } catch (e) {} }
  function log(c, a, d) { try { if (cfg && cfg.log) cfg.log(c, a, d || ""); } catch (e) {} }
  function noun() { return cfg.noun || "record"; }
  function Noun() { var n = noun(); return n.charAt(0).toUpperCase() + n.slice(1); }
  function find(id) { for (var i = 0; i < recs.length; i++) if (recs[i].id === id) return recs[i]; return null; }
  function ensure() { if (!recs.length) { var r = { id: uid(), name: Noun() + " 1", auto: true, state: null }; recs.push(r); cur = r.id; } if (!find(cur)) cur = recs[0].id; }
  function changed() { try { if (cfg.onChange) cfg.onChange(); } catch (e) {} render(); }
  function uniqueName(base) {
    var names = recs.map(function (r) { return r.name.toLowerCase(); }), n = base, i = 2;
    while (names.indexOf(n.toLowerCase()) >= 0) n = base + " (" + (i++) + ")";
    return n;
  }
  function currentName() { try { return String(cfg.nameOf(cfg.getState()) || "").trim().slice(0, 80); } catch (e) { return ""; } }

  /* the current record's state lives in the tool; the others are kept here */
  function snapshotCurrent() { var r = find(cur); if (r) { try { r.state = clone(cfg.getState()); } catch (e) {} } }
  function exportAll() {
    ensure(); snapshotCurrent();
    return { v: 1, cur: cur, records: recs.map(function (r) { return { id: r.id, name: r.name, auto: !!r.auto, state: r.state }; }) };
  }
  function importAll(ws) {
    if (!ws || !Array.isArray(ws.records) || !ws.records.length) { recs = []; cur = null; ensure(); render(); return; }
    recs = ws.records.slice(0, MAX).filter(function (r) { return r && typeof r === "object"; }).map(function (r) {
      return { id: String(r.id || uid()).slice(0, 40), name: String(r.name || Noun()).slice(0, 80), auto: !!r.auto, state: r.state && typeof r.state === "object" ? r.state : null };
    });
    cur = String(ws.cur || "");
    ensure(); render();
  }

  function switchTo(id) {
    if (id === cur || !find(id)) return;
    snapshotCurrent();
    var from = find(cur), to = find(id);
    cur = id;
    try { cfg.setState(to.state ? clone(to.state) : cfg.blank()); } catch (e) { toast("[WS-E101] Could not open that " + noun()); cur = from.id; render(); return; }
    log("Records", Noun() + " opened", to.name);
    changed();
  }
  function ask(title, label, value, ok, cb) {
    var m = document.createElement("div"); m.className = "tws-modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = '<div class="tws-box"><h2>' + esc(title) + '</h2><label>' + esc(label) + '<input type="text" maxlength="80" value="' + esc(value) + '"></label><div class="tws-act"><button type="button" class="tws-b" data-x="c">Cancel</button><button type="button" class="tws-b pri" data-x="o">' + esc(ok) + '</button></div></div>';
    document.body.appendChild(m);
    var inp = m.querySelector("input"), prev = document.activeElement;
    function close() { m.remove(); if (prev && prev.focus) prev.focus(); }
    function go() { var v = inp.value.trim(); if (!v) { inp.focus(); return; } close(); cb(v); }
    m.querySelector('[data-x="c"]').onclick = close; m.querySelector('[data-x="o"]').onclick = go;
    m.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); if (e.key === "Enter") go(); });
    inp.focus(); inp.select();
  }
  function add() {
    if (recs.length >= MAX) { toast("[WS-E102] The limit is " + MAX + " " + cfg.nouns); return; }
    ask("New " + noun(), Noun() + " name", uniqueName(Noun() + " " + (recs.length + 1)), "Create", function (v) {
      snapshotCurrent();
      var r = { id: uid(), name: uniqueName(v), auto: false, state: null };
      recs.push(r); cur = r.id;
      try { cfg.setState(cfg.blank()); } catch (e) {}
      log("Records", Noun() + " created", r.name);
      changed();
    });
  }
  function rename() {
    var r = find(cur); if (!r) return;
    ask("Rename " + noun(), Noun() + " name", r.name, "Save", function (v) {
      var old = r.name; if (v !== old) r.name = uniqueName(v); r.auto = false;
      log("Records", Noun() + " renamed", old + " to " + r.name); changed();
    });
  }
  function dup() {
    if (recs.length >= MAX) { toast("[WS-E102] The limit is " + MAX + " " + cfg.nouns); return; }
    snapshotCurrent();
    var r0 = find(cur), r = { id: uid(), name: uniqueName(r0.name + " (copy)"), auto: false, state: r0.state ? clone(r0.state) : null };
    recs.push(r); cur = r.id;
    try { cfg.setState(r.state ? clone(r.state) : cfg.blank()); } catch (e) {}
    log("Records", Noun() + " duplicated", r0.name + " to " + r.name); changed();
  }
  function del() {
    var r = find(cur); if (!r) return;
    var last = recs.length === 1;
    if (!confirm((last ? "This is the only " + noun() + ". Its data will be cleared and it will stay as an empty " + noun() + "." : "Delete " + noun() + " \"" + r.name + "\" and all its data from this tool?") + "\n\nThis cannot be undone. Download a backup first if you may need it.")) return;
    if (last) { r.state = null; r.auto = true; r.name = Noun() + " 1"; try { cfg.setState(cfg.blank()); } catch (e) {} log("Records", Noun() + " cleared", ""); }
    else {
      var i = recs.indexOf(r); recs.splice(i, 1); var n = recs[Math.min(i, recs.length - 1)]; cur = n.id;
      try { cfg.setState(n.state ? clone(n.state) : cfg.blank()); } catch (e) {}
      log("Records", Noun() + " deleted", r.name);
    }
    changed();
  }
  function download(name, text) {
    var b = new Blob([text], { type: "application/json" }), a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function safe(s) { return String(s).replace(/[^A-Za-z0-9._-]+/g, "_").slice(0, 60) || "record"; }
  function downloadOne() {
    snapshotCurrent(); var r = find(cur);
    download("Techmin_" + safe(cfg.id) + "_" + safe(r.name) + "_" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify({ app: cfg.app, kind: "record", name: r.name, savedAt: new Date().toISOString(), state: r.state }, null, 1));
    log("Backup", Noun() + " backup downloaded", r.name);
  }
  function importOne(file) {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) { toast("[WS-E103] That file is too large (limit 25 MB)"); return; }
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var o = JSON.parse(String(fr.result));
        if (!o || o.app !== cfg.app || o.kind !== "record" || !o.state || typeof o.state !== "object") throw 0;
        if (recs.length >= MAX) { toast("[WS-E102] The limit is " + MAX + " " + cfg.nouns); return; }
        snapshotCurrent();
        var r = { id: uid(), name: uniqueName(String(o.name || Noun()).slice(0, 80)), auto: false, state: o.state };
        recs.push(r); cur = r.id; cfg.setState(clone(r.state));
        log("Records", Noun() + " imported from file", r.name); changed();
      } catch (e) { toast("[WS-E104] That is not a backup of a single " + noun() + " from this tool. To restore everything, use Upload backup on the Data and backup tab."); }
    };
    fr.readAsText(file);
  }

  function render() {
    if (!root) return;
    ensure();
    var r = find(cur), sel = root.querySelector("select");
    var opts = recs.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === cur ? " selected" : "") + ">" + esc(x.name) + "</option>"; }).join("");
    if (sel && sel.getAttribute("data-sig") === opts) { root.querySelector(".tws-n").textContent = recs.length + " " + (recs.length === 1 ? noun() : cfg.nouns); return; }
    root.innerHTML =
      '<div class="tws-row"><label class="tws-l">' + esc(Noun()) + '<select aria-label="Choose ' + esc(noun()) + '" data-sig="' + esc(opts) + '">' + opts + '</select></label>' +
      '<button type="button" class="tws-b pri" data-a="add">New ' + esc(noun()) + '</button>' +
      '<button type="button" class="tws-b" data-a="rename">Rename</button>' +
      '<button type="button" class="tws-b" data-a="dup">Duplicate</button>' +
      '<button type="button" class="tws-b" data-a="one">Download this ' + esc(noun()) + '</button>' +
      '<label class="tws-b tws-file">Import one<input type="file" accept=".json,application/json" hidden></label>' +
      '<button type="button" class="tws-b bad" data-a="del">Delete</button>' +
      '<span class="tws-n">' + recs.length + " " + (recs.length === 1 ? esc(noun()) : esc(cfg.nouns)) + '</span></div>' +
      '<p class="tws-note">' + esc(NOTICE) + '</p>';
    root.querySelector("select").addEventListener("change", function (e) { switchTo(e.target.value); });
    root.querySelector('input[type="file"]').addEventListener("change", function (e) { importOne(e.target.files[0]); e.target.value = ""; });
    var map = { add: add, rename: rename, dup: dup, one: downloadOne, del: del };
    Array.prototype.forEach.call(root.querySelectorAll("[data-a]"), function (b) { b.addEventListener("click", map[b.getAttribute("data-a")]); });
  }

  /* the establishment name typed in the tool becomes the record name until the user renames it */
  function watchName() {
    var r = find(cur); if (!r || !r.auto) return;
    var n = currentName();
    if (n && n !== r.name && n !== lastName) {
      lastName = n; r.name = uniqueName(n); render(); try { if (cfg.onChange) cfg.onChange(); } catch (e) {}
    }
  }

  var css = ".tws{margin:12px 0;padding:12px 14px;border:1px solid var(--line,#d7dde5);border-radius:10px;background:var(--panel,var(--card,#fff))}" +
    ".tws-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.tws-l{display:flex;gap:8px;align-items:center;font-weight:600;font-size:14px}" +
    ".tws-l select{min-width:200px;max-width:320px;padding:8px 10px;border:1px solid var(--line,#c5ccd6);border-radius:8px;background:var(--bg,#fff);color:inherit;font:inherit;font-weight:500}" +
    ".tws-b{padding:8px 12px;border:1px solid var(--line,#c5ccd6);border-radius:8px;background:var(--bg,#fff);color:inherit;font:inherit;font-size:13.5px;cursor:pointer}" +
    ".tws-b.pri{background:var(--pri,#0b5cab);border-color:var(--pri,#0b5cab);color:#fff}.tws-b.bad{color:#b3261e;border-color:#e3b1ad}" +
    ".tws-b:focus-visible,.tws-l select:focus-visible{outline:2px solid var(--pri,#0b5cab);outline-offset:2px}" +
    ".tws-n{margin-left:auto;font-size:13px;opacity:.75}.tws-note{margin:8px 0 0;font-size:12.5px;opacity:.8}" +
    ".tws-modal{position:fixed;inset:0;background:rgba(10,20,35,.5);display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px}" +
    ".tws-box{background:var(--panel,#fff);color:var(--ink,#16202c);border-radius:12px;padding:20px;max-width:420px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.3)}" +
    ".tws-box h2{margin:0 0 12px;font-size:18px}.tws-box label{display:block;font-size:14px;font-weight:600}" +
    ".tws-box input{display:block;width:100%;margin-top:6px;padding:9px 10px;border:1px solid var(--line,#c5ccd6);border-radius:8px;font:inherit;background:var(--bg,#fff);color:inherit;box-sizing:border-box}" +
    ".tws-act{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}" +
    "@media(max-width:640px){.tws-n{margin-left:0;width:100%}.tws-l{width:100%}.tws-l select{flex:1;max-width:none}}";

  window.TWS = {
    NOTICE: NOTICE,
    init: function (c) {
      cfg = c; cfg.nouns = cfg.nouns || cfg.noun + "s"; cfg.app = cfg.app || cfg.id;
      var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
      root = document.createElement("div"); root.className = "tws"; root.setAttribute("role", "region"); root.setAttribute("aria-label", Noun() + " list");
      var m = typeof cfg.mount === "string" ? document.querySelector(cfg.mount) : cfg.mount;
      if (m) m.parentNode.insertBefore(root, m); else document.body.insertBefore(root, document.body.firstChild);
      ensure(); render();
      timer = setInterval(function () { if (!document.hidden) watchName(); }, 1500);
    },
    export: exportAll, import: importAll, render: render, current: function () { return cur; }, count: function () { return recs.length; },
    names: function () { return recs.map(function (r) { return r.name; }); }
  };
})();
