const test=require('node:test'),assert=require('node:assert');
const M=require('../engine/master.js');
const NOW='2026-12-12T10:00:00.000Z';
function mk(){const m=M.newMaster();M.addEmployee(m,{uan:'100000000001',name:'Asha K',doj:'2026-04-10',memberId:'KN/1'},'u',NOW);M.addEmployee(m,{uan:'100000000002',name:'Ravi P',doj:'2025-01-01'},'u',NOW);return m}
test('EMP-01 add, validate and block duplicates',()=>{const m=mk();assert.equal(m.employees.length,2);
 let r=M.addEmployee(m,{uan:'100000000001',name:'X'},'u',NOW);assert.equal(r.ok,false);assert.ok(r.issues.some(i=>i.code==='EMP-E106'));
 r=M.addEmployee(m,{uan:'123',name:''},'u',NOW);assert.ok(r.issues.some(i=>i.code==='EMP-E101')&&r.issues.some(i=>i.code==='EMP-E102'));
 r=M.addEmployee(m,{uan:'100000000003',name:'Z',doj:'2026-02-30'},'u',NOW);assert.ok(r.issues.some(i=>i.code==='EMP-E103'))});
test('EMP-02 dates: ISO and DD/MM/YYYY, real dates only',()=>{assert.equal(M.parseDate('31/12/2026'),'2026-12-31');assert.equal(M.parseDate('2026-12-31'),'2026-12-31');assert.equal(M.parseDate('31-12-2026'),'2026-12-31');
 assert.equal(M.parseDate('29/02/2026'),'');assert.equal(M.parseDate('2026-13-01'),'');assert.equal(M.parseDate('x'),'');assert.equal(M.dmy('2026-12-05'),'05/12/2026')});
test('history of critical fields is kept',()=>{const m=mk();const r=M.editEmployee(m,'100000000001',{name:'Asha Kumari'},'owner',NOW);assert.ok(r.ok);const h=m.employees[0].history;assert.ok(h.some(x=>x.field==='name'&&x.from==='Asha K'&&x.to==='Asha Kumari'&&x.by==='owner'))});
test('EXIT-01 exit keeps history; excluded from later months, included in month of exit',()=>{const m=mk();
 const r=M.markExit(m,['100000000001'],'15/09/2026','R','owner',NOW);assert.ok(r.ok);assert.equal(m.employees[0].status,'Exited');assert.equal(m.employees.length,2);
 assert.equal(M.monthStatus(m.employees[0],'2026-08'),'eligible');assert.equal(M.monthStatus(m.employees[0],'2026-09'),'eligible');assert.equal(M.monthStatus(m.employees[0],'2026-10'),'exited earlier');
 assert.equal(M.eligible(m,'2026-10').length,1);assert.ok(M.exitedBefore(m,'2026-10')['100000000001']);
 assert.equal(M.monthStatus(m.employees[0],'2026-03'),'not joined yet')});
test('EXIT-02 pending task; saving an exit does not mean filed; one task per employee',()=>{const m=mk();M.markExit(m,['100000000001'],'2026-09-15','R','o',NOW);
 assert.equal(m.tasks.length,1);assert.equal(m.tasks[0].state,'pending');assert.equal(M.openTasks(m).length,1);
 M.markExit(m,['100000000001'],'2026-09-20','R','o',NOW);assert.equal(m.tasks.length,1);assert.equal(m.tasks[0].exitDate,'2026-09-20');
 M.markExit(m,['100000000001','100000000002'],'2026-09-20','S','o',NOW);assert.equal(m.tasks.length,2);
 assert.equal(M.setTask(m,m.tasks[0].id,'dismissed','',NOW),null);assert.ok(M.setTask(m,m.tasks[0].id,'dismissed','Filed on portal earlier',NOW));
 assert.equal(M.openTasks(m).length,1)});
