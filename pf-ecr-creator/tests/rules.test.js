const test=require('node:test'),assert=require('node:assert');const R=require('../engine/rules.js');
test('ceiling by date',()=>{assert.equal(R.param('wage_ceiling','2026-09-16').value,15000);assert.equal(R.param('wage_ceiling','2026-09-17').value,25000)});
test('month ceilings',()=>{assert.equal(R.ceilingForMonth(2026,8).ceiling,15000);assert.equal(R.ceilingForMonth(2026,10).ceiling,25000);const s=R.ceilingForMonth(2026,9);assert.ok(s.transition&&s.warning)});
test('rounding half up, no float drift',()=>{assert.equal(R.pct(15000,12,100),1800);assert.equal(R.pct(25000,12,100),3000);assert.equal(R.pct(15000,833,10000),1250);assert.equal(R.pct(25000,833,10000),2083);assert.equal(R.pct(1,1,2),1)});
test('contribution at 25000 (Oct 2026)',()=>{const r=R.contribution({pfWages:25000,y:2026,m:10});assert.deepEqual([r.employeePF,r.eps,r.employerEPF],[3000,2083,917])});
test('contribution at 15000 (Aug 2026)',()=>{const r=R.contribution({pfWages:30000,y:2026,m:8});assert.deepEqual([r.employeePF,r.eps,r.employerEPF],[1800,1250,550]);assert.ok(r.flags.length)});
test('age 58 no EPS',()=>{const r=R.contribution({pfWages:20000,age58:true,y:2026,m:11});assert.equal(r.eps,0);assert.equal(r.employerEPF,2400)});
test('50% rule add-back',()=>{const r=R.pfWages([{kind:'basic',amount:30000},{kind:'hra',amount:30000},{kind:'bonus',amount:0}]);assert.equal(r.addBack,0);const q=R.pfWages([{kind:'basic',amount:20000},{kind:'hra',amount:40000}]);assert.equal(q.addBack,10000);assert.equal(q.wages,30000)});
