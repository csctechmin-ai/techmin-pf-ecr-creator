/* TECHMIN Bank Reconciliation v2.0.0 — workspace backup and restore (no DOM; runs in the browser and in Node tests).
 * Backup file = { product, schemaVersion, appVersion, exportedAt, workspaceId, demo, scope, manifest, checksum, state }.
 * The checksum is SHA-256 of JSON.stringify(state) exactly as written, so any change to the data after download is detected.
 * v1.1.0 / v1.2.0 backups ({ product, version, exportedAt, state }) are still accepted (no checksum existed then).
 */
export const PRODUCT = 'TECHMIN BANK RECONCILIATION';
export const APP_VERSION = '2.0.0';
export const SCHEMA_VERSION = 2;
export const MAX_RESTORE_BYTES = 100 * 1024 * 1024;
export const STRATEGIES = { REPLACE: 'REPLACE', MERGE_SKIP: 'MERGE_SKIP', MERGE_OVERWRITE: 'MERGE_OVERWRITE' };

// Workspace-level keys that mirror the active project (see saveProjectSnapshot in app.js).
const ACTIVE_KEYS = ['project', 'bankRaw', 'ledgerRaw', 'bankHeaders', 'ledgerHeaders', 'bank', 'ledger', 'ledgerAccounts', 'ledgerWarnings', 'ledgerInspection', 'ledgerPrepared', 'mapping', 'results', 'bankIntegrity', 'mappingValidation', 'cheques', 'suspense', 'importHistory', 'calendar', 'lastSavedReconciliation', 'classificationSuggestions', 'adjustments'];
const EMPTY_ACTIVE = { project: null, bankRaw: [], ledgerRaw: [], bankHeaders: [], ledgerHeaders: [], bank: [], ledger: [], ledgerAccounts: [], ledgerWarnings: [], ledgerInspection: null, ledgerPrepared: [], mapping: null, results: null, bankIntegrity: null, mappingValidation: null, cheques: [], suspense: [], importHistory: [], calendar: {}, lastSavedReconciliation: null, classificationSuggestions: [], adjustments: [] };

export const clone = v => JSON.parse(JSON.stringify(v ?? null));

