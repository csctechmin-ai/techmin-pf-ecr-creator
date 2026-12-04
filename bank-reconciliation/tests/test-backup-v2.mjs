import fs from 'node:fs';
import assert from 'node:assert/strict';
import { buildBackup, parseBackup, planRestore, scopeState, projectIdsForScope, buildManifest, isDemoState, sha256Hex, STRATEGIES, SCHEMA_VERSION, APP_VERSION } from '../js/backup.js';
import { ERROR_CODES, errorInfo } from '../js/error-codes.js';

const demoFile = JSON.parse(fs.readFileSync(new URL('../samples/demo-company/TECHMIN-DEMO-WORKSPACE.json', import.meta.url), 'utf8'));
const base = () => {
  const s = structuredClone(demoFile.state);
  // Turn the demo into a "real-looking" workspace for scope tests: neutral IDs and company names.
  s.projects.forEach((r, i) => { r.id = `P-${i + 1}`; r.project.id = r.id; r.project.business = i ? 'Beta Traders' : 'Alpha Industries'; r.project.name = `Project ${i + 1}`; r.audit = [{ id: `A-${i}`, action: 'X', details: { project: r.id, business: r.project.business } }]; });
  s.project = structuredClone(s.projects[0].project);
  s.companies = [{ name: 'Alpha Industries' }, { name: 'Beta Traders' }];
  s.bankAccounts = [{ id: 'BA1', company: 'Alpha Industries' }, { id: 'BA2', company: 'Beta Traders' }];
  s.employees = [{ id: 'EMP-1', name: 'Asha', status: 'ACTIVE', role: 'Accountant' }, { id: 'EMP-2', name: 'Ravi', status: 'ACTIVE', role: 'Reviewer' }];
  s.projectAssignments = { 'P-1': 'EMP-1', 'P-2': 'EMP-2' };
  s.audit = [{ id: 'G1', action: 'PROJECT_CREATED', details: { name: 'Project 1', business: 'Alpha Industries' } }, { id: 'G2', action: 'PROJECT_CREATED', details: { name: 'Project 2', business: 'Beta Traders' } }];
  s.workspaceId = 'WS-TEST';
  return s;
};

// 1. Full backup round-trip with checksum
const s0 = base();
const full = await buildBackup(s0, { exportedBy: 'owner@example.com', now: new Date('2026-12-04T10:00:00Z') });
assert.equal(full.schemaVersion, SCHEMA_VERSION); assert.equal(full.appVersion, APP_VERSION);
assert.equal(full.checksum.value, await sha256Hex(JSON.stringify(full.state)));
assert.equal(full.manifest.counts.projects, 2); assert.equal(full.manifest.counts.employees, 2);
assert.ok(full.manifest.counts.bankTransactions > 0);
const parsed = await parseBackup(JSON.stringify(full));
assert.equal(parsed.ok, true); assert.equal(parsed.checksumOk, true); assert.equal(parsed.format, 'v2'); assert.equal(parsed.demo, false);
assert.deepEqual(parsed.state.projects.map(p => p.id), ['P-1', 'P-2']);
assert.deepEqual(s0, base(), 'building a backup must not change the workspace');

// 2. Tampering is detected
const tampered = structuredClone(full); tampered.state.projects[0].project.closingBank = 999999;
assert.equal((await parseBackup(JSON.stringify(tampered))).code, 'TBR-RST-002');
const noSum = structuredClone(full); delete noSum.checksum;
assert.equal((await parseBackup(JSON.stringify(noSum))).code, 'TBR-RST-002');

// 3. Rejections
assert.equal((await parseBackup('not json')).code, 'TBR-RST-001');
assert.equal((await parseBackup(JSON.stringify({ product: 'OTHER', state: {} }))).code, 'TBR-RST-001');
assert.equal((await parseBackup(JSON.stringify({ ...full, schemaVersion: 99 }))).code, 'TBR-RST-003');
assert.equal((await parseBackup('{}', { size: 101 * 1024 * 1024 })).code, 'TBR-STO-002');

// 4. v1.2.0 backups (and the v1.2.0 demo package) are still accepted
const v1 = await parseBackup(JSON.stringify({ product: 'TECHMIN BANK RECONCILIATION', version: '1.2.0', exportedAt: '2026-11-01T00:00:00Z', state: base() }));
assert.equal(v1.ok, true); assert.equal(v1.checksumOk, null); assert.equal(v1.format, 'v1.2.0'); assert.equal(v1.manifest.counts.projects, 2);
const demo = await parseBackup(JSON.stringify(demoFile));
assert.equal(demo.ok, true); assert.equal(demo.demo, true, 'demo package must be recognised as demo');
assert.equal(isDemoState(base()), false);

