/* Techmin workspace: several records (establishments, employees, clients ...) in one tool.
   The tool keeps its own saving, backup and audit log. This module only manages the list of records
   and the bar to switch between them. The whole list travels inside the tool's own save file and backup
   (TWS.export() / TWS.import()), so one backup holds every record.
   Version 2.0.0: adds a stand-alone mode (own:false) with its own saving, folder choice, backup, restore and audit log. */
(function () {
  "use strict";
  var NOTICE = "Your data stays on your computer or in this browser. Keeping backups is your responsibility. Techmin is not responsible for any loss of data.";
  var MAX = 200, cfg = null, recs = [], cur = null, root = null, lastName = "", timer = null;

  function uid() { return "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function toast(t) { try { if (cfg && cfg.toast) cfg.toast(t); } catch (e) {} }
  function log(c, a, d) { try { if (S.on) alog(c, a, d || ""); else if (cfg && cfg.log) cfg.log(c, a, d || ""); } catch (e) {} }
  function noun() { return cfg.noun || "record"; }
  function Noun() { var n = noun(); return n.charAt(0).toUpperCase() + n.slice(1); }
  function find(id) { for (var i = 0; i < recs.length; i++) if (recs[i].id === id) return recs[i]; return null; }
  function ensure() { if (!recs.length) { var r = { id: uid(), name: Noun() + " 1", auto: true, state: null }; recs.push(r); cur = r.id; } if (!find(cur)) cur = recs[0].id; }
  function changed() { try { if (cfg.onChange) cfg.onChange(); } catch (e) {} if (S.mode === "full") { try { S.lastSig = JSON.stringify(cfg.getState()); } catch (e) {} persistSoon(); } render(); }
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
    if (cfg.canSwitch && cfg.canSwitch(id) === false) { render(); return; }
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
  function del(id) {
    var r = find(typeof id === "string" ? id : cur); if (!r) return;
    if (r.id !== cur) { snapshotCurrent(); }
    var last = recs.length === 1;
    if (!confirm((last ? "This is the only " + noun() + ". Its data will be cleared and it will stay as an empty " + noun() + "." : "Delete " + noun() + " \"" + r.name + "\" and all its data from this tool?") + "\n\nThis cannot be undone. Download a backup first if you may need it.")) return;
    if (last) { r.state = null; r.auto = true; r.name = Noun() + " 1"; try { cfg.setState(cfg.blank()); } catch (e) {} log("Records", Noun() + " cleared", ""); }
    else if (r.id !== cur) { recs.splice(recs.indexOf(r), 1); log("Records", Noun() + " deleted", r.name); }
    else {
      var i = recs.indexOf(r); recs.splice(i, 1); var n = recs[Math.min(i, recs.length - 1)]; cur = n.id;
      try { cfg.setState(n.state ? clone(n.state) : cfg.blank()); } catch (e) {}
      log("Records", Noun() + " deleted", r.name);
    }
    changed();
  }
  function download(name, text, type) {
    var b = new Blob([text], { type: type || "application/json" }), a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = name; a.setAttribute("data-tws", "1"); document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function safe(s) { return String(s).replace(/[^A-Za-z0-9._-]+/g, "_").slice(0, 60) || "record"; }
  function downloadOne(id) {
    snapshotCurrent(); var r = find(typeof id === "string" ? id : cur); if (!r) return;
    download("Techmin_" + safe(cfg.id) + "_" + safe(r.name) + "_" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify({ app: cfg.app, kind: "record", name: r.name, savedAt: new Date().toISOString(), state: cfg.forFile ? cfg.forFile(clone(r.state)) : r.state }, null, 1));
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
    if (!cfg.single && sel && sel.getAttribute("data-sig") === opts) { root.querySelector(".tws-n").textContent = recs.length + " " + (recs.length === 1 ? noun() : cfg.nouns); return; }
    root.innerHTML = (cfg.single ? '' : cfg.compact ?
      '<div class="tws-row"><label class="tws-l">Working on<select aria-label="Choose ' + esc(noun()) + '" data-sig="' + esc(opts) + '">' + opts + '</select></label>' +
      '<button type="button" class="tws-b" data-a="manage">Manage ' + esc(cfg.nouns) + '</button>' +
      '<span class="tws-n">' + recs.length + " " + (recs.length === 1 ? esc(noun()) : esc(cfg.nouns)) + '</span></div>' :
      '<div class="tws-row"><label class="tws-l">' + esc(Noun()) + '<select aria-label="Choose ' + esc(noun()) + '" data-sig="' + esc(opts) + '">' + opts + '</select></label>' +
      '<button type="button" class="tws-b pri" data-a="add">New ' + esc(noun()) + '</button>' +
      '<button type="button" class="tws-b" data-a="rename">Rename</button>' +
      '<button type="button" class="tws-b" data-a="dup">Duplicate</button>' +
      '<button type="button" class="tws-b" data-a="one">Download this ' + esc(noun()) + '</button>' +
      '<label class="tws-b tws-file">Import one<input type="file" accept=".json,application/json" hidden></label>' +
      '<button type="button" class="tws-b bad" data-a="del">Delete</button>' +
      '<span class="tws-n">' + recs.length + " " + (recs.length === 1 ? esc(noun()) : esc(cfg.nouns)) + '</span></div>') +
      (S.mode === "full" ? '<div class="tws-row tws-st"><button type="button" class="tws-b" data-a="panel">Data, backup and audit log</button><span id="tws-status" class="tws-status" role="status"></span><span id="tws-dlnote" class="tws-dl"></span></div>' : S.mode === "audit" ? '<div class="tws-row tws-st"><button type="button" class="tws-b" data-a="panel">Audit log</button><span class="tws-small">Every action in this tool is recorded on this device.</span></div>' : '') +
      '<p class="tws-note">' + esc(NOTICE) + '</p>';
    if (!cfg.single) {
    root.querySelector("select").addEventListener("change", function (e) { switchTo(e.target.value); });
    var fi = root.querySelector('input[type="file"]'); if (fi) fi.addEventListener("change", function (e) { importOne(e.target.files[0]); e.target.value = ""; });
    }
    var map = { add: add, rename: rename, dup: dup, one: function () { downloadOne(); }, del: function () { del(); }, panel: openPanel, manage: function () { try { if (cfg.manage) cfg.manage(); } catch (e) {} } };
    Array.prototype.forEach.call(root.querySelectorAll("[data-a]"), function (b) { b.addEventListener("click", map[b.getAttribute("data-a")]); });
  }

  /* the establishment name typed in the tool becomes the record name until the user renames it */
  function watchName() {
    var r = find(cur); if (cfg.single || !r || !r.auto) return;
    var n = currentName();
    if (n && n !== r.name && n !== lastName) {
      lastName = n; r.name = uniqueName(n); render(); try { if (cfg.onChange) cfg.onChange(); } catch (e) {}
    }
  }

  /* ====================== stand-alone mode: saving, folder, backup, audit log ====================== */
  var S = { on: false, mode: "",  db: null, dir: null, dirState: "none", asked: false, lastSig: "", saveT: null, dirT: null, lastSaved: null, lastDl: 0, auto: true,
            audit: [], seq: 0, ready: false, err: false, lastKey: "", lastKeyT: 0, pend: {} };
  var AUMAX = 2000;
  /* Tools that set scoped:true keep their storage names under the signed-in account, so another person using this browser never sees this data. */
  function SID() { var o = ""; try { o = cfg.scoped && window.TGOWNER ? window.TGOWNER() : ""; } catch (e) {} return cfg.id + (o ? "-" + o : ""); }
  function kv() {
    if (S.db) return Promise.resolve(S.db);
    return new Promise(function (res, rej) { try { var r = indexedDB.open("techmin-ws-" + SID(), 1); r.onupgradeneeded = function () { r.result.createObjectStore("kv"); }; r.onsuccess = function () { S.db = r.result; res(S.db); }; r.onerror = function () { rej(r.error); }; } catch (e) { rej(e); } });
  }
  function kvGet(k) { return kv().then(function (d) { return new Promise(function (res, rej) { var q = d.transaction("kv").objectStore("kv").get(k); q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); }; }); }); }
  function kvSet(k, v) { return kv().then(function (d) { return new Promise(function (res, rej) { var q = d.transaction("kv", "readwrite").objectStore("kv").put(v, k); q.onsuccess = function () { res(); }; q.onerror = function () { rej(q.error); }; }); }); }
  function kvDel(k) { return kv().then(function (d) { d.transaction("kv", "readwrite").objectStore("kv").delete(k); }).catch(function () {}); }
  var FSOK = !!(window.showDirectoryPicker);
  function cap(t, n) { return String(t == null ? "" : t).replace(/[\r\n]+/g, " ").slice(0, n || 120); }

  /* ---- audit log ---- */
  function alog(cat, act, det) {
    if (!S.on) return;
    S.seq++; var e = { n: S.seq, t: new Date().toISOString(), c: cap(cat, 20), a: cap(act, 100), d: cap(det, 300) };
    S.audit.push(e); if (S.audit.length > AUMAX) S.audit = S.audit.slice(-AUMAX);
    var day = e.t.slice(0, 10) + "|" + e.c; S.pend[day] = (S.pend[day] || 0) + 1;
    persistSoon(true); panelRefresh();
  }
  function labelOf(el) {
    var t = "";
    try {
      if (el.id) { var l = document.querySelector('label[for="' + el.id.replace(/"/g, "") + '"]'); if (l) t = l.textContent; }
      if (!t) { var p = el.closest("label"); if (p) t = p.textContent; }
      if (!t) t = el.getAttribute("aria-label") || el.getAttribute("title") || el.getAttribute("placeholder") || el.name || el.id || el.type || "field";
    } catch (e) {}
    return cap(t.replace(/\s+/g, " ").trim(), 60);
  }
  function recorder() {
    document.addEventListener("click", function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest("a[download],button,[role=tab],summary,a[href],.btn") : null;
      if (!el || el.closest(".tws,.tws-modal,.tws-panel")) return;
      if (el.getAttribute("data-tws")) return;
      if (el.tagName === "A" && el.hasAttribute("download")) { alog("Output", "File downloaded", el.getAttribute("download")); return; }
      var t = cap((el.textContent || el.getAttribute("aria-label") || el.title || "").replace(/\s+/g, " ").trim(), 70);
      if (!t || el.tagName === "INPUT") return;
      var k = t, now = Date.now(); if (k === S.lastKey && now - S.lastKeyT < 800) return; S.lastKey = k; S.lastKeyT = now;
      alog("Action", t, el.closest("[role=tablist],nav") ? "tab or menu" : "");
    }, true);
    document.addEventListener("change", function (ev) {
      var el = ev.target; if (!el || !el.tagName || el.closest(".tws,.tws-modal,.tws-panel")) return;
      if (el.type === "file") { var f = el.files && el.files[0]; alog("Data", "File selected", labelOf(el) + (f ? ": " + f.name + " (" + Math.round(f.size / 1024) + " KB)" : "")); return; }
      if (el.type === "checkbox" || el.type === "radio") { alog("Data", "Option changed", labelOf(el) + (el.type === "checkbox" ? (el.checked ? ": ticked" : ": unticked") : "")); return; }
      if (el.tagName === "SELECT") { alog("Data", "Selection changed", labelOf(el)); return; }
      if (/^(INPUT|TEXTAREA)$/.test(el.tagName)) alog("Data", "Field changed", labelOf(el));
    }, true);
    window.addEventListener("pagehide", function () { alog("Session", "Tool closed", ""); flush(); });
  }

  /* ---- saving ---- */
  function wsObject() { var w = exportAll(); return { app: cfg.app, kind: "workspace", v: 2, savedAt: new Date().toISOString(), workspace: w, audit: S.audit, auditSeq: S.seq }; }
  function persistSoon(auditOnly) {
    clearTimeout(S.saveT); S.saveT = setTimeout(function () { persistNow(); }, 700);
  }
  function persistNow() {
    if (S.mode === "audit") return kvSet("audit", { s: S.seq, l: S.audit }).catch(function () {});
    if (!S.on || !S.auto && !S.force) { return Promise.resolve(); }
    var o = wsObject(); S.force = false;
    return kvSet("ws", o).then(function () { S.err = false; S.lastSaved = new Date(); status(); folderSoon(); }, function () { S.err = true; status(); toast("[WS-E501] Could not save in this browser (storage full or blocked). Choose a save folder or download a backup now."); });
  }
  function flush() { if (S.on) { try { persistNow(); } catch (e) {} } }
  function folderSoon() { if (S.dir && S.dirState === "ok") { clearTimeout(S.dirT); S.dirT = setTimeout(folderWrite, 1200); } }
  function csv(a) { var q = function (x) { x = String(x == null ? "" : x); return /[",\r\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }; return a.map(function (r) { return r.map(q).join(","); }).join("\r\n"); }
  function auditCsv() { return csv([["No.", "Date and time (ISO)", "Category", "Event", "Details"]].concat(S.audit.map(function (e) { return [e.n, e.t, e.c, e.a, e.d]; }))); }
  function writeFile(dir, name, text) { return dir.getFileHandle(name, { create: true }).then(function (h) { return h.createWritable(); }).then(function (w) { return w.write(text).then(function () { return w.close(); }); }); }
  function folderWrite() {
    if (!S.dir || S.dirState !== "ok") return Promise.resolve();
    var o = wsObject(), base = safe(cfg.id);
    var jobs = [writeFile(S.dir, "Techmin_" + base + "_workspace.json", JSON.stringify(o)), writeFile(S.dir, "Techmin_" + base + "_audit_log.csv", auditCsv())];
    var recsJ = S.dir.getDirectoryHandle("records", { create: true }).then(function (rd) {
      return Promise.all(o.workspace.records.map(function (r) { return writeFile(rd, safe(r.name) + ".json", JSON.stringify({ app: cfg.app, kind: "record", name: r.name, savedAt: o.savedAt, state: r.state })); }));
    });
    return Promise.all(jobs.concat([recsJ])).then(function () { S.lastSaved = new Date(); status(); }, function () { S.dirState = "perm"; status(); toast("[WS-E502] Could not write to the save folder. Press Reconnect folder."); });
  }
  function chooseFolder() {
    if (!FSOK) { toast("This browser cannot save to a chosen folder. Your data is kept in this browser; use Download backup regularly."); return Promise.resolve(false); }
    return window.showDirectoryPicker({ mode: "readwrite", id: ("techmin-" + SID()).slice(0, 32) }).then(function (h) {
      S.dir = h; S.dirState = "ok"; return kvSet("dir", h).then(function () { alog("Save", "Save folder chosen", h.name); return folderWrite().then(function () { status(); return true; }); });
    }, function (e) { if (e && e.name !== "AbortError") toast("[WS-E503] That folder could not be used: " + (e.message || e.name)); return false; });
  }
  function reconnect() {
    if (!S.dir) return chooseFolder();
    return S.dir.requestPermission({ mode: "readwrite" }).then(function (p) { S.dirState = p === "granted" ? "ok" : "perm"; if (p === "granted") { alog("Save", "Save folder reconnected", S.dir.name); return folderWrite(); } status(); });
  }
  function forgetFolder() { S.dir = null; S.dirState = "none"; kvDel("dir"); alog("Save", "Save folder forgotten", ""); status(); }

  /* ---- backup ---- */
  function downloadAll() {
    S.force = true; var o = wsObject();
    download("Techmin_" + safe(cfg.id) + "_Backup_" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify(o, null, 1));
    S.lastDl = Date.now(); try { localStorage.setItem("tws-" + SID() + "-dl", String(S.lastDl)); } catch (e) {}
    alog("Backup", "Backup of all " + cfg.nouns + " downloaded", o.workspace.records.length + " " + cfg.nouns); status();
  }
  function restoreFile(file) {
    if (!file) return;
    if (file.size > 100 * 1024 * 1024) { toast("[WS-E103] That file is too large (limit 100 MB)"); return; }
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var o = JSON.parse(String(fr.result));
        if (o && o.app === cfg.app && o.workspace && Array.isArray(o.workspace.records)) {
          if (!confirm("Replace everything in this tool with the backup (" + o.workspace.records.length + " " + cfg.nouns + ")? Your current data will be overwritten. Download a backup first if you may need it.")) return;
          importAll(o.workspace); var r = find(cur);
          try { cfg.setState(r && r.state ? clone(r.state) : cfg.blank()); } catch (e) {}
          if (Array.isArray(o.audit)) { var seen = {}; S.audit.forEach(function (x) { seen[x.n + "|" + x.t] = 1; }); o.audit.forEach(function (x) { if (x && x.t && !seen[x.n + "|" + x.t]) S.audit.push({ n: Number(x.n) || 0, t: cap(x.t, 32), c: cap(x.c, 20), a: cap(x.a, 100), d: cap(x.d, 300) }); }); S.audit.sort(function (p, q) { return p.t < q.t ? -1 : p.t > q.t ? 1 : 0; }); S.audit = S.audit.slice(-AUMAX); S.seq = Math.max(S.seq, 0); S.audit.forEach(function (x) { if (x.n > S.seq) S.seq = x.n; }); }
          alog("Backup", "Backup restored", o.workspace.records.length + " " + cfg.nouns); S.force = true; persistNow(); toast("Backup restored");
        } else if (cfg.legacy) {
          var st = cfg.legacy(o); if (!st) throw 0;
          if (!confirm("This looks like a backup from an earlier version. Add it to this tool as a new " + noun() + "?")) return;
          snapshotCurrent(); var nr = { id: uid(), name: uniqueName(String(cfg.nameOf(st) || "Imported " + noun()).slice(0, 80)), auto: false, state: st };
          recs.push(nr); cur = nr.id; cfg.setState(clone(st)); alog("Backup", "Earlier backup imported", nr.name); changed(); S.force = true; persistNow(); toast("Backup added as " + nr.name);
        } else throw 0;
      } catch (e) { toast("[WS-E105] That is not a valid backup file for this tool."); }
    };
    fr.readAsText(file);
  }
  function clearAll() {
    kvDel("ws"); recs = []; cur = null; ensure(); try { cfg.setState(cfg.blank()); } catch (e) {}
    S.audit = []; S.seq = 0; alog("Clear", "All data cleared", ""); S.force = true; persistNow(); changed();
  }

  /* ---- panel and status ---- */
  function when(d) { return d ? d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : ""; }
  function status() {
    var c = document.getElementById("tws-status"); if (!c) return;
    var where = S.dir && S.dirState === "ok" ? "this browser and folder " + S.dir.name : "this browser only";
    var t = S.err ? "Not saved: browser storage unavailable" : (S.lastSaved ? "Saved " + when(S.lastSaved) + " to " + where : "Nothing to save yet");
    if (S.dir && S.dirState !== "ok") t += " - save folder needs reconnecting";
    c.textContent = t; c.className = "tws-status" + (S.err || (S.dir && S.dirState !== "ok") ? " warn" : "");
    var dl = document.getElementById("tws-dlnote");
    if (dl) { var d = S.lastDl ? Math.floor((Date.now() - S.lastDl) / 86400000) : -1; dl.textContent = S.lastDl ? "Last backup downloaded " + (d === 0 ? "today" : d + " day(s) ago") + "." : "No backup downloaded yet."; dl.className = "tws-dl" + ((!S.lastDl || d >= 7) && !(S.dir && S.dirState === "ok") ? " warn" : ""); }
  }
  var panel = null, filt = "";
  function panelRefresh() {
    if (!panel) return;
    var q = filt.toLowerCase(), list = S.audit.slice().reverse().filter(function (e) { return !q || (e.a + " " + e.d + " " + e.c).toLowerCase().indexOf(q) >= 0; }), tot = list.length; list = list.slice(0, 200);
    var tb = panel.querySelector("tbody"); if (!tb) return;
    tb.innerHTML = list.length ? list.map(function (e) { return "<tr><td>" + e.n + "</td><td>" + esc(new Date(e.t).toLocaleString("en-IN")) + "</td><td>" + esc(e.c) + "</td><td>" + esc(e.a) + "</td><td>" + esc(e.d) + "</td></tr>"; }).join("") : '<tr><td colspan="5">No entries to show.</td></tr>';
    panel.querySelector(".tws-cnt").textContent = S.audit.length + " entries stored" + (tot > 200 ? "; showing the newest 200 of " + tot + " (download the CSV for all)" : "");
    var w = panel.querySelector(".tws-where"); if (w) w.textContent = S.dir ? (S.dirState === "ok" ? "Saving automatically to folder: " + S.dir.name : "Folder " + S.dir.name + " needs reconnecting.") : (FSOK ? "No folder chosen. Your data is kept in this browser." : "This browser cannot save to a chosen folder. Your data is kept in this browser.");
  }
  function openPanel() {
    if (panel) { panel.focus(); return; }
    var m = document.createElement("div"); m.className = "tws-modal tws-panel"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "Data, backup and audit log");
    m.innerHTML = '<div class="tws-box wide"><div class="tws-head"><h2>' + (S.mode === "full" ? "Data, backup and audit log" : "Audit log") + '</h2><button type="button" class="tws-b" data-x="close">Close</button></div>' +
      '<p class="tws-warnbox"><b>Please note.</b> ' + esc(NOTICE) + '</p>' +
      (S.mode === "full" ? '<h3>Save location</h3><p class="tws-where"></p><div class="tws-act l">' + (FSOK ? '<button type="button" class="tws-b pri" data-x="choose">Choose or change save folder</button><button type="button" class="tws-b" data-x="reconnect">Reconnect folder</button><button type="button" class="tws-b" data-x="forget">Forget folder</button>' : '') +
      '<label class="tws-chk"><input type="checkbox" data-x="auto"' + (S.auto ? " checked" : "") + '> Save automatically</label></div><p class="tws-small">Chrome or Edge on a computer can save to a folder you choose. Other browsers keep your data in the browser only; download a backup regularly.</p>' +
      '<h3>Backup and restore</h3><p class="tws-small">One file holds every ' + esc(noun()) + ' and the audit log.</p><div class="tws-act l"><button type="button" class="tws-b pri" data-x="dl">Download backup of everything (.json)</button><label class="tws-b tws-file">Restore from a backup file<input type="file" accept=".json,application/json" hidden data-x="restore"></label><button type="button" class="tws-b bad" data-x="clear">Clear all data</button></div>' : '') +
      '<h3>Audit log</h3><p class="tws-small">A dated record of what was done in this tool on this device. It records which buttons were used and which files were chosen or downloaded; ' + (cfg.valueLog ? 'it also records the old and new value of changes to your entity, ledger, partner and closing stock entries. ' : 'it does not record what you type. ') + 'Anyone with access to this device can change it, so it is not tamper-proof evidence.</p>' +
      '<div class="tws-act l"><input type="search" class="tws-q" placeholder="Search the audit log" aria-label="Search the audit log"><button type="button" class="tws-b" data-x="csv">Download audit log (CSV)</button><span class="tws-cnt tws-small"></span></div>' +
      '<div class="tws-tw"><table><thead><tr><th>#</th><th>Date and time</th><th>Category</th><th>Event</th><th>Details</th></tr></thead><tbody></tbody></table></div></div>';
    document.body.appendChild(m); panel = m;
    var prev = document.activeElement;
    function close() { m.remove(); panel = null; if (prev && prev.focus) prev.focus(); }
    m.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    m.addEventListener("click", function (e) {
      var x = e.target && e.target.getAttribute && e.target.getAttribute("data-x");
      if (x === "close" || e.target === m) close();
      else if (x === "choose") chooseFolder().then(panelRefresh);
      else if (x === "reconnect") reconnect().then(panelRefresh);
      else if (x === "forget") { forgetFolder(); panelRefresh(); }
      else if (x === "dl") downloadAll();
      else if (x === "csv") { download("Techmin_" + safe(cfg.id) + "_Audit_Log_" + new Date().toISOString().slice(0, 10) + ".csv", auditCsv(), "text/csv;charset=utf-8"); alog("Audit", "Audit log downloaded", S.audit.length + " entries"); }
      else if (x === "clear") {
        var t = prompt("This permanently removes all " + cfg.nouns + ", their data and the audit log from this browser. Download a backup first. Type CLEAR to confirm.");
        if (t && t.trim().toUpperCase() === "CLEAR") { clearAll(); panelRefresh(); toast("All data cleared"); }
      }
    });
    m.addEventListener("change", function (e) {
      var x = e.target.getAttribute("data-x");
      if (x === "restore") { restoreFile(e.target.files[0]); e.target.value = ""; }
      if (x === "auto") { S.auto = e.target.checked; try { localStorage.setItem("tws-" + SID() + "-auto", S.auto ? "1" : "0"); } catch (er) {} alog("Save", "Auto save turned " + (S.auto ? "on" : "off"), ""); if (S.auto) persistNow(); }
    });
    m.querySelector(".tws-q").addEventListener("input", function (e) { filt = e.target.value.trim(); panelRefresh(); });
    panelRefresh(); m.querySelector('[data-x="close"]').focus();
  }
  function firstRun() {
    var m = document.createElement("div"); m.className = "tws-modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = '<div class="tws-box"><h2>Where should your data be saved?</h2><p>' + (FSOK ? "Choose a folder on your computer. The tool saves all your " + esc(cfg.nouns) + " and the audit log there automatically, and loads them again next time. Chrome or Edge will ask once for permission." : "This browser cannot save to a chosen folder. Your data is kept in this browser. Download a backup regularly from Data and backup.") + '</p><p class="tws-warnbox"><b>Please note.</b> ' + esc(NOTICE) + '</p><div class="tws-act">' + (FSOK ? '<button type="button" class="tws-b pri" data-x="f">Choose save folder</button>' : "") + '<button type="button" class="tws-b' + (FSOK ? "" : " pri") + '" data-x="b">Continue with this browser only</button></div></div>';
    document.body.appendChild(m);
    m.addEventListener("click", function (e) {
      var x = e.target.getAttribute && e.target.getAttribute("data-x");
      if (x === "b") { alog("Save", "Browser storage chosen", ""); m.remove(); }
      if (x === "f") chooseFolder().then(function (ok) { if (ok) m.remove(); });
    });
    (m.querySelector("[data-x]") || m).focus();
  }

  /* Set-up window shown once per browser after sign-in (same wording in every Techmin tool). */
  function lockedNow() {
    try { var d = document.documentElement, b = document.body; if (d.classList.contains("tg-locked") || (b && b.classList.contains("tg-locked"))) return true; } catch (e) {}
    try { return !!(cfg && cfg.hold && cfg.hold()); } catch (e) { return false; }
  }
  function setupKey() { return "tws-" + SID() + "-setup"; }
  function setupDone() { try { return localStorage.getItem(setupKey()) === "1"; } catch (e) { return true; } }
  function wizard() {
    if (document.querySelector(".tws-wiz")) return;
    var canFolder = (S.mode === "full" && FSOK) || (typeof cfg.folder === "function"), m = document.createElement("div");
    m.className = "tws-modal tws-wiz"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-labelledby", "tws-wz-t");
    m.innerHTML = '<div class="tws-box"><button type="button" class="tws-b tws-x" data-x="c" aria-label="Close">&times;</button><h2 id="tws-wz-t">Set up where your work is kept</h2>' +
      '<p>Your data stays on your computer: in this browser and, if you choose one, in a folder or file on your computer. Techmin does not receive the records you enter or import here; it keeps only the registration and payment details you give it and counts of how often features are used. Keeping and checking backups is your responsibility; Techmin is not responsible for data lost because backups were not kept, browser data was cleared, a device was lost or used by someone else, or the browser does not support the chosen storage.</p>' +
      '<ol><li><b>Automatic:</b> every change is saved in this browser as you work. The status line shows when it was last saved.</li>' +
      '<li><b>Optional folder:</b> ' + (canFolder ? 'choose a folder or file on this computer (for example one that your cloud drive backs up). A full copy is written there after each change, while this tab has permission. Chrome or Edge on a computer works best.' : 'Chrome or Edge on a computer can also keep a copy in a folder or file you choose. This browser or tool keeps your work in the browser only, so rely on your own backups.') + '</li>' +
      '<li><b>Your own backups:</b> download a JSON backup regularly and test that it restores. Browsers can clear stored data; a backup file is your safeguard.</li></ol>' +
      '<label class="tws-ack"><input type="checkbox" id="tws-wz-ack"> I understand that keeping and checking backups is my responsibility.</label>' +
      '<p class="tws-err" hidden role="alert">Please tick the box above first.</p><div class="tws-row">' + (canFolder ? '<button type="button" class="tws-b pri" data-x="f">Choose a save folder</button>' : '') + '<button type="button" class="tws-b' + (canFolder ? '' : ' pri') + '" data-x="b">' + (canFolder ? 'Use this browser + JSON backups' : 'Continue with browser storage + JSON backups') + '</button></div>' +
      '<p class="tws-hint">Browsers cannot pick or write to a folder by themselves: you choose it, and the browser may ask again after a restart. You can change this later from the data and backup options of the tool.</p></div>';
    document.body.appendChild(m);
    var ack = m.querySelector("#tws-wz-ack");
    function fin(how) {
      if (!ack.checked) { var er = m.querySelector(".tws-err"); er.hidden = false; ack.focus(); return false; }
      try { localStorage.setItem(setupKey(), "1"); localStorage.setItem("tws-" + SID() + "-asked", "1"); } catch (e) {}
      try { alog("Save", "Set-up completed", how); } catch (e) {}
      m.remove(); return true;
    }
    m.addEventListener("click", function (e) {
      var x = e.target.getAttribute && e.target.getAttribute("data-x");
      if (x === "c") m.remove();
      if (x === "b") fin("browser");
      if (x === "f" && fin("folder")) { if (S.mode === "full" && !cfg.folder) chooseFolder(); else if (cfg.folder) { try { cfg.folder(); } catch (er) {} } }
    });
    (m.querySelector("#tws-wz-ack") || m).focus();
  }
  function tryWizard() { if (setupDone()) return; if (lockedNow()) { setTimeout(tryWizard, 1000); return; } wizard(); }
  function bootStandalone() {
    S.on = true;
    try { S.lastDl = Number(localStorage.getItem("tws-" + SID() + "-dl")) || 0; S.auto = localStorage.getItem("tws-" + SID() + "-auto") !== "0"; S.asked = localStorage.getItem("tws-" + SID() + "-asked") === "1"; } catch (e) {}
    recorder();
    var tries = Promise.resolve();
    tries = kvGet("ws").then(function (o) {
      if (o && o.workspace && Array.isArray(o.workspace.records)) {
        importAll(o.workspace); if (Array.isArray(o.audit)) { S.audit = o.audit.slice(-AUMAX); S.seq = Number(o.auditSeq) || 0; S.audit.forEach(function (x) { if (x.n > S.seq) S.seq = x.n; }); }
        var r = find(cur); try { if (r && r.state) cfg.setState(clone(r.state)); } catch (e) {} return true;
      } return false;
    }).catch(function () { return false; }).then(function (had) {
      return kvGet("dir").catch(function () {}).then(function (h) {
        if (h) { S.dir = h; return h.queryPermission({ mode: "readwrite" }).then(function (p) { S.dirState = p === "granted" ? "ok" : "perm"; }, function () { S.dirState = "perm"; }); }
      }).then(function () { return had; });
    }).then(function (had) {
      S.ready = true; alog("Session", "Tool opened", cfg.noun + "s: " + recs.length);
      try { S.lastSig = JSON.stringify(cfg.getState()); } catch (e) {}
      
      status(); persistSoon();
    });
    setInterval(function () {
      if (!S.ready || document.hidden) return; var sg; try { sg = JSON.stringify(cfg.getState()); } catch (e) { return; }
      if (sg !== S.lastSig) { S.lastSig = sg; persistSoon(); }
      status();
    }, 1500);
    document.addEventListener("visibilitychange", function () { if (document.hidden) flush(); });
    window.addEventListener("beforeunload", function () { flush(); });
    setInterval(function () { sync(); }, 60000);
    return tries;
  }
  function bootAudit() {
    recorder();
    kvGet("audit").catch(function () {}).then(function (o) {
      if (o && Array.isArray(o.l)) { S.audit = o.l.slice(-AUMAX); S.seq = Number(o.s) || 0; S.audit.forEach(function (x) { if (x.n > S.seq) S.seq = x.n; }); }
      S.ready = true; alog("Session", "Tool opened", ""); render();
    });
    setInterval(function () { sync(); }, 60000);
  }
  /* counts only (never text) go to the Techmin service when the shared sign-in provides TGSYNC */
  var TICK = {}, tickCfg = null;
  function tick(cat) {
    cat = String(cat || "Other").replace(/[^A-Za-z0-9 ]/g, "").slice(0, 30) || "Other";
    var k = new Date().toISOString().slice(0, 10) + "|" + cat; TICK[k] = (TICK[k] || 0) + 1;
    if (!tickCfg) { tickCfg = true; setInterval(function () { sync(); }, 60000); try { window.addEventListener("pagehide", function () { sync(); }); } catch (e) {} }
  }
  function sync() {
    var kk = Object.keys(TICK); if (kk.length) { kk.forEach(function (k) { S.pend[k] = (S.pend[k] || 0) + TICK[k]; }); TICK = {}; }
    if (typeof window.TGSYNC !== "function" || !Object.keys(S.pend).length) return;
    var b = S.pend; S.pend = {};
    try { Promise.resolve(window.TGSYNC(cfg.id, b)).catch(function () { Object.keys(b).forEach(function (k) { S.pend[k] = (S.pend[k] || 0) + b[k]; }); }); } catch (e) { S.pend = b; }
  }

  var css = ".tws{margin:12px 0;padding:12px 14px;border:1px solid var(--line,#d7dde5);border-radius:10px;background:var(--panel,var(--card,#fff))}" +
    ".tws-err[hidden]{display:none}.tws-err{color:#b3261e;font-weight:600;margin:0 0 10px!important}.tws-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.tws-l{display:flex;gap:8px;align-items:center;font-weight:600;font-size:14px}" +
    ".tws-l select{min-width:200px;max-width:320px;padding:8px 10px;border:1px solid var(--line,#c5ccd6);border-radius:8px;background:var(--bg,#fff);color:inherit;font:inherit;font-weight:500}" +
    ".tws-b{padding:8px 12px;border:1px solid var(--line,#c5ccd6);border-radius:8px;background:var(--bg,#fff);color:inherit;font:inherit;font-size:13.5px;cursor:pointer}" +
    ".tws-b.pri{background:var(--pri,#0b5cab);border-color:var(--pri,#0b5cab);color:#fff}.tws-b.bad{color:#b3261e;border-color:#e3b1ad}" +
    ".tws-b:focus-visible,.tws-l select:focus-visible{outline:2px solid var(--pri,#0b5cab);outline-offset:2px}" +
    ".tws-n{margin-left:auto;font-size:13px;opacity:.75}.tws-note{margin:8px 0 0;font-size:12.5px;opacity:.8}" +
    ".tws-wiz .tws-box{max-width:640px;max-height:92vh;overflow:auto;position:relative;padding:24px 26px;border-radius:18px}.tws-wiz h2{font-size:20px;margin:0 36px 12px 0}.tws-wiz p{font-size:14.5px;line-height:1.6;margin:0 0 12px}.tws-wiz ol{margin:0 0 14px;padding-left:22px;font-size:14.5px;line-height:1.6}.tws-wiz li{margin-bottom:8px}.tws-wiz .tws-x{position:absolute;top:14px;right:14px;width:34px;height:34px;padding:0;font-size:22px;line-height:1}.tws-ack{display:flex!important;gap:8px;align-items:flex-start;margin:6px 0 14px;font-size:14px}.tws-ack input{width:auto!important;display:inline-block!important;margin:3px 0 0!important}.tws-row{display:flex;gap:10px;flex-wrap:wrap}.tws-hint{font-size:13px!important;opacity:.8;margin:14px 0 0!important}" +
    ".tws-modal{position:fixed;inset:0;background:rgba(10,20,35,.5);display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px}" +
    ".tws-box{background:var(--panel,#fff);color:var(--ink,#16202c);border-radius:12px;padding:20px;max-width:420px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.3)}" +
    ".tws-box h2{margin:0 0 12px;font-size:18px}.tws-box label{display:block;font-size:14px;font-weight:600}" +
    ".tws-box input{display:block;width:100%;margin-top:6px;padding:9px 10px;border:1px solid var(--line,#c5ccd6);border-radius:8px;font:inherit;background:var(--bg,#fff);color:inherit;box-sizing:border-box}" +
    ".tws-act{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}" +
    ".tws-st{margin-top:8px}.tws-status{font-size:13px;color:#1a7f4b}.tws-status.warn,.tws-dl.warn{color:#9a5b00}.tws-dl{font-size:13px;opacity:.85}" +
    ".tws-box.wide{max-width:940px;max-height:90vh;overflow:auto}.tws-head{display:flex;justify-content:space-between;align-items:center;gap:12px}.tws-box h3{margin:16px 0 4px;font-size:15px}" +
    ".tws-warnbox{background:#fff6e0;border-left:4px solid #d99a00;padding:8px 12px;border-radius:6px;font-size:13.5px;color:#4a3300}.tws-small{font-size:12.5px;opacity:.8;margin:4px 0}" +
    ".tws-act.l{justify-content:flex-start;flex-wrap:wrap;align-items:center;margin-top:8px}.tws-chk{display:flex;gap:6px;align-items:center;font-weight:500}.tws-chk input{width:auto;margin:0}" +
    ".tws-q{max-width:260px}.tws-tw{max-height:300px;overflow:auto;margin-top:8px;border:1px solid var(--line,#d7dde5);border-radius:8px}.tws-tw table{width:100%;border-collapse:collapse;font-size:12.5px}" +
    ".tws-tw th,.tws-tw td{padding:6px 8px;border-bottom:1px solid var(--line,#e3e7ee);text-align:left;vertical-align:top}.tws-tw th{position:sticky;top:0;background:var(--panel,#fff)}" +
    "@media(max-width:640px){.tws-n{margin-left:0;width:100%}.tws-l{width:100%}.tws-l select{flex:1;max-width:none}}";

  window.TWS = {
    tick: tick,
    NOTICE: NOTICE,
    init: function (c) {
      cfg = c; cfg.nouns = cfg.nouns || cfg.noun + "s"; cfg.app = cfg.app || cfg.id;
      var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
      root = document.createElement("div"); root.className = "tws"; root.setAttribute("role", "region"); root.setAttribute("aria-label", Noun() + " list");
      var m = typeof cfg.mount === "string" ? document.querySelector(cfg.mount) : cfg.mount;
      if (m) m.parentNode.insertBefore(root, m); else document.body.insertBefore(root, document.body.firstChild);
      ensure();
      if (cfg.own === false) { S.on = true; S.mode = "full"; } else if (cfg.audit) { S.on = true; S.mode = "audit"; }
      render();
      var gt = function () { try { root.style.display = lockedNow() ? "none" : ""; } catch (e) {} }; gt(); setInterval(gt, 500);
      setTimeout(tryWizard, (cfg.delay || 400) + 700);
      timer = setInterval(function () { if (!document.hidden) watchName(); }, 1500);
      if (S.mode === "full") setTimeout(function () { bootStandalone().then(function () { render(); status(); }); }, cfg.delay || 400);
      else if (S.mode === "audit") bootAudit();
    },
    notice: function (o) { if (!cfg) cfg = { id: o.id, noun: "record", nouns: "records", app: o.id, folder: o.folder, hold: o.hold }; else { if (o.folder) cfg.folder = o.folder; } setTimeout(tryWizard, 900); },
    export: exportAll, import: importAll, render: render, current: function () { return cur; }, count: function () { return recs.length; },
    log: function (c, a, d) { log(c, a, d); }, changed: function () { if (S.on) persistSoon(); },
    names: function () { return recs.map(function (r) { return r.name; }); },
    list: function () { ensure(); return recs.map(function (r) { return { id: r.id, name: r.name, current: r.id === cur }; }); },
    stateOf: function (id) { ensure(); if (id === cur) snapshotCurrent(); var r = find(id); return r && r.state ? clone(r.state) : null; },
    open: function (id) { switchTo(id); },
    create: function (name, state) {
      if (recs.length >= MAX) { toast("[WS-E102] The limit is " + MAX + " " + cfg.nouns); return false; }
      snapshotCurrent();
      var r = { id: uid(), name: uniqueName(String(name || Noun()).slice(0, 80)), auto: false, state: state ? clone(state) : null };
      recs.push(r); cur = r.id;
      try { cfg.setState(r.state ? clone(r.state) : cfg.blank()); } catch (e) {}
      log("Records", Noun() + " created", r.name); changed(); return r.id;
    },
    rename: function (id, name) { var r = find(id); if (!r) return; var old = r.name; name = String(name || "").trim().slice(0, 80); if (!name || name === old) return; r.name = uniqueName(name); r.auto = false; log("Records", Noun() + " renamed", old + " to " + r.name); changed(); },
    remove: function (id) { del(id); },
    duplicate: function () { dup(); },
    downloadOne: function (id) { downloadOne(id); },
    downloadAll: function () { downloadAll(); },
    restoreFile: function (f) { restoreFile(f); },
    panel: function () { openPanel(); },
    saveNow: function () { try { S.force = true; return Promise.resolve(persistNow()).then(function () { return !S.err; }); } catch (e) { return Promise.resolve(false); } },
    where: function () { return { dir: S.dir && S.dir.name ? S.dir.name : "", state: S.dirState, err: !!S.err, last: S.lastSaved }; },
    importFile: function (f) { importOne(f); },
    max: MAX
  };
})();
