/* TECHMIN Bank Reconciliation v2.0.0 — hub edition layer.
 * Adds, around the unchanged v1.2.0 workspace: signed-in identity on the audit trail (via the shared Techmin sign-in gate),
 * visible save status, first-run storage set-up with an optional save folder, scoped and checksummed JSON backups,
 * restore with preview / dry run / conflict choice, employee profiles, download counting, demo isolation,
 * and Help / Error codes / Disclaimer pages. The accounting engine is not touched.
 */
import { onSave, savesPending, isDemoMode, setDemoMode, saveState, clearState } from './storage.js';
import { APP_VERSION, STRATEGIES, buildBackup, parseBackup, planRestore, projectIdsForScope, buildManifest, isDemoState, MAX_RESTORE_BYTES } from './backup.js';
import { ERROR_CODES, errorInfo } from './error-codes.js';

const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nowISO = () => new Date().toISOString();
const uid = p => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`.toUpperCase();
const DATA_NOTICE = 'Your reconciliation data stays on your computer: in this browser and, if you choose one, in a folder on your computer. Techmin does not receive your bank statements or ledgers. Keeping and checking backups is your responsibility; Techmin is not responsible for data lost because backups were not kept, browser data was cleared, a device was lost or used by someone else, or the browser does not support the chosen storage.';
const EVENTS_KEY = 'techmin-bank-recon-events';
const FOLDER_DB = 'techmin-bank-recon-folder';
const FOLDER_FILE = 'TECHMIN-Bank-Reconciliation-workspace.json';
const ROLES = ['Owner', 'Administrator', 'Accountant', 'Reviewer', 'Read-only'];

export function initEdition({ state, persist, toast }) {
  const demo = isDemoMode();
  state.workspaceId ||= uid('WS');
  state.employees ||= []; state.projectAssignments ||= {}; state.downloadCounts ||= {}; state.edition ||= {};
  const S = { saving: false, failed: false, lastSaved: null, folder: null, folderState: 'none', folderSaved: null, folderTimer: null, account: null };

  /* ---------------- identity ---------------- */
  const gate = () => window.TGATE;
  function account() { try { return gate()?.signedIn?.() ? gate().account() : null; } catch (e) { return null; } }
  function acting() { return (state.employees || []).find(e => e.id === state.actingEmployeeId && e.status === 'ACTIVE') || null; }
  function actorLabel() {
    const a = S.account || account();
    const base = a ? `${a.name || a.email} <${a.email}>` : (demo ? 'DEMO user (not signed in)' : 'Not signed in');
    const e = acting();
    return e ? `${base} as ${e.name} (${e.role})` : base;
  }
  function applyActor() { state.auditUser = actorLabel(); const el = $('actorChip'); if (el) el.textContent = actorLabel(); }
  document.addEventListener('tg-auth', ev => { S.account = ev.detail?.state === 'in' ? ev.detail.account : null; applyActor(); if (S.account) { flushEvents(); syncCounts(); maybeWizard(); } });
  function audit(action, details = {}) { state.audit ||= []; state.audit.unshift({ id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, at: nowISO(), action, actor: actorLabel(), details }); state.audit = state.audit.slice(0, 5000); }

  /* ---------------- save status ---------------- */
  onSave('before', st => {
    S.saving = true; paintStatus();
    // Stamp the verified actor on audit entries the v1.2.0 code created without one (newest entries are at the front).
    const label = actorLabel();
    for (const list of [st.audit]) if (Array.isArray(list)) for (let i = 0; i < Math.min(list.length, 200); i++) { if (list[i] && !list[i].actor) list[i].actor = label; }
    try { tickAudit(st.audit); } catch (e) { /* counting must never block saving */ }
  });
  onSave('after', ok => {
    S.saving = savesPending() > 0; S.failed = !ok; if (ok) S.lastSaved = new Date();
    paintStatus();
    if (!ok) toast('[TBR-STO-001] Your last change could not be saved in this browser. Download a backup now.');
    if (ok && S.folder && !isDemoMode()) scheduleFolderWrite();
  });
  function paintStatus() {
    const el = $('saveStatus'); if (!el) return;
    let text, cls;
    if (S.failed) { text = 'Save failed — download a backup'; cls = 'bad'; }
    else if (S.saving) { text = 'Saving…'; cls = 'busy'; }
    else if (!navigator.onLine) { text = S.lastSaved ? `Offline · saved in browser ${S.lastSaved.toLocaleTimeString()}` : 'Offline · saving in this browser'; cls = 'warn'; }
    else { text = S.lastSaved ? `Saved ${S.lastSaved.toLocaleTimeString()}` : 'All changes saved'; cls = 'ok'; }
    if (S.folder && !demo) text += S.folderState === 'granted' ? (S.folderSaved ? ` · folder copy ${S.folderSaved.toLocaleTimeString()}` : ' · folder ready') : ' · folder needs permission';
    el.textContent = text; el.className = `save-status ${cls}`;
    el.title = S.failed ? 'The browser refused to store the last change (storage full or blocked). Use Backup now.' : 'Every change is saved in this browser automatically.';
  }
  addEventListener('online', () => { paintStatus(); flushEvents(); });
  addEventListener('offline', paintStatus);
  addEventListener('beforeunload', e => { if (S.saving || S.failed || savesPending() > 0) { e.preventDefault(); e.returnValue = 'Changes are still being saved.'; return e.returnValue; } });
  $('saveStatus')?.addEventListener('click', () => { if (S.failed) openBackup(); });

  /* ---------------- activity sent to the Techmin service ---------------- */
  // Uses the service's existing report.events call: events are tied to the verified signed-in e-mail on the server.
  // Only the kind of action and a file type are sent — never amounts, narrations, account numbers or file contents.
  function queue() { try { return JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]'); } catch (e) { return []; } }
  function setQueue(q) { try { localStorage.setItem(EVENTS_KEY, JSON.stringify(q.slice(-200))); } catch (e) { /* no-op */ } }
  let flushTimer = null;
  function serviceEvent(e, d = '') { if (isDemoMode()) return; const q = queue(); q.push({ e, t: Date.now(), d: String(d).slice(0, 120) }); setQueue(q); clearTimeout(flushTimer); flushTimer = setTimeout(flushEvents, 2500); }
  async function flushEvents() {
    const g = gate(); if (demo || !g?.signedIn?.() || !navigator.onLine) return;
    const q = queue(); if (!q.length) return;
    const batch = q.slice(0, 50);
    try { await g.api('report.events', { events: batch, ver: APP_VERSION, agent: navigator.userAgent.slice(0, 140) }); setQueue(queue().slice(batch.length)); if (queue().length) setTimeout(flushEvents, 1000); }
    catch (err) { /* kept for the next attempt (TBR-AUD-002) */ }
  }
  setInterval(flushEvents, 60000);

  /* ---------------- daily action counts (shared hub mechanism: TGSYNC -> tool.activity) ---------------- */
  // Counts only, by action name and date — the same "Tool activity, last 30 days" figures the other tools send.
  const COUNTS_KEY = 'techmin-bank-recon-counts';
  const seenAudit = new Set((state.audit || []).slice(0, 500).map(a => a?.id).filter(Boolean));
  function tickAudit(list) {
    if (isDemoMode() || !Array.isArray(list)) return;
    let pend; try { pend = JSON.parse(localStorage.getItem(COUNTS_KEY) || '{}'); } catch (e) { pend = {}; }
    let changed = false;
    for (let i = 0; i < Math.min(list.length, 200); i++) {
      const a = list[i]; if (!a?.id || seenAudit.has(a.id)) continue;
      seenAudit.add(a.id);
      const at = Date.parse(a.at || a.timestamp || ''); if (!at || Date.now() - at > 86400000) continue; // entries brought in by a restore are not new activity
      changed = true;
      const cat = String(a.action || 'Other').replace(/_/g, ' ').toLowerCase().replace(/^./, c => c.toUpperCase()).replace(/[^A-Za-z0-9 ]/g, '').slice(0, 30) || 'Other';
      const k = `${new Date().toISOString().slice(0, 10)}|${cat}`; pend[k] = (pend[k] || 0) + 1;
    }
    if (changed) try { localStorage.setItem(COUNTS_KEY, JSON.stringify(pend)); } catch (e) { /* no-op */ }
  }
  async function syncCounts() {
    if (isDemoMode() || typeof window.TGSYNC !== 'function' || !navigator.onLine) return;
    let pend; try { pend = JSON.parse(localStorage.getItem(COUNTS_KEY) || '{}'); } catch (e) { return; }
    const keys = Object.keys(pend).slice(0, 60); if (!keys.length) return;
    const batch = Object.fromEntries(keys.map(k => [k, pend[k]]));
    try {
      await window.TGSYNC('bank-reconciliation', batch);
      let now; try { now = JSON.parse(localStorage.getItem(COUNTS_KEY) || '{}'); } catch (e) { now = {}; }
      for (const k of keys) { now[k] = (now[k] || 0) - batch[k]; if (now[k] <= 0) delete now[k]; }
      localStorage.setItem(COUNTS_KEY, JSON.stringify(now));
    } catch (e) { /* kept for the next attempt */ }
  }
  setInterval(syncCounts, 60000);
  addEventListener('pagehide', () => { syncCounts(); });

  /* ---------------- download counting ---------------- */
  // Every file this tool produces is handed to the browser through an <a download> click, so counting there covers all exports.
  const kindOf = name => (String(name).match(/\.([a-z0-9]+)$/i)?.[1] || 'file').toLowerCase();
  const origClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    try {
      if (this.download) {
        const kind = kindOf(this.download); state.downloadCounts[kind] = (state.downloadCounts[kind] || 0) + 1;
        state.downloadCounts.total = (state.downloadCounts.total || 0) + 1;
        audit('EXPORT_DOWNLOADED', { file: this.download, kind, project: state.project?.name || '' });
        serviceEvent(/backup/i.test(this.download) ? 'backup_download' : 'export_download', kind);
        persist();
      }
    } catch (e) { /* counting must never block the download */ }
    return origClick.call(this);
  };
  function download(name, text, type = 'application/json') {
    const a = document.createElement('a'); const url = URL.createObjectURL(new Blob([text], { type }));
    a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  /* ---------------- modal helper ---------------- */
  function modal(title, html, { wide = false } = {}) {
    closeModal();
    const wrap = document.createElement('div'); wrap.className = 'tbr-modal-back'; wrap.id = 'tbrModal';
    wrap.innerHTML = `<div class="tbr-modal${wide ? ' wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="tbrModalTitle"><div class="tbr-modal-head"><h2 id="tbrModalTitle">${esc(title)}</h2><button class="btn ghost" data-close aria-label="Close">✕</button></div><div class="tbr-modal-body">${html}</div></div>`;
    document.body.appendChild(wrap);
    wrap.addEventListener('click', e => { if (e.target === wrap || e.target.closest('[data-close]')) closeModal(); });
    wrap.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
    setTimeout(() => wrap.querySelector('button:not([data-close]),input,select')?.focus(), 30);
    return wrap;
  }
  function closeModal() { $('tbrModal')?.remove(); }

  /* ---------------- save folder (File System Access API) ---------------- */
  const folderSupported = () => typeof window.showDirectoryPicker === 'function' && window.isSecureContext;
  function folderDB() { return new Promise((res, rej) => { const r = indexedDB.open(FOLDER_DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('h'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  async function folderGet() { try { const db = await folderDB(); return await new Promise(res => { const q = db.transaction('h').objectStore('h').get('dir'); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); } catch (e) { return null; } }
  async function folderPut(h) { const db = await folderDB(); await new Promise((res, rej) => { const tx = db.transaction('h', 'readwrite'); h ? tx.objectStore('h').put(h, 'dir') : tx.objectStore('h').delete('dir'); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
  async function folderPermission(ask = false) {
    if (!S.folder) return 'none';
    try { let p = await S.folder.queryPermission({ mode: 'readwrite' }); if (p !== 'granted' && ask) p = await S.folder.requestPermission({ mode: 'readwrite' }); S.folderState = p; } catch (e) { S.folderState = 'denied'; }
    paintStatus(); renderStorage(); return S.folderState;
  }
  async function chooseFolder() {
    if (!folderSupported()) { toast('[TBR-FLD-001] This browser cannot save to a folder. Use JSON backups.'); return false; }
    try {
      const h = await window.showDirectoryPicker({ id: 'techmin-bank-recon', mode: 'readwrite', startIn: 'documents' });
      S.folder = h; await folderPut(h); await folderPermission(true);
      state.edition.folderName = h.name; audit('SAVE_FOLDER_CHOSEN', { folder: h.name }); await persist(); await writeFolder();
      toast(`Workspace copy will be kept in the folder “${h.name}”.`); return true;
    } catch (e) { if (e?.name !== 'AbortError') toast('[TBR-FLD-003] The folder could not be used. Choose another folder.'); return false; }
  }
  async function forgetFolder() { S.folder = null; S.folderState = 'none'; await folderPut(null); delete state.edition.folderName; audit('SAVE_FOLDER_REMOVED', {}); await persist(); paintStatus(); renderStorage(); }
  function scheduleFolderWrite() { clearTimeout(S.folderTimer); S.folderTimer = setTimeout(writeFolder, 4000); }
  async function writeFolder() {
    if (!S.folder || isDemoMode()) return;
    if ((await folderPermission(false)) !== 'granted') return;
    try {
      const payload = await buildBackup(state, { exportedBy: S.account?.email || '' });
      const fh = await S.folder.getFileHandle(FOLDER_FILE, { create: true });
      const w = await fh.createWritable(); await w.write(JSON.stringify(payload)); await w.close();
      S.folderSaved = new Date(); paintStatus();
    } catch (e) { S.folderState = 'error'; paintStatus(); toast('[TBR-FLD-003] Could not write the workspace copy to your folder.'); }
  }

  /* ---------------- first-run set-up wizard ---------------- */
  function maybeWizard() { if (demo || state.edition.setupDone || $('tbrModal')) return; openWizard(); }
  function openWizard() {
    const fs = folderSupported();
    const w = modal('Set up where your work is kept', `
      <p>${esc(DATA_NOTICE)}</p>
      <ol class="tbr-steps"><li><b>Automatic:</b> every change is saved in this browser as you work. The status at the top shows <i>Saving…</i>, <i>Saved</i> or <i>Save failed</i>.</li>
      <li><b>Optional folder:</b> ${fs ? 'choose a folder on this computer (for example one that your cloud drive backs up). A full workspace copy is written there after each change, while this tab has permission.' : 'this browser cannot write to a folder you choose (folder saving works in Chrome and Edge on a computer). Use JSON backups instead.'}</li>
      <li><b>Your own backups:</b> download a JSON backup regularly and test that it restores. Browsers can clear stored data; a backup file is your safeguard.</li></ol>
      <label class="check-label"><input type="checkbox" id="wizAck"> I understand that keeping and checking backups is my responsibility.</label>
      <div class="button-row">${fs ? '<button class="btn primary" id="wizFolder">Choose a save folder</button>' : ''}<button class="btn secondary" id="wizBrowser">Use this browser + JSON backups</button></div>
      <p class="hint">Browsers cannot pick or write to a folder by themselves — you choose it, and the browser may ask again after a restart. You can change this later in Settings &amp; backup.</p>`);
    const done = async how => { if (!$('wizAck').checked) { toast('Please tick the backup responsibility box first.'); return; } state.edition.setupDone = nowISO(); state.edition.storage = how; audit('STORAGE_SETUP_COMPLETED', { mode: how }); await persist(); closeModal(); renderStorage(); };
    w.querySelector('#wizFolder')?.addEventListener('click', async () => { if (!$('wizAck').checked) return toast('Please tick the backup responsibility box first.'); if (await chooseFolder()) done('FOLDER'); });
    w.querySelector('#wizBrowser').addEventListener('click', () => done('BROWSER'));
  }

  /* ---------------- backup ---------------- */
  function scopeOptions() {
    const companies = [...new Set((state.projects || []).map(r => r.project?.business).filter(Boolean))];
    const projects = (state.projects || []).map(r => [r.id, r.project?.name || r.id]);
    const emps = (state.employees || []).filter(e => e.status !== 'ARCHIVED');
    return { companies, projects, emps };
  }
  function openBackup() {
    const { companies, projects, emps } = scopeOptions();
    const opt = (v, l) => `<option value="${esc(v)}">${esc(l)}</option>`;
    const w = modal('Download a JSON backup', `
      <div class="form-grid"><label>What to back up<select id="bkType"><option value="FULL">Complete workspace (all companies and projects)</option>${companies.length ? '<option value="COMPANY">One company</option>' : ''}${projects.length ? '<option value="PROJECT">One project / bank account period</option>' : ''}${emps.length ? '<option value="EMPLOYEE">Projects assigned to one employee</option>' : ''}</select></label>
      <label id="bkValueWrap" hidden>Select<select id="bkValue"></select></label></div>
      <label class="check-label"><input type="checkbox" id="bkSource" checked> Include imported source rows (needed to re-map columns later)</label>
      <label class="check-label"><input type="checkbox" id="bkAudit" checked> Include the audit trail</label>
      <div id="bkSummary" class="hint"></div>
      <div class="button-row"><button class="btn primary" id="bkGo">Download backup</button></div>
      <p class="hint">The file holds a schema version, the export time, a workspace ID, a list of its contents and a SHA-256 checksum so that a damaged or edited file is refused on restore. It contains your financial data: store it safely.</p>`);
    const fill = () => {
      const t = $('bkType').value, vals = t === 'COMPANY' ? companies.map(c => [c, c]) : t === 'PROJECT' ? projects : t === 'EMPLOYEE' ? emps.map(e => [e.id, `${e.name}${e.code ? ` (${e.code})` : ''}`]) : [];
      $('bkValueWrap').hidden = t === 'FULL'; $('bkValue').innerHTML = vals.map(([v, l]) => opt(v, l)).join(''); summary();
    };
    const summary = () => { const t = $('bkType').value; let n; try { n = projectIdsForScope(state, { type: t, value: $('bkValue').value }).length; } catch (e) { n = 0; } $('bkSummary').textContent = `${n} project(s) will be included.`; };
    $('bkType').onchange = fill; $('bkValue').onchange = summary; fill();
    w.querySelector('#bkGo').onclick = async () => {
      const t = $('bkType').value, value = $('bkValue').value || null;
      const label = t === 'FULL' ? 'Complete workspace' : $('bkValue').selectedOptions[0]?.textContent || '';
      try {
        const payload = await buildBackup(state, { scope: { type: t, value, label }, includeSourceRows: $('bkSource').checked, includeAudit: $('bkAudit').checked, exportedBy: S.account?.email || '', demo });
        const slug = label.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'workspace';
        audit('BACKUP_CREATED', { scope: t, label, projects: payload.manifest.counts.projects, checksum: payload.checksum.value.slice(0, 16) });
        download(`${demo ? 'DEMO-' : ''}TECHMIN-Bank-Reconciliation-backup-${slug}-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload));
        state.edition.lastBackupAt = nowISO(); await persist(); closeModal(); renderStorage(); toast('Backup downloaded. Keep it somewhere safe and test a restore from time to time.');
      } catch (e) { toast(`[${e.code || 'TBR-BAK-001'}] ${e.message}`); }
    };
  }

  /* ---------------- restore ---------------- */
  function openRestore() {
    const w = modal('Restore from a JSON backup', `
      <p>Choose a backup file. Nothing changes until you confirm. Backups from v1.1.0, v1.2.0 and v2.x are accepted.</p>
      <input type="file" id="rsFile" accept="application/json,.json">
      <div id="rsPreview"></div>`, { wide: true });
    w.querySelector('#rsFile').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > MAX_RESTORE_BYTES) return showRestoreError('TBR-STO-002');
      const parsed = await parseBackup(await f.text(), { size: f.size });
      if (!parsed.ok) return showRestoreError(parsed.code, parsed.message);
      if (parsed.demo && !demo) return showRestoreError('TBR-RST-004');
      if (!parsed.demo && demo) return showRestoreError('TBR-RST-004', 'Real backups cannot be opened inside demo mode. Exit demo mode first.');
      renderPreview(parsed, f.name);
    };
  }
  function showRestoreError(code, extra) { const i = errorInfo(code); $('rsPreview').innerHTML = `<div class="tbr-alert bad"><b>[${esc(code)}]</b> ${esc(extra || i?.meaning || '')}<br>${esc(i?.action || '')}</div>`; audit('RESTORE_REJECTED', { code }); persist(); }
  function renderPreview(parsed, fileName) {
    const m = parsed.manifest, c = m.counts || {};
    const current = new Set((state.projects || []).map(r => r.id));
    const rows = (m.projects || []).map(p => `<tr><td>${esc(p.name)}</td><td>${esc(p.company)}</td><td>${esc(p.from)} – ${esc(p.to)}</td><td>${p.bankTransactions}</td><td>${p.ledgerTransactions}</td><td>${current.has(p.id) ? '<span class="pill warn">Already in workspace</span>' : '<span class="pill">New</span>'}</td></tr>`).join('');
    $('rsPreview').innerHTML = `
      <div class="tbr-alert ok">File <b>${esc(fileName)}</b> · format ${esc(parsed.format)} · ${parsed.checksumOk === true ? 'integrity checksum verified' : 'no checksum (made before v2.0.0)'}${parsed.payload.exportedAt ? ` · exported ${esc(new Date(parsed.payload.exportedAt).toLocaleString())}` : ''}${parsed.scope?.label ? ` · scope: ${esc(parsed.scope.label)}` : ''}</div>
      <p>${c.projects || 0} project(s), ${c.bankTransactions || 0} bank and ${c.ledgerTransactions || 0} book transactions, ${c.employees || 0} employee profile(s), ${c.auditEvents || 0} audit event(s).</p>
      <div class="table-wrap"><table><thead><tr><th>Project</th><th>Company</th><th>Period</th><th>Bank rows</th><th>Book rows</th><th>Status</th></tr></thead><tbody>${rows || '<tr><td colspan="6">No projects in this backup.</td></tr>'}</tbody></table></div>
      <fieldset class="tbr-fieldset"><legend>How should it be restored?</legend>
      <label class="check-label"><input type="radio" name="rsStrat" value="${STRATEGIES.MERGE_SKIP}" checked> Add projects that are not in this workspace; keep existing ones unchanged</label>
      <label class="check-label"><input type="radio" name="rsStrat" value="${STRATEGIES.MERGE_OVERWRITE}"> Add new projects and overwrite projects with the same ID</label>
      <label class="check-label"><input type="radio" name="rsStrat" value="${STRATEGIES.REPLACE}"> Replace the whole workspace with this backup</label></fieldset>
      <label class="check-label"><input type="checkbox" id="rsSafety" checked> First download a backup of the current workspace (recommended)</label>
      <div class="button-row"><button class="btn secondary" id="rsDry">Dry run — show the result only</button><button class="btn primary" id="rsGo">Restore</button></div><div id="rsResult" class="hint"></div>`;
    const strat = () => document.querySelector('input[name="rsStrat"]:checked').value;
    const describe = plan => `Result: ${plan.added.length} added, ${plan.overwritten.length} overwritten, ${plan.skipped.length} skipped${plan.removed.length ? `, ${plan.removed.length} removed from this browser` : ''}. Projects after restore: ${(plan.result.projects || []).length}.${plan.skipped.length ? ' [TBR-RST-005] Skipped projects already exist.' : ''}`;
    $('rsDry').onclick = () => { const plan = planRestore(state, parsed.state, strat()); $('rsResult').textContent = 'Dry run (nothing saved). ' + describe(plan); audit('RESTORE_DRY_RUN', { strategy: plan.strategy, added: plan.added.length, overwritten: plan.overwritten.length, skipped: plan.skipped.length }); persist(); };
    $('rsGo').onclick = async () => {
      const plan = planRestore(state, parsed.state, strat());
      const warn = plan.strategy === STRATEGIES.REPLACE ? 'This REPLACES every project in this browser with the backup.' : plan.overwritten.length ? `${plan.overwritten.length} existing project(s) will be overwritten.` : 'Existing projects stay unchanged.';
      if (!confirm(`${describe(plan)}\n\n${warn}\n\nRestore now?`)) return;
      try {
        if ($('rsSafety').checked) { const safety = await buildBackup(state, { exportedBy: S.account?.email || '', demo }); download(`${demo ? 'DEMO-' : ''}TECHMIN-Bank-Reconciliation-before-restore-${new Date().toISOString().slice(0, 19).replace(/:/g, '')}.json`, JSON.stringify(safety)); }
        const result = plan.result;
        result.workspaceId ||= state.workspaceId; result.edition = { ...(state.edition || {}), ...(result.edition || {}) };
        // Keep this browser's download count and the record of the safety backup just made.
        result.downloadCounts = { ...(state.downloadCounts || {}) };
        const recent = (state.audit || []).filter(x => x?.action === 'EXPORT_DOWNLOADED' && Date.now() - Date.parse(x.at || 0) < 60000);
        result.audit = result.audit || [];
        result.audit = [...recent.filter(x => !result.audit.some(y => y?.id === x.id)), ...result.audit];
        result.audit.unshift({ id: `AUD-${Date.now()}-rst`, at: nowISO(), action: 'BACKUP_RESTORED', actor: actorLabel(), details: { strategy: plan.strategy, added: plan.added.length, overwritten: plan.overwritten.length, skipped: plan.skipped.length, sourceFormat: parsed.format, exportedAt: parsed.payload.exportedAt || '' } });
        const ok = await saveState(result);
        if (!ok) throw Object.assign(new Error('Browser storage could not save the restored data.'), { code: 'TBR-STO-001' });
        serviceEvent('import_data', 'restore');
        await new Promise(r => setTimeout(r, 300)); location.reload();
      } catch (e) { toast(`[${e.code || 'TBR-STO-002'}] Restore failed: ${e.message}`); }
    };
  }

  /* ---------------- employees ---------------- */
  function renderTeam() {
    const host = $('teamWorkspace'); if (!host) return;
    const emps = state.employees || [], show = state.edition.showArchived ? emps : emps.filter(e => e.status !== 'ARCHIVED');
    const projects = state.projects || [];
    const empOpts = sel => `<option value="">— Not assigned —</option>${emps.filter(e => e.status === 'ACTIVE').map(e => `<option value="${esc(e.id)}"${sel === e.id ? ' selected' : ''}>${esc(e.name)}${e.code ? ` (${esc(e.code)})` : ''}</option>`).join('')}`;
    host.innerHTML = `
      <div class="tbr-alert">Employee profiles record who prepares and reviews each reconciliation. <b>A profile does not create a login.</b> Sign-in is per person with their own e-mail; do not share one sign-in among several employees. Role labels are recorded on the audit trail; they do not restrict what can be done in this browser.</div>
      <div class="grid-two">
      <article class="panel"><h2 id="empFormTitle">Add employee</h2><input type="hidden" id="empId">
        <div class="form-grid"><label>Name *<input id="empName" autocomplete="off" maxlength="80"></label><label>Employee code<input id="empCode" maxlength="20"></label>
        <label>Designation<input id="empDesig" maxlength="60"></label><label>Department<input id="empDept" maxlength="60"></label>
        <label>Role on reconciliations<select id="empRole">${ROLES.map(r => `<option>${r}</option>`).join('')}</select></label><label>Joining date<input id="empJoin" type="date"></label>
        <label>Work e-mail (optional)<input id="empEmail" type="email" maxlength="120"></label><label>Phone (optional)<input id="empPhone" maxlength="20"></label></div>
        <p class="hint">Keep only what you need. Do not record PAN, Aadhaar, bank details or passwords here.</p>
        <div class="button-row"><button class="btn primary" id="empSave">Save employee</button><button class="btn ghost" id="empReset">Clear form</button></div></article>
      <article class="panel"><h2>Who is working now</h2><label>Acting employee (shown on audit entries)<select id="empActing">${empOpts(state.actingEmployeeId)}</select></label><p class="hint">Audit entries show your signed-in e-mail and, if chosen, the employee you are acting as.</p><div class="settings-row"><span>Signed in as</span><strong id="actorChip">${esc(actorLabel())}</strong></div></article></div>
      <article class="panel"><div class="panel-head"><div><h2>Employees</h2><p>${emps.filter(e => e.status === 'ACTIVE').length} active, ${emps.filter(e => e.status === 'INACTIVE').length} inactive, ${emps.filter(e => e.status === 'ARCHIVED').length} archived</p></div><label class="check-label"><input type="checkbox" id="empShowArch"${state.edition.showArchived ? ' checked' : ''}> Show archived</label></div>
      <div class="table-wrap">${show.length ? `<table><thead><tr><th>Name</th><th>Code</th><th>Designation / department</th><th>Role</th><th>Joined</th><th>Status</th><th>Projects</th><th></th></tr></thead><tbody>${show.map(e => { const n = Object.values(state.projectAssignments || {}).filter(x => x === e.id).length; return `<tr><td><b>${esc(e.name)}</b>${e.email ? `<div class="hint">${esc(e.email)}</div>` : ''}</td><td>${esc(e.code)}</td><td>${esc([e.designation, e.department].filter(Boolean).join(' · '))}</td><td>${esc(e.role)}</td><td>${esc(e.joiningDate)}</td><td><span class="pill ${e.status === 'ACTIVE' ? '' : 'warn'}">${esc(e.status)}</span></td><td>${n}</td><td class="nowrap"><button class="action-link" data-emp-edit="${esc(e.id)}">Edit</button> ${e.status === 'ACTIVE' ? `<button class="action-link" data-emp-status="${esc(e.id)}:INACTIVE">Deactivate</button>` : `<button class="action-link" data-emp-status="${esc(e.id)}:ACTIVE">Reactivate</button>`} ${e.status !== 'ARCHIVED' ? `<button class="action-link" data-emp-status="${esc(e.id)}:ARCHIVED">Archive</button>` : ''} <button class="action-link" data-emp-backup="${esc(e.id)}">Backup</button></td></tr>`; }).join('')}</tbody></table>` : '<div class="empty-state">No employee profiles yet. Add the people who prepare or review reconciliations.</div>'}</div></article>
      <article class="panel"><h2>Project assignments</h2>${projects.length ? `<div class="table-wrap"><table><thead><tr><th>Project</th><th>Company</th><th>Period</th><th>Assigned to</th></tr></thead><tbody>${projects.map(r => `<tr><td>${esc(r.project?.name || r.id)}</td><td>${esc(r.project?.business)}</td><td>${esc(r.project?.from)} – ${esc(r.project?.to)}</td><td><select data-assign="${esc(r.id)}">${empOpts(state.projectAssignments?.[r.id])}</select></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty-state">Create a reconciliation project first.</div>'}</article>`;
    const val = id => $(id).value.trim();
    $('empSave').onclick = async () => {
      const id = val('empId'), name = val('empName'), code = val('empCode');
      if (!name) return toast('[TBR-EMP-001] Employee name is required.');
      if (code && emps.some(e => e.code && e.code.toLowerCase() === code.toLowerCase() && e.id !== id)) return toast('[TBR-EMP-002] This employee code is already used.');
      const rec = { name, code, designation: val('empDesig'), department: val('empDept'), role: $('empRole').value, joiningDate: val('empJoin'), email: val('empEmail'), phone: val('empPhone'), updatedAt: nowISO() };
      if (id) { const e = emps.find(x => x.id === id); Object.assign(e, rec); audit('EMPLOYEE_UPDATED', { id, name }); }
      else { const e = { id: uid('EMP'), status: 'ACTIVE', createdAt: nowISO(), ...rec }; emps.push(e); audit('EMPLOYEE_CREATED', { id: e.id, name, role: e.role }); }
      await persist(); renderTeam(); toast('Employee saved.');
    };
    $('empReset').onclick = () => renderTeam();
    $('empActing').onchange = async e => { state.actingEmployeeId = e.target.value || null; applyActor(); audit('ACTING_EMPLOYEE_CHANGED', { employee: acting()?.name || '' }); await persist(); };
    $('empShowArch').onchange = e => { state.edition.showArchived = e.target.checked; persist(); renderTeam(); };
    host.querySelectorAll('[data-emp-edit]').forEach(b => b.onclick = () => {
      const e = emps.find(x => x.id === b.dataset.empEdit); if (!e) return;
      $('empFormTitle').textContent = `Edit ${e.name}`; $('empId').value = e.id; $('empName').value = e.name || ''; $('empCode').value = e.code || ''; $('empDesig').value = e.designation || ''; $('empDept').value = e.department || ''; $('empRole').value = e.role || 'Accountant'; $('empJoin').value = e.joiningDate || ''; $('empEmail').value = e.email || ''; $('empPhone').value = e.phone || ''; $('empName').focus();
    });
    host.querySelectorAll('[data-emp-status]').forEach(b => b.onclick = async () => {
      const [id, to] = b.dataset.empStatus.split(':'); const e = emps.find(x => x.id === id); if (!e) return;
      if (to === 'ARCHIVED' && !confirm(`Archive ${e.name}? Their project assignments are removed; the audit trail keeps their history.`)) return;
      e.status = to; e.updatedAt = nowISO();
      if (to !== 'ACTIVE') { for (const [pid, emp] of Object.entries(state.projectAssignments)) if (emp === id) delete state.projectAssignments[pid]; if (state.actingEmployeeId === id) state.actingEmployeeId = null; }
      audit(to === 'ACTIVE' ? 'EMPLOYEE_REACTIVATED' : to === 'ARCHIVED' ? 'EMPLOYEE_ARCHIVED' : 'EMPLOYEE_DEACTIVATED', { id, name: e.name });
      applyActor(); await persist(); renderTeam();
    });
    host.querySelectorAll('[data-emp-backup]').forEach(b => b.onclick = () => { openBackup(); $('bkType').value = 'EMPLOYEE'; $('bkType').onchange(); $('bkValue').value = b.dataset.empBackup; $('bkValue').onchange(); });
    host.querySelectorAll('[data-assign]').forEach(s => s.onchange = async () => {
      const pid = s.dataset.assign, emp = s.value; if (emp) state.projectAssignments[pid] = emp; else delete state.projectAssignments[pid];
      audit('PROJECT_ASSIGNED', { project: pid, employee: emps.find(e => e.id === emp)?.name || '(none)' }); await persist(); renderTeam();
    });
  }

  /* ---------------- settings: storage panel ---------------- */
  function renderStorage() {
    const host = $('storagePanel'); if (!host) return;
    const fs = folderSupported(), dc = state.downloadCounts || {};
    host.innerHTML = `<h2>Saving, folder and backups</h2>
      <div class="settings-row"><span>Mode</span><strong>${demo ? 'DEMO — separate demo storage in this tab' : 'Saved automatically in this browser'}</strong></div>
      <div class="settings-row"><span>Save folder</span><strong>${demo ? 'Not used in demo mode' : S.folder ? `${esc(S.folder.name)} — ${S.folderState === 'granted' ? 'active' : 'permission needed'}` : fs ? 'Not chosen' : 'Not supported in this browser'}</strong></div>
      <div class="settings-row"><span>Last JSON backup</span><strong>${state.edition.lastBackupAt ? esc(new Date(state.edition.lastBackupAt).toLocaleString()) : 'Never — download one now'}</strong></div>
      <div class="settings-row"><span>Files downloaded from this workspace</span><strong>${dc.total || 0}${Object.keys(dc).filter(k => k !== 'total').length ? ` (${Object.entries(dc).filter(([k]) => k !== 'total').map(([k, v]) => `${esc(k)} ${v}`).join(', ')})` : ''}</strong></div>
      <div class="button-row">${!demo && fs ? `<button class="btn secondary" id="stChoose">${S.folder ? 'Change folder' : 'Choose save folder'}</button>` : ''}${!demo && S.folder && S.folderState !== 'granted' ? '<button class="btn primary" id="stAllow">Allow folder again</button>' : ''}${!demo && S.folder ? '<button class="btn ghost" id="stForget">Stop using folder</button>' : ''}<button class="btn ghost" id="stWizard">Storage set-up guide</button></div>
      <p class="hint">${esc(DATA_NOTICE)}</p>`;
    $('stChoose')?.addEventListener('click', chooseFolder);
    $('stAllow')?.addEventListener('click', async () => { if ((await folderPermission(true)) === 'granted') { await writeFolder(); toast('Folder access allowed.'); } else toast('[TBR-FLD-002] Folder permission was not given.'); });
    $('stForget')?.addEventListener('click', forgetFolder);
    $('stWizard').addEventListener('click', openWizard);
  }

  /* ---------------- demo mode ---------------- */
  function demoBanner() {
    if (!demo) return;
    const b = document.createElement('div'); b.className = 'demo-banner'; b.setAttribute('role', 'status');
    b.innerHTML = '<strong>DEMO MODE</strong> — fictional companies (Malabar Trading Co., Cochin Services LLP). NOT REAL DATA · NOT A REAL PAYMENT. Kept apart from your workspace, in this tab only. <button class="btn ghost" id="demoReset">Reset demo</button> <button class="btn secondary" id="demoExit">Exit demo</button>';
    document.body.prepend(b);
    document.body.classList.add('tbr-demo'); const pv = document.querySelector('.privacy'); if (pv) pv.innerHTML = '<i></i> DEMO DATA · not your workspace';
    $('demoExit').onclick = () => { setDemoMode(false); location.reload(); };
    $('demoReset').onclick = async () => { if (!confirm('Reset the demo to its original state? Only demo data is affected.')) return; await clearState(); setDemoMode(true); $('loadDemoBtn').dataset.skipConfirm = '1'; $('loadDemoBtn').click(); };
  }

  /* ---------------- help, error codes, disclaimer ---------------- */
  function renderHelp() {
    const host = $('helpWorkspace'); if (!host) return;
    const steps = [
      ['Sign in', 'Register once with your e-mail; each sign-in uses a one-time code sent to that e-mail. Codes expire quickly and work once.'],
      ['Set up saving', 'On first use choose a save folder (Chrome/Edge) or browser storage with regular JSON backups. Watch the save status at the top.'],
      ['Add employees (optional)', 'Team & employees: record who prepares and reviews. Choose who is acting now so the audit trail shows it.'],
      ['Create a project', 'Reconciliation project: company, bank, account nickname, bank ledger name, period, opening and closing balances. One project per bank account per period; add as many companies and accounts as you need.'],
      ['Import files', 'Import the bank statement and the book ledger (CSV, XLS or XLSX). Tally exports are imported as files — there is no live Tally connection.'],
      ['Confirm the ledger mapping', 'Ledger mapping centre: confirm which ledger is the bank account and check the column mapping.'],
      ['Run matching and review', 'Matching proposes exact-reference, amount/date, narration and bounded grouped matches, each with a score and a reason. Ambiguous candidates are never matched automatically. Approve, reject or match manually.'],
      ['Bank charges, interest, cheques, suspense', 'Bank rules and Advanced operations suggest classifications, track cheques and suspense items with ageing. Adjustments are suggestions only — nothing is posted to your books.'],
      ['BRS and reports', 'Reports: preview/print the BRS, export CSV, HTML or Excel. Every download is counted and logged.'],
      ['Back up', 'Settings & backup: download a full, company, project or employee backup. Restore shows a preview and a dry run before anything changes.']
    ];
    host.innerHTML = `<article class="panel"><h2>Getting started</h2><ol class="tbr-steps">${steps.map(([t, d]) => `<li><b>${esc(t)}.</b> ${esc(d)}</li>`).join('')}</ol></article>
      <div class="grid-two"><article class="panel"><h2>What is new in v${APP_VERSION}</h2><ul class="tbr-list">
        <li>Available at tools.complypro.co.in with Techmin registration and sign-in by e-mailed code.</li><li>Your verified e-mail is recorded on every audit entry; activity events and daily action counts (never your data) are sent to the Techmin service.</li>
        <li>Save status (Saving / Saved / Offline / Save failed) and a warning before leaving with unsaved changes.</li><li>First-run storage guide with an optional save folder.</li>
        <li>Backups by workspace, company, project or employee, with manifest and SHA-256 checksum; restore with preview, dry run and conflict choice. v1.2.0 backups are accepted.</li>
        <li>Employee profiles, acting-employee on the audit trail and project assignments.</li><li>Demo mode in a separate store with Reset demo — it can no longer replace real data.</li>
        <li>Download counter; Help, Error codes and Disclaimer pages. The v1.2.0 accounting engine is unchanged and passes all its original tests.</li></ul></article>
      <article class="panel"><h2>Support</h2><p>Quote the error code in square brackets when you ask for help. Never send sign-in codes, bank passwords or full account numbers.</p><p>E-mail: <a href="mailto:info@techmincsc.in">info@techmincsc.in</a> · Phone: +91 77361 86827</p><p>Policies: <a href="/legal/terms.html" target="_blank" rel="noopener">Terms of use</a> · <a href="/legal/privacy.html" target="_blank" rel="noopener">Privacy policy</a> · <a href="/legal/refund.html" target="_blank" rel="noopener">Refund policy</a></p><p><b>Documents (version ${APP_VERSION})</b></p><ul class="tbr-list"><li><a href="TECHMIN-Bank-Reconciliation-v2.0.0-Detailed-User-Guide.pdf" target="_blank" rel="noopener">Detailed user guide (PDF)</a> · <a href="TECHMIN-Bank-Reconciliation-v2.0.0-Detailed-User-Guide.docx">Word</a></li><li><a href="TECHMIN-Bank-Reconciliation-v2.0.0-Release-Notes.pdf" target="_blank" rel="noopener">Release notes (PDF)</a></li><li><a href="TECHMIN-Bank-Reconciliation-v2.0.0-Error-Codes-and-Solutions.pdf" target="_blank" rel="noopener">Error codes and solutions (PDF)</a></li><li><a href="TECHMIN-Bank-Reconciliation-v2.0.0-Guide-and-Release-Notes.pdf" target="_blank" rel="noopener">Quick guide and release notes (PDF)</a></li></ul><p class="hint">TECHMIN Bank Reconciliation v${APP_VERSION} by Techmin Wealth Partners.</p></article></div>`;
    const eh = $('errorsWorkspace');
    if (eh) {
      eh.innerHTML = `<article class="panel"><div class="form-grid"><label>Search codes<input id="errSearch" placeholder="Code or words, e.g. RST, checksum, folder"></label></div><div class="table-wrap" id="errTable"></div></article>`;
      const draw = () => { const q = $('errSearch').value.trim().toLowerCase(); const rows = ERROR_CODES.filter(r => !q || r.join(' ').toLowerCase().includes(q)); $('errTable').innerHTML = `<table><thead><tr><th>Code</th><th>Area</th><th>Severity</th><th>What it means</th><th>What to do</th></tr></thead><tbody>${rows.map(r => `<tr><td class="nowrap"><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td><span class="pill ${r[2] === 'CRITICAL' || r[2] === 'ERROR' ? 'warn' : ''}">${esc(r[2])}</span></td><td>${esc(r[3])}</td><td>${esc(r[4])}</td></tr>`).join('')}</tbody></table>`; };
      $('errSearch').oninput = draw; draw();
    }
    const dh = $('disclaimerWorkspace');
    if (dh) dh.innerHTML = `<article class="panel"><h2>Disclaimer</h2><p>TECHMIN Bank Reconciliation is a working aid. It proposes matches and calculates a Bank Reconciliation Statement from the files you import; a qualified person must review every match, adjustment and report before relying on it. It does not post entries to your accounting software; Tally journal XML is a draft that must be tested in a copy of the company first. PDF text extraction and OCR results are for review only. The tool is not an audit and gives no audit opinion.</p></article>
      <article class="panel"><h2>Your data and privacy</h2><p>${esc(DATA_NOTICE)}</p><p>Techmin keeps your registration details (name, firm, e-mail, mobile and the details you give at registration) to provide sign-in and support; new registrations are notified to the Techmin administrator. To see how the tool is used, Techmin also receives, tied to your account: activity events (app opened, file downloaded — file type only, backup downloaded, backup restored) and daily counts of actions by type (for example “Matching run: 3”). Bank statements, ledgers, amounts, narrations, employee profiles and backups are never sent to Techmin.</p><p>Data protection requests (access, correction, deletion of your registration): write to <a href="mailto:info@techmincsc.in">info@techmincsc.in</a>. Full policies: <a href="/legal/terms.html" target="_blank" rel="noopener">terms of use</a> and <a href="/legal/privacy.html" target="_blank" rel="noopener">privacy policy</a>.</p></article>`;
  }

  /* ---------------- wiring ---------------- */
  // Replace the v1.2.0 backup/restore buttons with the scoped, checksummed versions.
  const bk = () => openBackup();
  if ($('backupBtn')) $('backupBtn').onclick = bk;
  if ($('settingsBackup')) $('settingsBackup').onclick = bk;
  if ($('restoreBtn')) $('restoreBtn').onclick = openRestore;
  document.querySelectorAll('.sidebar nav a[data-view]').forEach(a => a.addEventListener('click', () => { const v = a.dataset.view; if (v === 'team') renderTeam(); if (v === 'settings') renderStorage(); }));
  const ver = $('appVersion'); if (ver) ver.textContent = `v${APP_VERSION}`;
  demoBanner(); applyActor(); paintStatus(); renderHelp(); renderTeam(); renderStorage();
  if (!demo) folderGet().then(async h => { if (h) { S.folder = h; await folderPermission(false); } });
  if (!sessionStorage.getItem('tbr-open')) { sessionStorage.setItem('tbr-open', '1'); serviceEvent('app_open', demo ? 'demo' : ''); }
  // The gate may have restored a saved sign-in before this module loaded.
  setTimeout(() => { S.account = account(); applyActor(); let ok = true; try { ok = !gate() || gate().signedIn(); } catch (e) { ok = true; } if (ok) maybeWizard(); flushEvents(); syncCounts(); }, 600);
  return { openBackup, openRestore, audit, actorLabel, manifest: () => buildManifest(state), isDemo: () => demo, isDemoState };
}