test('exit validation: date before joining, bad reason, no selection',()=>{const m=mk();
 assert.equal(M.markExit(m,['100000000001'],'2026-01-01','R','o',NOW).ok,false);assert.equal(M.markExit(m,['100000000001'],'2026-09-01','Z','o',NOW).ok,false);assert.equal(M.markExit(m,[],'2026-09-01','R','o',NOW).ok,false);assert.equal(m.employees[0].status,'Active')});
test('removing an exit date dismisses the open task and reopens the employee',()=>{const m=mk();M.markExit(m,['100000000001'],'2026-09-15','R','o',NOW);M.editEmployee(m,'100000000001',{doe:'',exitReason:''},'o',NOW);assert.equal(m.employees[0].status,'Active');assert.equal(M.openTasks(m).length,0)});
test('ECR-01 rows to load: eligible only, wages from earlier month if given',()=>{const m=mk();M.markExit(m,['100000000002'],'2026-05-10','R','o',NOW);
 const prev=[{uan:'100000000001',name:'Asha K',gross:'20000',pf:'15000',pension:'15000',edli:'15000',ncp:'0',refund:'0'}];
 const add=M.rowsToLoad(m,'2026-06',[],prev);assert.equal(add.length,1);assert.equal(add[0].uan,'100000000001');assert.equal(add[0].gross,'20000');
 assert.equal(M.rowsToLoad(m,'2026-06',[{uan:'100000000001'}],prev).length,0);
 const add2=M.rowsToLoad(m,'2026-06',[],[]);assert.equal(add2[0].gross,'')});
test('ECR-02 comparison: new, missing, changed',()=>{const p=[{uan:'1',name:'A',gross:'10000'},{uan:'2',name:'B',gross:'10000'},{uan:'3',name:'C',gross:'10000'}];const c=[{uan:'1',name:'A',gross:'10100'},{uan:'3',name:'C',gross:'15000'},{uan:'4',name:'D',gross:'9000'}];
 const r=M.compare(p,c,20);assert.deepEqual(r.added.map(x=>x.uan),['4']);assert.deepEqual(r.missing.map(x=>x.uan),['2']);assert.deepEqual(r.changed.map(x=>x.uan),['3']);assert.equal(r.changed[0].pct,50)});
test('bulk revision is a preview that changes nothing',()=>{const rows=[{uan:'1',name:'A',gross:'10000',pf:'10000',pension:'10000',edli:'10000'}];const p=M.revisePreview(rows,10);assert.equal(p[0].grossNew,'11000');assert.equal(rows[0].gross,'10000')});
test('migration builds the master from existing rows without guessing',()=>{const periods={'2026-04':{rows:[{uan:'100000000001',name:'Asha K'},{uan:'bad',name:'Q'}]},'2026-05':{rows:[{uan:'100000000001',name:'Asha Kumari'},{uan:'100000000002',name:'Ravi'}]}};
 const p=M.fromRows(periods,'2026-06',[{uan:'100000000002',name:'Ravi P'}]);assert.equal(p.employees.length,2);assert.equal(p.skipped.length,1);assert.equal(p.conflicts.length,2);
 assert.equal(p.employees[0].doj,'');const m=M.newMaster();assert.equal(M.applyMigration(m,p,'o',NOW),2);assert.equal(M.applyMigration(m,p,'o',NOW),0)});
test('EMP-03 import preview: duplicates, errors, create, update; commit only what was previewed',()=>{const m=mk();
 const rows=[{uan:'100000000003',name:'New One',doj:'01/05/2026'},{uan:'100000000001',name:'Asha Kumari'},{uan:'100000000001',name:'Dup'},{uan:'12',name:'Bad'},{uan:'100000000002',name:'Ravi P'}];
 const p=M.importPreview(m,rows);assert.equal(p.create.length,1);assert.equal(p.update.length,1);assert.equal(p.errors.length,2);assert.equal(p.same.length,1);assert.equal(m.employees.length,2);
 const r=M.commitImport(m,p,'o',NOW);assert.deepEqual(r,{created:1,updated:1});assert.equal(m.employees.length,3);assert.equal(m.employees[0].name,'Asha Kumari')});