export async function sha256Hex(text) {
  const data = new TextEncoder().encode(String(text));
  const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export function isDemoState(state, payload) {
  if (payload && payload.demo === true) return true;
  const ps = Array.isArray(state?.projects) ? state.projects : [];
  return ps.some(r => /^DEMO-/i.test(String(r?.id || '')) || /^DEMO\b/i.test(String(r?.project?.business || '')));
}

function projectLabel(r) { const p = r?.project || {}; return p.name || p.business || r?.id || 'Project'; }

export function buildManifest(state) {
  const ps = Array.isArray(state?.projects) ? state.projects : [];
  const projects = ps.map(r => ({ id: r.id, name: projectLabel(r), company: r.project?.business || '', bank: [r.project?.bank, r.project?.nickname].filter(Boolean).join(' · '), from: r.project?.from || '', to: r.project?.to || '', bankTransactions: (r.bank || []).length, ledgerTransactions: (r.ledger || []).length, matchGroups: (r.results?.matches || []).length }));
  return {
    projects,
    counts: {
      projects: ps.length,
      companies: (state?.companies || []).length,
      bankAccounts: (state?.bankAccounts || []).length,
      employees: (state?.employees || []).length,
      bankTransactions: projects.reduce((s, x) => s + x.bankTransactions, 0),
      ledgerTransactions: projects.reduce((s, x) => s + x.ledgerTransactions, 0),
      auditEvents: (state?.audit || []).length
    }
  };
}

/** Select the projects that belong to a backup scope. scope = { type: FULL|COMPANY|PROJECT|EMPLOYEE, value } */
export function projectIdsForScope(state, scope = { type: 'FULL' }) {
  const ps = Array.isArray(state?.projects) ? state.projects : [];
  const t = scope?.type || 'FULL', v = scope?.value;
  if (t === 'FULL') return ps.map(r => r.id);
  if (t === 'COMPANY') return ps.filter(r => (r.project?.business || '') === v).map(r => r.id);
  if (t === 'PROJECT') return ps.filter(r => r.id === v).map(r => r.id);
  if (t === 'EMPLOYEE') { const a = state?.projectAssignments || {}; return ps.filter(r => a[r.id] === v).map(r => r.id); }
  throw new Error(`Unknown backup scope ${t}`);
}

function stripSource(obj) {
  if (!obj || typeof obj !== 'object') return;
  obj.bankRaw = []; obj.ledgerRaw = []; obj.ledgerPrepared = [];
  const strip = rows => Array.isArray(rows) && rows.forEach(x => { if (x && typeof x === 'object') delete x.original; });
  strip(obj.bank); strip(obj.ledger);
  if (obj.results) { strip(obj.results.bank); strip(obj.results.ledger); strip(obj.results.unmatchedBank); strip(obj.results.unmatchedLedger); }
}

/** Returns a new state limited to the scope. Never changes the input. */
export function scopeState(state, { type = 'FULL', value, includeSourceRows = true, includeAudit = true } = {}) {
  const out = clone(state) || {};
  out.bankFileObj = null; out.ledgerFileObj = null;
  const ids = new Set(projectIdsForScope(state, { type, value }));
  if (type !== 'FULL') {
    const all = Array.isArray(out.projects) ? out.projects : [];
    const kept = all.filter(r => ids.has(r.id)), dropped = all.filter(r => !ids.has(r.id));
    out.projects = kept;
    if (!out.project?.id || !ids.has(out.project.id)) Object.assign(out, clone(EMPTY_ACTIVE));
    const companies = new Set(kept.map(r => r.project?.business).filter(Boolean));
    out.companies = (out.companies || []).filter(c => companies.has(c.name));
    out.bankAccounts = (out.bankAccounts || []).filter(b => companies.has(b.company));
    const assign = out.projectAssignments || {};
    out.projectAssignments = Object.fromEntries(Object.entries(assign).filter(([pid]) => ids.has(pid)));
    const empIds = new Set(type === 'EMPLOYEE' ? [value] : Object.values(out.projectAssignments));
    out.employees = (out.employees || []).filter(e => empIds.has(e.id));
    out.mappingProfiles = out.mappingProfiles || [];
    // Audit entries are workspace-wide; keep only those that do not name a project or company outside the scope.
    const foreign = dropped.flatMap(r => [r.id, r.project?.name, r.project?.business]).filter(x => x && !companies.has(x));
    const own = s => !foreign.some(f => s.includes(f));
    const filterAudit = list => (Array.isArray(list) ? list : []).filter(a => own(JSON.stringify(a)));
    out.audit = filterAudit(out.audit);
    out.activity = filterAudit(out.activity);
    for (const r of kept) {
      r.audit = filterAudit(r.audit); r.activity = filterAudit(r.activity);
      // Project records carry their own copy of the registers; limit those to the scope as well.
      if (Array.isArray(r.companies)) r.companies = r.companies.filter(c => companies.has(c.name));
      if (Array.isArray(r.bankAccounts)) r.bankAccounts = r.bankAccounts.filter(b => companies.has(b.company));
      if (Array.isArray(r.projects)) delete r.projects;
    }
    // Last line of defence: nothing in the scoped data may still name a company or project outside the scope.
    const leftovers = foreign.filter(f => JSON.stringify(out).includes(f));
    if (leftovers.length) { const e = new Error(`Scoped backup still refers to data outside the scope (${leftovers.length} item(s)); use a full backup or contact support.`); e.code = 'TBR-BAK-001'; throw e; }
  }
  if (!includeSourceRows) { stripSource(out); (out.projects || []).forEach(stripSource); }
  if (!includeAudit) { out.audit = []; out.activity = []; (out.projects || []).forEach(r => { r.audit = []; r.activity = []; }); }
  return out;
}

export async function buildBackup(state, { scope = { type: 'FULL' }, includeSourceRows = true, includeAudit = true, exportedBy = '', demo = false, now = new Date() } = {}) {
  const scoped = scopeState(state, { ...scope, includeSourceRows, includeAudit });
  if (scope.type !== 'FULL' && !(scoped.projects || []).length) { const e = new Error('The selected backup scope contains no projects.'); e.code = 'TBR-BAK-002'; throw e; }
  const body = JSON.stringify(scoped);
  return {
    product: PRODUCT,
    schemaVersion: SCHEMA_VERSION,
    appVersion: APP_VERSION,
    version: APP_VERSION,
    exportedAt: now.toISOString(),
    workspaceId: state?.workspaceId || '',
    exportedBy: exportedBy || '',
    demo: !!demo || isDemoState(scoped),
    scope: { type: scope.type || 'FULL', value: scope.value ?? null, label: scope.label || '', includeSourceRows: !!includeSourceRows, includeAudit: !!includeAudit },
    manifest: buildManifest(scoped),
    checksum: { algorithm: 'SHA-256', of: 'JSON.stringify(state)', value: await sha256Hex(body) },
    state: scoped
  };
}

function fail(code, message) { return { ok: false, code, message }; }

/** Read and verify a backup file's text. Never throws for bad input; returns { ok:false, code } instead. */
export async function parseBackup(text, { size } = {}) {
  if ((size ?? String(text).length) > MAX_RESTORE_BYTES) return fail('TBR-STO-002', 'Backup exceeds the 100 MB restore limit.');
  let data;
  try { data = JSON.parse(text); } catch (e) { return fail('TBR-RST-001', 'The file is not valid JSON.'); }
  if (!data || data.product !== PRODUCT || !data.state || typeof data.state !== 'object' || Array.isArray(data.state)) return fail('TBR-RST-001', 'Not a recognised TECHMIN Bank Reconciliation backup.');
  const schema = Number(data.schemaVersion || 1);
  if (schema > SCHEMA_VERSION) return fail('TBR-RST-003', 'This backup was made by a newer version of the tool.');
  let checksumOk = null;
  if (schema >= 2) {
    if (!data.checksum?.value) return fail('TBR-RST-002', 'The backup has no integrity checksum.');
    checksumOk = (await sha256Hex(JSON.stringify(data.state))) === String(data.checksum.value).toLowerCase();
    if (!checksumOk) return fail('TBR-RST-002', 'Backup integrity check failed: the data does not match its checksum.');
  }
  if (!Array.isArray(data.state.projects)) data.state.projects = [];
  return { ok: true, format: schema >= 2 ? 'v2' : `v${data.version || '1.x'}`, schemaVersion: schema, payload: data, state: data.state, checksumOk, demo: isDemoState(data.state, data), manifest: schema >= 2 && data.manifest ? data.manifest : buildManifest(data.state), scope: data.scope || { type: 'FULL' } };
}

function loadActiveFromRecord(target, rec) {
  for (const k of ACTIVE_KEYS) if (Object.prototype.hasOwnProperty.call(rec, k)) target[k] = clone(rec[k]);
  target.project = clone(rec.project);
  if (rec.bankColumnMap) target.activeBankColumnMap = clone(rec.bankColumnMap);
  if (rec.ledgerColumnMap) target.activeLedgerColumnMap = clone(rec.ledgerColumnMap);
}

const byKey = (list, key) => new Map((Array.isArray(list) ? list : []).map(x => [x?.[key], x]));

/** Work out the result of a restore without saving anything (used for both the dry run and the real restore). */
export function planRestore(current, incoming, strategy = STRATEGIES.MERGE_SKIP) {
  const inc = clone(incoming) || {}; inc.projects = Array.isArray(inc.projects) ? inc.projects : [];
  if (strategy === STRATEGIES.REPLACE) {
    return { strategy, added: inc.projects.map(r => r.id), overwritten: [], skipped: [], removed: (current?.projects || []).map(r => r.id).filter(id => !inc.projects.some(r => r.id === id)), result: inc };
  }
  if (strategy !== STRATEGIES.MERGE_SKIP && strategy !== STRATEGIES.MERGE_OVERWRITE) throw new Error(`Unknown restore strategy ${strategy}`);
  const result = clone(current) || {}; result.projects = Array.isArray(result.projects) ? result.projects : [];
  const added = [], overwritten = [], skipped = [];
  for (const rec of inc.projects) {
    const i = result.projects.findIndex(r => r.id === rec.id);
    if (i < 0) { result.projects.push(rec); added.push(rec.id); }
    else if (strategy === STRATEGIES.MERGE_OVERWRITE) { result.projects[i] = rec; overwritten.push(rec.id); if (result.project?.id === rec.id) loadActiveFromRecord(result, rec); }
    else skipped.push(rec.id);
  }
  const touched = new Set([...added, ...overwritten]);
  // Registers: add what is missing; overwrite only with the overwrite strategy.
  const mergeList = (key, idKey) => {
    const cur = byKey(result[key], idKey);
    for (const x of (inc[key] || [])) { if (!cur.has(x?.[idKey]) || strategy === STRATEGIES.MERGE_OVERWRITE) cur.set(x?.[idKey], x); }
    result[key] = [...cur.values()];
  };
  mergeList('companies', 'name'); mergeList('bankAccounts', 'id'); mergeList('employees', 'id'); mergeList('rules', 'id'); mergeList('mappingProfiles', 'name');
  result.projectAssignments = { ...(result.projectAssignments || {}) };
  for (const [pid, emp] of Object.entries(inc.projectAssignments || {})) if (touched.has(pid)) result.projectAssignments[pid] = emp;
  const auditIds = new Set((result.audit || []).map(a => a?.id));
  result.audit = [...(result.audit || []), ...(inc.audit || []).filter(a => a?.id && !auditIds.has(a.id))];
  if (!result.project && added.length) loadActiveFromRecord(result, inc.projects.find(r => r.id === added[0]));
  return { strategy, added, overwritten, skipped, removed: [], result };
}
