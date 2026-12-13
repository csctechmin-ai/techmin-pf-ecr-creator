/* Techmin PF Compliance Manager: Employee Master, exit tasks, month eligibility, previous-month comparison,
   ECR file names. Pure functions, no browser access, so they can be tested. Version 1.20.0.
   Nothing here changes how contributions are calculated or how any ECR file line is built. */
(function (root) {
  'use strict';
  var SCHEMA = 4;
  var EXIT_CODES = (root.TPFMods && root.TPFMods.EXIT_CODES) || { R: 'Retirement', D: 'Death in Service', S: 'Superannuation', P: 'Permanent Disability', C: 'Cessation (Short Service)', A: 'Death Away from Service' };
  var TASK_STATES = ['pending', 'generated', 'completed', 'needs correction', 'dismissed'];
  var OPEN_STATES = ['pending', 'needs correction'];
  var CRITICAL = ['uan', 'memberId', 'name', 'dob', 'doj', 'doe', 'status', 'exitReason'];

  function str(v, n) { return String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').trim().slice(0, n || 120); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* accepts 2026-12-31, 31/12/2026, 31-12-26, 31-Oct-2026, 31 October 2026, 2026/12/31, Excel serial numbers and a trailing time; returns ISO or '' when it is not a real date */
  var MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };
  function parseDate(s) {
    s = str(s, 40); if (!s) return '';
    s = s.replace(/[T\s]+\d{1,2}:\d{2}(:\d{2})?(\.\d+)?\s*(am|pm|z)?$/i, '').replace(/^'/, '').replace(/(\d)(st|nd|rd|th)\b/i, '$1').replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
    var m, y, mo, d;
    if ((m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = s.match(/^(\d{1,2})[\/.\- ](\d{1,2})[\/.\- ](\d{2}|\d{4})$/))) { d = +m[1]; mo = +m[2]; y = +m[3]; if (m[3].length === 2) y += y > 60 ? 1900 : 2000; }
    else if ((m = s.match(/^(\d{1,2})[\/.\- ]([A-Za-z]{3,9})[\/.\- ,]*(\d{2}|\d{4})$/))) { d = +m[1]; mo = MON[m[2].slice(0, 4).toLowerCase()] || MON[m[2].slice(0, 3).toLowerCase()] || 0; y = +m[3]; if (m[3].length === 2) y += y > 60 ? 1900 : 2000; }
    else if ((m = s.match(/^([A-Za-z]{3,9}) (\d{1,2}) (\d{4})$/))) { mo = MON[m[1].slice(0, 3).toLowerCase()] || 0; d = +m[2]; y = +m[3]; }
    else if (/^\d{5}(\.\d+)?$/.test(s) && +s > 10000 && +s < 80000) { var t = new Date(Date.UTC(1899, 11, 30) + Math.floor(+s) * 86400000); y = t.getUTCFullYear(); mo = t.getUTCMonth() + 1; d = t.getUTCDate(); }
    else return '';
    if (!mo || y < 1900 || y > 2100) return '';
    var dt = new Date(y, mo - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return '';
    return y + '-' + pad(mo) + '-' + pad(d);
  }

  /* Checks the UAN and the name of every uploaded payroll row against the Employee Master.
     Same-name test ignores capital letters, extra spaces and punctuation, nothing else. */
  function nameKey(v) { return String(v == null ? '' : v).toUpperCase().replace(/[^A-Z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function matchUpload(master, rows) {
    var emps = (master && master.employees) || [], byUan = {}, seen = {}, out = { total: (rows || []).length, matched: [], mismatched: [], masterCount: emps.length };
    emps.forEach(function (e) { byUan[e.uan] = e; });
    (rows || []).forEach(function (r, i) {
      var uan = String(r.uan == null ? '' : r.uan).trim(), nm = String(r.name == null ? '' : r.name).trim(), n = i + 1, emp = byUan[uan], msg = '', code = '';
      if (!uan) { code = 'MQM-E602'; msg = 'UAN is blank.'; }
      else if (!/^\d{12}$/.test(uan)) { code = 'MQM-E602'; msg = 'UAN is not 12 digits.'; }
      else if (seen[uan]) { code = 'MQM-E604'; msg = 'UAN appears again in the file (first at row ' + seen[uan] + ').'; }
      else if (!emp) { code = 'MQM-E602'; msg = 'UAN is not in the Employee Master.'; }
      else if (nameKey(nm) !== nameKey(emp.name)) { code = 'MQM-E603'; msg = 'Name differs from the Employee Master.'; }
      if (uan && !seen[uan]) seen[uan] = n;
      if (msg) out.mismatched.push({ row: n, uan: uan, name: nm, masterName: emp ? emp.name : '', code: code, message: msg });
      else out.matched.push(i);
    });
    return out;
  }
  function dmy(iso) { var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }
  function ym(iso) { var m = String(iso || '').match(/^(\d{4})-(\d{2})/); return m ? m[1] + '-' + m[2] : ''; }
  function uanOk(u) { return /^\d{12}$/.test(String(u || '').trim()); }
  function maskUan(u) { u = String(u || ''); return u.length > 4 ? '*'.repeat(u.length - 4) + u.slice(-4) : u; }

  function newMaster() { return { schema: SCHEMA, employees: [], tasks: [] }; }
  function cleanMaster(m) {
    var out = newMaster();
    if (!m || typeof m !== 'object') return out;
    (Array.isArray(m.employees) ? m.employees : []).slice(0, 20000).forEach(function (e) {
      if (!e || typeof e !== 'object') return;
      var o = { uan: str(e.uan, 12), memberId: str(e.memberId, 30), name: str(e.name, 100), dob: parseDate(e.dob), doj: parseDate(e.doj), doe: parseDate(e.doe),
        status: e.status === 'Exited' || parseDate(e.doe) ? 'Exited' : 'Active', exitReason: EXIT_CODES[str(e.exitReason, 1).toUpperCase()] ? str(e.exitReason, 1).toUpperCase() : '',
        createdAt: str(e.createdAt, 32), history: [] };
      (Array.isArray(e.history) ? e.history : []).slice(-60).forEach(function (h) { if (h && typeof h === 'object') o.history.push({ at: str(h.at, 32), field: str(h.field, 20), from: str(h.from, 100), to: str(h.to, 100), by: str(h.by, 80) }); });
      if (o.uan) out.employees.push(o);
    });
    (Array.isArray(m.tasks) ? m.tasks : []).slice(0, 20000).forEach(function (t) {
      if (!t || typeof t !== 'object' || !t.uan) return;
      out.tasks.push({ id: str(t.id, 24), uan: str(t.uan, 12), exitDate: parseDate(t.exitDate), reason: EXIT_CODES[str(t.reason, 1).toUpperCase()] ? str(t.reason, 1).toUpperCase() : '',
        state: TASK_STATES.indexOf(t.state) >= 0 ? t.state : 'pending', createdAt: str(t.createdAt, 32), updatedAt: str(t.updatedAt, 32), note: str(t.note, 200), file: str(t.file, 80), history: Array.isArray(t.history) ? t.history.slice(-40).map(function (h) { return { at: str(h.at, 32), state: str(h.state, 20), note: str(h.note, 200) }; }) : [] });
    });
    return out;
  }
  function find(m, uan) { uan = String(uan || '').trim(); for (var i = 0; i < m.employees.length; i++) if (m.employees[i].uan === uan) return m.employees[i]; return null; }

  function validateEmployee(e, master, isNew) {
    var is = [];
    function add(type, field, code, msg) { is.push({ type: type, field: field, code: code, message: '[' + code + '] ' + msg }); }
    var u = str(e.uan, 20);
    if (!uanOk(u)) add('Error', 'UAN', 'EMP-E101', 'UAN must be exactly 12 digits.');
    if (!str(e.name, 100)) add('Error', 'Name', 'EMP-E102', 'Enter the employee name as it is in the EPFO or UAN records.');
    var doj = str(e.doj, 20), doe = str(e.doe, 20);
    if (doj && !parseDate(doj)) add('Error', 'Date of joining', 'EMP-E103', 'Date of joining must be a real date.');
    if (doe && !parseDate(doe)) add('Error', 'Date of exit', 'EMP-E104', 'Date of exit must be a real date.');
    if (parseDate(doj) && parseDate(doe) && parseDate(doe) < parseDate(doj)) add('Error', 'Date of exit', 'EMP-E105', 'Date of exit is earlier than the date of joining.');
    if (isNew && master && uanOk(u) && find(master, u)) add('Error', 'UAN', 'EMP-E106', 'This UAN is already in the Employee Master of this establishment.');
    if (doe && !EXIT_CODES[str(e.exitReason, 1).toUpperCase()]) add('Error', 'Exit reason', 'EMP-E107', 'Choose the exit reason code (R, D, S, P, C or A) when a date of exit is entered.');
    if (!doe && str(e.exitReason, 1)) add('Warning', 'Exit reason', 'EMP-W203', 'An exit reason is entered without a date of exit; it is ignored.');
    if (!str(e.memberId, 30)) add('Warning', 'Member ID', 'EMP-W201', 'Member ID not entered.');
    else if (!/^[A-Za-z0-9\/\-]{3,30}$/.test(str(e.memberId, 30))) add('Warning', 'Member ID', 'EMP-W202', 'Member ID has unusual characters; check it against the EPFO record.');
    var dob = str(e.dob, 20);
    if (dob && !parseDate(dob)) add('Error', 'Date of birth', 'EMP-E110', 'Date of birth must be a real date.');
    else if (dob && parseDate(dob) > todayIso()) add('Error', 'Date of birth', 'EMP-E111', 'Date of birth is in the future.');
    else if (dob && parseDate(doj) && parseDate(dob) >= parseDate(doj)) add('Error', 'Date of birth', 'EMP-E112', 'Date of birth must be earlier than the date of joining.');
    if (!dob) add('Warning', 'Date of birth', 'EMP-W205', 'Date of birth not entered, so the age 58 check cannot run for this employee.');
    if (!doj) add('Warning', 'Date of joining', 'EMP-W204', 'Date of joining not entered, so month eligibility and the exit date cannot be checked against it.');
    return is;
  }
  function todayIso() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  /* Age 58 for a wage month (YYYY-MM): 'above' = the 58th birthday was before the month began, 'turns' = it falls in the month,
     'below' = not yet, '' = no date of birth. EPS is not payable above 58; in the month of the birthday the user is asked to check. */
  function age58(dob, wm) {
    var d = parseDate(dob); if (!d || !/^\d{4}-\d{2}$/.test(String(wm || ''))) return '';
    var b = (+d.slice(0, 4) + 58) + d.slice(4), bm = b.slice(0, 7);
    return bm < wm ? 'above' : bm === wm ? 'turns' : 'below';
  }
  function hist(emp, field, from, to, by, now) { if (String(from) !== String(to)) { emp.history.push({ at: now, field: field, from: str(from, 100), to: str(to, 100), by: str(by, 80) }); if (emp.history.length > 60) emp.history = emp.history.slice(-60); } }

  function addEmployee(master, e, by, now) {
    var is = validateEmployee(e, master, true);
    if (is.some(function (x) { return x.type === 'Error'; })) return { ok: false, issues: is };
    var doe = parseDate(e.doe);
    var emp = { uan: str(e.uan, 12), memberId: str(e.memberId, 30), name: str(e.name, 100), dob: parseDate(e.dob), doj: parseDate(e.doj), doe: doe, status: doe ? 'Exited' : 'Active', exitReason: doe ? str(e.exitReason, 1).toUpperCase() : '', createdAt: now, history: [] };
    emp.history.push({ at: now, field: 'record', from: '', to: 'created', by: str(by, 80) });
    master.employees.push(emp);
    if (doe) upsertTask(master, emp.uan, doe, emp.exitReason, now);
    return { ok: true, issues: is, employee: emp };
  }
  function editEmployee(master, uan, ch, by, now) {
    var emp = find(master, uan); if (!emp) return { ok: false, issues: [{ type: 'Error', field: 'UAN', code: 'EMP-E108', message: '[EMP-E108] Employee not found.' }] };
    var next = { uan: ch.uan != null ? ch.uan : emp.uan, memberId: ch.memberId != null ? ch.memberId : emp.memberId, name: ch.name != null ? ch.name : emp.name, dob: ch.dob != null ? ch.dob : emp.dob, doj: ch.doj != null ? ch.doj : emp.doj, doe: ch.doe != null ? ch.doe : emp.doe, exitReason: ch.exitReason != null ? ch.exitReason : emp.exitReason };
    var is = validateEmployee(next, master, false);
    if (next.uan !== emp.uan && find(master, next.uan)) is.push({ type: 'Error', field: 'UAN', code: 'EMP-E106', message: '[EMP-E106] This UAN is already in the Employee Master of this establishment.' });
    if (is.some(function (x) { return x.type === 'Error'; })) return { ok: false, issues: is };
    var oldUan = emp.uan, oldDoe = emp.doe;
    hist(emp, 'uan', emp.uan, str(next.uan, 12), by, now); emp.uan = str(next.uan, 12);
    hist(emp, 'memberId', emp.memberId, str(next.memberId, 30), by, now); emp.memberId = str(next.memberId, 30);
    hist(emp, 'name', emp.name, str(next.name, 100), by, now); emp.name = str(next.name, 100);
    hist(emp, 'dob', emp.dob || '', parseDate(next.dob), by, now); emp.dob = parseDate(next.dob);
    hist(emp, 'doj', emp.doj, parseDate(next.doj), by, now); emp.doj = parseDate(next.doj);
    var doe = parseDate(next.doe), st = doe ? 'Exited' : 'Active';
    hist(emp, 'doe', emp.doe, doe, by, now); emp.doe = doe;
    hist(emp, 'status', emp.status, st, by, now); emp.status = st;
    var rs = doe ? str(next.exitReason, 1).toUpperCase() : '';
    hist(emp, 'exitReason', emp.exitReason, rs, by, now); emp.exitReason = rs;
    if (oldUan !== emp.uan) master.tasks.forEach(function (t) { if (t.uan === oldUan) t.uan = emp.uan; });
    if (doe) upsertTask(master, emp.uan, doe, rs, now);
    else if (oldDoe) master.tasks.forEach(function (t) { if (t.uan === emp.uan && OPEN_STATES.indexOf(t.state) >= 0) { t.state = 'dismissed'; t.note = 'Exit removed from the employee record'; t.updatedAt = now; t.history.push({ at: now, state: 'dismissed', note: t.note }); } });
    return { ok: true, issues: is, employee: emp };
  }

  /* one task per employee: editing the exit updates it, never adds a second */
  // Removes employees (by UAN) from the master. Open exit tasks (pending, needs correction) of those employees go too;
  // generated and completed tasks stay as filing history. Returns the counts.
  function deleteEmployees(master, uans) {
    var set = {}; (uans || []).forEach(function (u) { set[u] = 1; });
    var before = master.employees.length, tBefore = master.tasks.length;
    master.employees = master.employees.filter(function (x) { return !set[x.uan]; });
    master.tasks = master.tasks.filter(function (t) { return !(set[t.uan] && OPEN_STATES.indexOf(t.state) >= 0); });
    return { removed: before - master.employees.length, tasksRemoved: tShort(tBefore, master.tasks.length) };
  }
  function tShort(a, b) { return a - b; }
  function upsertTask(master, uan, exitDate, reason, now) {
    var t = null; master.tasks.forEach(function (x) { if (x.uan === uan && x.state !== 'dismissed' && !t) t = x; });
    if (t) {
      var changed = t.exitDate !== exitDate || t.reason !== reason;
      if (changed) { t.exitDate = exitDate; t.reason = reason; t.updatedAt = now; if (t.state === 'generated' || t.state === 'completed') t.state = 'pending'; t.history.push({ at: now, state: t.state, note: 'Exit details changed' }); }
      return t;
    }
    t = { id: 'X' + uan + '-' + String(now).replace(/\D/g, '').slice(0, 14), uan: uan, exitDate: exitDate, reason: reason, state: 'pending', createdAt: now, updatedAt: now, note: '', file: '', history: [{ at: now, state: 'pending', note: 'Exit recorded' }] };
    master.tasks.push(t); return t;
  }
  /* exit for one or many employees. Recording an exit does NOT mean the Exit ECR was filed. */
  function markExit(master, uans, exitDate, reason, by, now) {
    var d = parseDate(exitDate), r = str(reason, 1).toUpperCase(), issues = [], done = [];
    if (!d) issues.push({ type: 'Error', field: 'Date of exit', code: 'EXT-E102', message: '[EXT-E102] Exit date must be a real date.' });
    if (!EXIT_CODES[r]) issues.push({ type: 'Error', field: 'Reason', code: 'EXT-E103', message: '[EXT-E103] Reason code must be one of R, D, S, P, C or A.' });
    if (!uans || !uans.length) issues.push({ type: 'Error', field: 'Employees', code: 'EXT-E107', message: '[EXT-E107] Select at least one employee.' });
    if (issues.length) return { ok: false, issues: issues, done: done };
    var bad = [];
    uans.forEach(function (u) {
      var emp = find(master, u);
      if (!emp) { bad.push({ type: 'Error', field: 'UAN', code: 'EMP-E108', message: '[EMP-E108] ' + u + ' is not in the Employee Master.' }); return; }
      if (emp.doj && d < emp.doj) { bad.push({ type: 'Error', field: 'Date of exit', code: 'EXT-E106', message: '[EXT-E106] ' + emp.name + ': exit date is earlier than the date of joining.' }); return; }
    });
    if (bad.length) return { ok: false, issues: bad, done: done };
    uans.forEach(function (u) { var res = editEmployee(master, u, { doe: d, exitReason: r }, by, now); if (res.ok) done.push(u); });
    return { ok: true, issues: [], done: done, tasks: master.tasks.filter(function (t) { return done.indexOf(t.uan) >= 0 && OPEN_STATES.indexOf(t.state) >= 0; }) };
  }
  function setTask(master, id, state, note, now, file) {
    var t = null; master.tasks.forEach(function (x) { if (x.id === id) t = x; });
    if (!t || TASK_STATES.indexOf(state) < 0) return null;
    if (state === 'dismissed' && !str(note, 200)) return null; /* a reason is recorded */
    t.state = state; t.note = str(note, 200) || t.note; t.updatedAt = now; if (file) t.file = str(file, 80);
    t.history.push({ at: now, state: state, note: str(note, 200) }); return t;
  }
  function openTasks(master) { return master.tasks.filter(function (t) { return OPEN_STATES.indexOf(t.state) >= 0; }); }
  function taskCounts(master) { var c = { pending: 0, generated: 0, completed: 0, 'needs correction': 0, dismissed: 0 }; master.tasks.forEach(function (t) { c[t.state] = (c[t.state] || 0) + 1; }); return c; }

  /* An exited employee is in the month of exit and in no later month. Joining month included, earlier months not. */
  function monthStatus(emp, wm) {
    if (emp.doj && ym(emp.doj) > wm) return 'not joined yet';
    if (emp.doe && ym(emp.doe) < wm) return 'exited earlier';
    return 'eligible';
  }
  function eligible(master, wm) { return master.employees.filter(function (e) { return monthStatus(e, wm) === 'eligible'; }); }
  function exitedBefore(master, wm) { var s = {}; master.employees.forEach(function (e) { if (monthStatus(e, wm) === 'exited earlier') s[e.uan] = e; }); return s; }

  var WAGE_KEYS = ['gross', 'pf', 'pension', 'edli', 'ncp', 'refund'];
  /* rows to add for eligible employees that are not in the month yet; wages come only from an earlier month the user approves */
  function rowsToLoad(master, wm, existingRows, prevRows) {
    var have = {}; (existingRows || []).forEach(function (r) { have[String(r.uan).trim()] = 1; });
    var prev = {}; (prevRows || []).forEach(function (r) { prev[String(r.uan).trim()] = r; });
    var out = [];
    eligible(master, wm).forEach(function (e) {
      if (have[e.uan]) return;
      var p = prev[e.uan], row = { uan: e.uan, name: e.name, gross: '', pf: '', pension: '', edli: '', employeePF: '', eps: '', employerEPF: '', ncp: '0', refund: '0', ageAbove58: false };
      if (p) { WAGE_KEYS.forEach(function (k) { row[k] = p[k] == null ? row[k] : p[k]; }); row.ageAbove58 = !!p.ageAbove58; }
      var a = age58(e.dob, wm); if (a === 'above') row.ageAbove58 = true; else if (a === 'below') row.ageAbove58 = false;
      out.push(row);
    });
    return out;
  }
  function numv(v) { var n = parseFloat(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(n) ? n : 0; }
  /* new, missing and materially changed employees between two months. Review alerts only: nothing is changed. */
  function compare(prevRows, curRows, pct) {
    pct = pct == null ? 20 : pct;
    var pm = {}, cm = {}; (prevRows || []).forEach(function (r) { pm[String(r.uan).trim()] = r; }); (curRows || []).forEach(function (r) { cm[String(r.uan).trim()] = r; });
    var added = [], missing = [], changed = [];
    Object.keys(cm).forEach(function (u) { if (!pm[u]) added.push({ uan: u, name: cm[u].name }); else {
      var a = numv(pm[u].gross), b = numv(cm[u].gross), ch = a === 0 ? (b === 0 ? 0 : 100) : (b - a) * 100 / a;
      if (Math.abs(ch) >= pct) changed.push({ uan: u, name: cm[u].name, prevGross: a, curGross: b, pct: Math.round(ch * 10) / 10 });
      else if (numv(pm[u].pf) !== numv(cm[u].pf) && Math.abs(ch) < pct) { /* contribution wage moved without a gross move: still a change of note */ }
    } });
    Object.keys(pm).forEach(function (u) { if (!cm[u]) missing.push({ uan: u, name: pm[u].name }); });
    return { added: added, missing: missing, changed: changed, prevCount: Object.keys(pm).length, curCount: Object.keys(cm).length };
  }
  /* bulk percentage revision of the wage inputs, as a preview; the caller applies it after confirmation */
  function revisePreview(rows, pct) {
    var f = 1 + pct / 100, out = [];
    rows.forEach(function (r, i) { var n = { i: i, uan: r.uan, name: r.name }; ['gross', 'pf', 'pension', 'edli'].forEach(function (k) { var v = numv(r[k]); n[k + 'Old'] = r[k]; n[k + 'New'] = r[k] === '' || r[k] == null ? '' : String(Math.round(v * f)); }); out.push(n); });
    return out;
  }

  /* migration: build the master from the wage-month rows that already exist. Nothing is guessed: unknown dates stay blank. */
  function fromRows(periods, currentKey, currentRows) {
    var all = {}, months = Object.keys(periods || {}); if (currentKey && currentRows && currentRows.length) { all[currentKey] = currentRows; }
    months.forEach(function (k) { if (periods[k] && Array.isArray(periods[k].rows)) all[k] = periods[k].rows; });
    var keys = Object.keys(all).sort(), by = {}, conflicts = [], skipped = [];
    keys.forEach(function (k) { all[k].forEach(function (r) {
      var u = String(r.uan == null ? '' : r.uan).replace(/\s+/g, '');
      if (!uanOk(u)) { skipped.push({ month: k, uan: u, name: str(r.name, 100) }); return; }
      var n = str(r.name, 100);
      if (!by[u]) by[u] = { uan: u, name: n, first: k, last: k, names: {}, months: 0 };
      var b = by[u]; b.last = k; b.months++; if (n) { b.name = n; b.names[n.toUpperCase()] = n; }
    }); });
    var emps = Object.keys(by).sort().map(function (u) { var b = by[u]; if (Object.keys(b.names).length > 1) conflicts.push({ uan: u, names: Object.keys(b.names).map(function (x) { return b.names[x]; }), kept: b.name }); return { uan: u, memberId: '', name: b.name, doj: '', doe: '', status: 'Active', exitReason: '', createdAt: '', history: [], firstMonth: b.first, lastMonth: b.last, monthsSeen: b.months }; });
    return { employees: emps, conflicts: conflicts, skipped: skipped, months: keys.length };
  }
  function applyMigration(master, preview, by, now) {
    var n = 0; preview.employees.forEach(function (e) { if (find(master, e.uan)) return; master.employees.push({ uan: e.uan, memberId: '', name: e.name, doj: '', doe: '', status: 'Active', exitReason: '', createdAt: now, history: [{ at: now, field: 'record', from: '', to: 'created from existing payroll rows', by: str(by, 80) }] }); n++; });
    return n;
  }

  /* import or bulk update from a table: the caller shows this preview and commits only after confirmation */
  function importPreview(master, rows) {
    var seen = {}, out = { create: [], update: [], same: [], errors: [], issues: [] };
    rows.forEach(function (r, i) {
      var L = i + 1, u = str(r.uan, 20).replace(/\s+/g, '');
      var rec = { uan: u, memberId: str(r.memberId, 30), name: str(r.name, 100), dob: str(r.dob, 20), doj: str(r.doj, 20), doe: str(r.doe, 20), exitReason: str(r.exitReason, 1).toUpperCase() };
      if (rec.doe && !rec.exitReason) rec.exitReason = '';
      if (u && seen[u]) { out.errors.push({ row: L, uan: u, message: '[EMP-E109] Duplicate UAN in the file (also on row ' + seen[u] + ').' }); return; }
      if (u) seen[u] = L;
      var ex = find(master, u), is = validateEmployee(rec, master, !ex);
      var errs = is.filter(function (x) { return x.type === 'Error'; });
      if (errs.length) { out.errors.push({ row: L, uan: u, message: errs.map(function (x) { return x.message; }).join(' ') }); return; }
      is.forEach(function (x) { if (x.type === 'Warning') out.issues.push({ row: L, uan: u, message: x.message }); });
      rec.dob = parseDate(rec.dob); rec.doj = parseDate(rec.doj); rec.doe = parseDate(rec.doe);
      if (!ex) { out.create.push({ row: L, rec: rec }); return; }
      var diffs = []; ['memberId', 'name', 'dob', 'doj', 'doe', 'exitReason'].forEach(function (k) { if (rec[k] !== '' && String(ex[k] || '') !== rec[k]) diffs.push({ field: k, from: ex[k] || '', to: rec[k] }); });
      if (diffs.length) out.update.push({ row: L, uan: u, rec: rec, diffs: diffs }); else out.same.push({ row: L, uan: u });
    });
    return out;
  }
  function commitImport(master, prev, by, now) {
    var c = 0, u = 0;
    prev.create.forEach(function (x) { var r = addEmployee(master, x.rec, by, now); if (r.ok) c++; });
    prev.update.forEach(function (x) { var ch = {}; x.diffs.forEach(function (d) { ch[d.field] = d.to; }); var r = editEmployee(master, x.uan, ch, by, now); if (r.ok) u++; });
    return { created: c, updated: u };
  }

  /* ECR file names (owner's convention): M, E or A + the establishment code saved for the selected establishment.
     Only letters and digits are kept so the name is a valid file name on every system. */
  var PREFIX = { 'Monthly ECR': 'M', 'Exit ECR': 'E', 'Arrear ECR': 'A' };
  function codeForFile(code) { return String(code == null ? '' : code).replace(/[^A-Za-z0-9]/g, '').toUpperCase(); }
  function ecrFileName(type, code) {
    var p = PREFIX[type], c = codeForFile(code);
    if (!p) return { ok: false, error: '[FILE-E101] Unknown ECR type.' };
    if (!c) return { ok: false, error: '[FILE-E102] The establishment has no EPF code, so the file name cannot be made. Enter the code on the Establishments page.' };
    return { ok: true, name: p + c + '.txt', prefix: p, code: c };
  }

  /* employee checks that go beyond the file format. Warnings only: nothing is changed. */
  function checks(master, others, rows, wm) {
    var out = [], byU = {}, mids = {}; rows = rows || [];
    function add(code, uan, name, msg) { out.push({ code: code, uan: uan || '', name: name || '', message: '[' + code + '] ' + msg }); }
    rows.forEach(function (r) { byU[String(r.uan).trim()] = r; });
    master.employees.forEach(function (e) { var m = str(e.memberId, 30).toUpperCase(); if (m) { (mids[m] = mids[m] || []).push(e); } });
    Object.keys(mids).forEach(function (m) { if (mids[m].length > 1) mids[m].forEach(function (e) { add('CHK-W402', e.uan, e.name, 'Member ID ' + m + ' is used by ' + mids[m].length + ' employees in this establishment.'); }); });
    var othersBy = {}; (others || []).forEach(function (o) { (o.master && o.master.employees || []).forEach(function (e) { if (e.status !== 'Exited' && !e.doe) (othersBy[e.uan] = othersBy[e.uan] || []).push(o.name || o.code); }); });
    master.employees.forEach(function (e) { if (e.status !== 'Exited' && !e.doe && othersBy[e.uan]) add('CHK-W401', e.uan, e.name, 'This UAN is also active in another establishment (' + othersBy[e.uan].join(', ') + '). Check for a transfer that was not recorded as an exit.'); });
    var inMaster = {}; master.employees.forEach(function (e) { inMaster[e.uan] = e; });
    rows.forEach(function (r) { var u = String(r.uan).trim(), e = inMaster[u];
      if (!e) { add('CHK-W403', u, r.name, 'This employee is in the wage month but not in the Employee Master.'); return; }
      var st = monthStatus(e, wm);
      if (st === 'not joined yet') add('CHK-W405', u, r.name, 'Date of joining ' + dmy(e.doj) + ' is after this wage month.');
      if (st === 'exited earlier') add('CHK-W407', u, r.name, 'Exited on ' + dmy(e.doe) + ', before this wage month.');
      var a58 = age58(e.dob, wm);
      if (a58 === 'above' && !r.ageAbove58) add('CHK-W408', u, r.name, 'Date of birth ' + dmy(e.dob) + ' means this employee is above 58, but the row is not marked above 58. EPS is not payable above 58.');
      if (a58 === 'below' && r.ageAbove58) add('CHK-W408', u, r.name, 'Marked above 58, but the date of birth ' + dmy(e.dob) + ' shows the employee is not yet 58 in this wage month.');
      if (a58 === 'turns') add('CHK-W409', u, r.name, 'Completes 58 years on ' + dmy(String(+e.dob.slice(0, 4) + 58) + e.dob.slice(4)) + ' in this wage month. Check EPS for this month before you generate the file.');
      if (r.ageAbove58 && numv(r.pension) > 0) add('CHK-W406', u, r.name, 'Marked above 58, so pension wages are exported as 0 although ' + r.pension + ' is entered.'); });
    eligible(master, wm).forEach(function (e) { if (!byU[e.uan]) add('CHK-W404', e.uan, e.name, 'Eligible this month but not in the wage month. Load it or record the exit.'); });
    return out;
  }
  /* masking for screens and general reports */
  function maskName(n) { n = String(n || ''); return n.length <= 2 ? n.slice(0, 1) + '*' : n.slice(0, 2) + '*'.repeat(Math.min(8, n.length - 2)); }
  function summary(master, wm) {
    var a = 0, x = 0; master.employees.forEach(function (e) { if (e.status === 'Exited') x++; else a++; });
    var c = taskCounts(master);
    return { total: master.employees.length, active: a, exited: x, eligibleThisMonth: wm ? eligible(master, wm).length : null, openTasks: c.pending + c['needs correction'], tasks: c };
  }

  var api = { SCHEMA: SCHEMA, EXIT_CODES: EXIT_CODES, TASK_STATES: TASK_STATES, OPEN_STATES: OPEN_STATES, CRITICAL: CRITICAL, parseDate: parseDate, matchUpload: matchUpload, dmy: dmy, ym: ym, uanOk: uanOk, maskUan: maskUan, maskName: maskName,
    newMaster: newMaster, cleanMaster: cleanMaster, find: find, validateEmployee: validateEmployee, addEmployee: addEmployee, editEmployee: editEmployee, upsertTask: upsertTask, deleteEmployees: deleteEmployees, markExit: markExit, setTask: setTask,
    openTasks: openTasks, taskCounts: taskCounts, monthStatus: monthStatus, eligible: eligible, exitedBefore: exitedBefore, rowsToLoad: rowsToLoad, compare: compare, revisePreview: revisePreview,
    age58: age58, fromRows: fromRows, applyMigration: applyMigration, importPreview: importPreview, commitImport: commitImport, ecrFileName: ecrFileName, checks: checks, codeForFile: codeForFile, summary: summary };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TPFMaster = api;
})(typeof window !== 'undefined' ? window : globalThis);