test('FILE-01..03 names use the establishment code and the right prefix',()=>{assert.equal(M.ecrFileName('Monthly ECR','ABC1234567890000').name,'MABC1234567890000.txt');assert.equal(M.ecrFileName('Exit ECR','ABC1234567890000').name,'EABC1234567890000.txt');assert.equal(M.ecrFileName('Arrear ECR','ABC1234567890000').name,'AABC1234567890000.txt');
 assert.equal(M.ecrFileName('Monthly ECR','kn/koc/0012345/000').name,'MKNKOC0012345000.txt');assert.equal(M.ecrFileName('Monthly ECR','').ok,false);assert.equal(M.ecrFileName('Other','A1').ok,false)});
test('masking and cleaning',()=>{assert.equal(M.maskUan('100000000001'),'********0001');const c=M.cleanMaster({employees:[{uan:'1',name:'x',doe:'2026-01-01',exitReason:'R'},{name:'nouan'}],tasks:[{uan:'1',state:'weird'}]});assert.equal(c.employees.length,1);assert.equal(c.employees[0].status,'Exited');assert.equal(c.tasks[0].state,'pending')});
test('summary counts',()=>{const m=mk();M.markExit(m,['100000000002'],'2026-05-10','R','o',NOW);const s=M.summary(m,'2026-06');assert.equal(s.total,2);assert.equal(s.exited,1);assert.equal(s.active,1);assert.equal(s.eligibleThisMonth,1);assert.equal(s.openTasks,1)});

test('employee checks',()=>{const M=require('../engine/master.js');const m=M.newMaster();M.addEmployee(m,{uan:'100000000001',name:'A One',memberId:'X/1',doj:'2026-04-01'},'u','2026-12-12T00:00:00Z');M.addEmployee(m,{uan:'100000000002',name:'B Two',memberId:'X/1',doj:'2026-11-01'},'u','2026-12-12T00:00:00Z');
 const other={code:'Z',name:'Other Co',master:{employees:[{uan:'100000000001',status:'Active',doe:''}]}};
 const rows=[{uan:'100000000002',name:'B Two',pension:'5000',ageAbove58:true},{uan:'100000000009',name:'Ghost'}];
 const c=M.checks(m,[other],rows,'2026-10');const codes=c.map(x=>x.code);
 for(const k of ['CHK-W401','CHK-W402','CHK-W403','CHK-W404','CHK-W405','CHK-W406'])assert.ok(codes.includes(k),k)});
test('EMP-DEL deleteEmployees removes employees and open exit tasks, keeps filed history',()=>{const m=mk();
 const t1=M.markExit(m,['100000000001'],'2026-10-15','R','u',NOW);assert.ok(t1);
 const r=M.deleteEmployees(m,['100000000001']);assert.equal(r.removed,1);assert.equal(m.employees.length,1);assert.equal(m.tasks.filter(t=>t.uan==='100000000001').length,0);
 const r2=M.deleteEmployees(m,['999']);assert.equal(r2.removed,0);assert.equal(m.employees.length,1)});
test('DOB-01 date of birth is validated and kept in history',()=>{const m=M.newMaster();
 let r=M.addEmployee(m,{uan:'100000000010',name:'A',dob:'2030-01-01',doj:'2026-04-01'},'u',NOW);assert.ok(r.issues.some(i=>i.code==='EMP-E111'));
 r=M.addEmployee(m,{uan:'100000000010',name:'A',dob:'2026-05-01',doj:'2026-04-01'},'u',NOW);assert.ok(r.issues.some(i=>i.code==='EMP-E112'));
 r=M.addEmployee(m,{uan:'100000000010',name:'A',dob:'31/02/1970',doj:'2026-04-01'},'u',NOW);assert.ok(r.issues.some(i=>i.code==='EMP-E110'));
 r=M.addEmployee(m,{uan:'100000000010',name:'A',doj:'2026-04-01'},'u',NOW);assert.ok(r.ok&&r.issues.some(i=>i.code==='EMP-W205'));
 r=M.editEmployee(m,'100000000010',{dob:'1970-03-10'},'u',NOW);assert.ok(r.ok);assert.equal(M.find(m,'100000000010').dob,'1970-03-10');assert.ok(M.find(m,'100000000010').history.some(h=>h.field==='dob'))});
