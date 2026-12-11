const test=require('node:test'),assert=require('node:assert'),D=require('../engine/decisions.js'),R=require('../engine/rules.js');
const TC=require('../rules/test-cases.json').test_cases,reg=require('../rules/rule-register.json');
TC.forEach(t=>test('stored case '+t.id,()=>{const g=t.given,e=t.expect;
 if(e.govt!==undefined){const l=D.ledger({pfWages:g.pfWages,age58:g.age58,y:g.y,m:g.m});assert.equal(l.centralGovtEPS.value,e.govt)}
 if(e.edliBase!==undefined)assert.equal(D.ledger({pfWages:g.pfWages,y:g.y,m:g.m}).edliBase.value,e.edliBase);
 if(e.decision)assert.equal(D.epsEligibility(Object.assign({y:2026,m:10},g)).decision,e.decision);
 if(e.employeePF!==undefined){const s=D.septemberWorking({pfWages:g.pfWages,y:g.y,m:g.m});assert.equal(s.total.employeePF,e.employeePF);assert.equal(s.centralGovtEPS,e.govt);assert.equal(s.consolidatedEcr,true);assert.equal(s.autoExport,false)}}));
test('every test case referenced by a rule exists',()=>{const ids=TC.map(t=>t.id);reg.rules.forEach(r=>(r.tests||[]).forEach(x=>assert.ok(ids.includes(x),x)))});
test('Government share never exceeds 174 and never uses 25,000',()=>{for(let w=0;w<=60000;w+=137)assert.ok(R.govtEps({y:2026,m:10,pfWages:w}).amount<=174)});
test('EDLI rate and admin charges are never invented',()=>{const l=D.ledger({pfWages:25000,y:2026,m:10});['edliContribution','epfAdmin','edliAdmin'].forEach(k=>{assert.equal(l[k].value,null);assert.equal(l[k].state,'pending_legal')})});
test('rule history kept and snapshot stored',()=>{assert.ok(reg.rules.find(r=>r.id==='EPS-GOV-116').history.length>=1);const s=R.snapshot(2026,9);assert.equal(s.transition,true);assert.equal(s.ruleSet,R.RULE_SET_VERSION)});
test('Government share is not part of employer EPF/EPS',()=>{const a=D.ledger({pfWages:25000,y:2026,m:10});assert.equal(a.employerEPF.value+a.employerEPS.value,a.employeePF.value)});
test('impact report',()=>{const r=D.impactReport([{pfWages:25000},{pfWages:12000,epsFacts:{existingEpfNotEps:true,wagesOnNotificationDate:20000}},{pfWages:30000,epsFacts:{existingEpfNotEps:true,wagesOnNotificationDate:30000}}],2026,10);assert.equal(r.govtEpsTotal,174+139+174);assert.equal(r.newlyEligibleEps,1);assert.equal(r.notExtended,1);assert.equal(r.lockedMonthsRecalculated,0)});