// 5. Scopes
assert.deepEqual(projectIdsForScope(s0, { type: 'COMPANY', value: 'Beta Traders' }), ['P-2']);
assert.deepEqual(projectIdsForScope(s0, { type: 'EMPLOYEE', value: 'EMP-1' }), ['P-1']);
assert.deepEqual(projectIdsForScope(s0, { type: 'PROJECT', value: 'P-2' }), ['P-2']);
const beta = scopeState(s0, { type: 'COMPANY', value: 'Beta Traders' });
assert.deepEqual(beta.projects.map(p => p.id), ['P-2']);
assert.deepEqual(beta.companies, [{ name: 'Beta Traders' }]); assert.deepEqual(beta.bankAccounts.map(b => b.id), ['BA2']);
assert.equal(beta.project, null, 'active project from another company must not leak');
assert.deepEqual(beta.bank, []);
assert.deepEqual(beta.employees.map(e => e.id), ['EMP-2']);
assert.ok(!JSON.stringify(beta.audit).includes('Alpha Industries'), 'audit entries naming another company must not leak');
assert.ok(beta.audit.some(a => a.id === 'G2'));
const emp = scopeState(s0, { type: 'EMPLOYEE', value: 'EMP-1' });
assert.deepEqual(emp.projects.map(p => p.id), ['P-1']); assert.equal(emp.project.business, 'Alpha Industries');
await assert.rejects(buildBackup(s0, { scope: { type: 'EMPLOYEE', value: 'NOBODY' } }), e => e.code === 'TBR-BAK-002');
const lean = scopeState(s0, { includeSourceRows: false, includeAudit: false });
assert.deepEqual(lean.bankRaw, []); assert.deepEqual(lean.projects[0].ledgerRaw, []); assert.deepEqual(lean.audit, []);
assert.ok(lean.projects[0].bank.length > 0, 'canonical transactions are kept without source rows');
assert.ok(lean.projects[0].bank.every(x => !('original' in x)));

// 6. Restore planning
const betaOnly = scopeState(s0, { type: 'COMPANY', value: 'Beta Traders' });
const replace = planRestore(s0, betaOnly, STRATEGIES.REPLACE);
assert.deepEqual(replace.result.projects.map(p => p.id), ['P-2']); assert.deepEqual(replace.removed, ['P-1']);
const skip = planRestore(s0, full.state, STRATEGIES.MERGE_SKIP);
assert.deepEqual(skip.skipped, ['P-1', 'P-2']); assert.deepEqual(skip.added, []); assert.equal(skip.result.projects.length, 2);
const changed = structuredClone(full.state); changed.projects[0].project.closingBank = 12345; changed.projects.push({ ...structuredClone(changed.projects[1]), id: 'P-3' });
changed.employees.push({ id: 'EMP-3', name: 'New', status: 'ACTIVE' }); changed.projectAssignments['P-3'] = 'EMP-3';
const over = planRestore(s0, changed, STRATEGIES.MERGE_OVERWRITE);
assert.deepEqual(over.overwritten, ['P-1', 'P-2']); assert.deepEqual(over.added, ['P-3']);
assert.equal(over.result.project.closingBank, 12345, 'overwritten active project must also refresh the open project');
assert.equal(over.result.projectAssignments['P-3'], 'EMP-3'); assert.ok(over.result.employees.some(e => e.id === 'EMP-3'));
const merge = planRestore(s0, changed, STRATEGIES.MERGE_SKIP);
assert.deepEqual(merge.added, ['P-3']); assert.equal(merge.result.projects.find(p => p.id === 'P-1').project.closingBank, s0.projects[0].project.closingBank, 'skip strategy keeps existing project');
assert.deepEqual(s0, base(), 'planning a restore must not change the workspace');
const empty = planRestore({ projects: [] }, betaOnly, STRATEGIES.MERGE_SKIP);
assert.equal(empty.result.project.business, 'Beta Traders', 'restoring into an empty workspace opens the first restored project');
assert.throws(() => planRestore(s0, full.state, 'BAD'));
assert.deepEqual(buildManifest({}).counts.projects, 0);

// 7. Error catalogue: unique codes, every code used in the app is documented
const codes = ERROR_CODES.map(e => e[0]);
assert.equal(new Set(codes).size, codes.length, 'error codes must be unique');
assert.ok(ERROR_CODES.every(e => e.length === 5 && ['INFO', 'WARN', 'ERROR', 'CRITICAL'].includes(e[2])));
const src = ['app.js', 'edition.js', 'backup.js'].map(f => fs.readFileSync(new URL(`../js/${f}`, import.meta.url), 'utf8')).join('\n');
const used = [...new Set([...src.matchAll(/\b(TBR-[A-Z]+-\d{3}|DEMO-\d{3})\b/g)].map(m => m[1]))];
assert.deepEqual(used.filter(c => !errorInfo(c)), [], 'every error code shown by the app must be in the catalogue');

console.log(`v2.0.0 backup/restore tests passed: checksum, tamper detection, v1.2.0 import, 4 scopes, 3 restore strategies, ${codes.length} error codes (${used.length} used in code).`);