test('DOB-02 age 58 status for a wage month',()=>{assert.equal(M.age58('1968-10-15','2026-09'),'below');assert.equal(M.age58('1968-10-15','2026-10'),'turns');assert.equal(M.age58('1968-10-15','2026-11'),'above');
 assert.equal(M.age58('1960-01-01','2026-12'),'above');assert.equal(M.age58('1970-01-01','2026-12'),'below');assert.equal(M.age58('','2026-12'),'');assert.equal(M.age58('1990-01-01','x'),'')});
test('DOB-03 loading a month marks employees above 58 and checks warn on mismatches',()=>{const m=M.newMaster();
 M.addEmployee(m,{uan:'100000000011',name:'Old',dob:'1960-01-01',doj:'2020-01-01'},'u',NOW);M.addEmployee(m,{uan:'100000000012',name:'Young',dob:'1995-01-01',doj:'2020-01-01'},'u',NOW);M.addEmployee(m,{uan:'100000000013',name:'Turns',dob:'1968-12-20',doj:'2020-01-01'},'u',NOW);
 const rows=M.rowsToLoad(m,'2026-12',[],[]);const by={};rows.forEach(r=>by[r.uan]=r);assert.equal(by['100000000011'].ageAbove58,true);assert.equal(by['100000000012'].ageAbove58,false);
 const c=M.checks(m,[],[{uan:'100000000011',name:'Old',ageAbove58:false,pension:'0'},{uan:'100000000012',name:'Young',ageAbove58:true,pension:'0'},{uan:'100000000013',name:'Turns',ageAbove58:false,pension:'0'}],'2026-12');
 const codes=c.map(x=>x.code+x.uan.slice(-2));assert.ok(codes.includes('CHK-W40811')&&codes.includes('CHK-W40812')&&codes.includes('CHK-W40913'))});

test('DATE-FMT parseDate accepts the usual spreadsheet date forms', () => {
  const P = require('../engine/master.js').parseDate;
  assert.equal(P('1/10/26'), '2026-10-01'); assert.equal(P('10-Oct-2026'), '2026-10-10'); assert.equal(P('10 October 2026'), '2026-10-10');
  assert.equal(P('2026-10-01 00:00:00'), '2026-10-01'); assert.equal(P('46000'), '2025-12-09'); assert.equal(P('31/02/2026'), ''); assert.equal(P('abc'), '');
});

test('DATE-FMT two-digit years like 10-May-68 and 25-Jan-00', () => {
  const P = require('../engine/master.js').parseDate;
  assert.equal(P('10-May-68'), '1968-05-10'); assert.equal(P('25-Jan-00'), '2000-01-25'); assert.equal(P('27-Oct-04'), '2004-10-27'); assert.equal(P('28-Jun-25'), '2025-06-28');
});

test('MQM matchUpload: UAN and name checked against the Employee Master', () => {
  const M2 = require('../engine/master.js');
  const master = { employees: [{ uan: '100000000001', name: 'Asha Kumari' }, { uan: '100000000002', name: 'Ravi Shah' }] };
  const r = M2.matchUpload(master, [
    { uan: '100000000001', name: 'ASHA  KUMARI' }, { uan: '100000000002', name: 'Ravi Shaw' }, { uan: '100000000009', name: 'X' },
    { uan: '', name: 'Y' }, { uan: '100000000001', name: 'Asha Kumari' }]);
  assert.equal(r.total, 5); assert.equal(r.matched.length, 1);
  assert.deepEqual(r.mismatched.map(x => x.code), ['MQM-E603', 'MQM-E602', 'MQM-E602', 'MQM-E604']);
});
