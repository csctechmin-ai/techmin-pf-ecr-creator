import assert from 'node:assert/strict';
import fs from 'node:fs';
import {canonicalBank,canonicalLedger,runMatching,calculateBRS,parseDate} from '../js/engine.js';
const base=new URL('../samples/demo-company/',import.meta.url);
const payload=JSON.parse(fs.readFileSync(new URL('TECHMIN-DEMO-WORKSPACE.json',base),'utf8'));
const expected=JSON.parse(fs.readFileSync(new URL('DEMO-EXPECTED-RESULTS.json',base),'utf8'));
assert.equal(payload.demo,true);assert.equal(payload.state.projects.length,2);
for(let i=0;i<2;i++){
 const r=payload.state.projects[i],e=expected[i];
 assert.equal(r.project.business,e.company);assert.equal(r.bank.length,e.bankTransactions);assert.equal(r.ledger.length,e.ledgerTransactions);
 assert.equal(r.results.matches.length,e.matchGroups);assert.equal(r.results.matches.filter(m=>m.status==='APPROVED').length,e.approvedMatches);
 const b=calculateBRS(r.project.balances.bankClosing,r.project.balances.bookClosing,r.results.unmatchedBank,r.results.unmatchedLedger);
 assert.equal(b.difference,0);assert.equal(b.adjustedBank,e.adjustedBankPaise);assert.equal(b.adjustedBook,e.adjustedBookPaise);
 const bankCsv=fs.readFileSync(new URL(`${r.id}-bank-statement.csv`,base),'utf8');
 const ledgerCsv=fs.readFileSync(new URL(`${r.id}-tally-bank-ledger.csv`,base),'utf8');
 const readCSV=text=>{const lines=text.trim().split(/\r?\n/).map(x=>x.replace(/^\uFEFF/,''));const parse=line=>[...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(m=>m[1].replaceAll('""','"'));const h=parse(lines[0]);return lines.slice(1).map(l=>Object.fromEntries(parse(l).map((v,j)=>[h[j],v])));};
 const bRows=readCSV(bankCsv),lRows=readCSV(ledgerCsv);
 const bm=r.bankColumnMap,lm=r.ledgerColumnMap;
 const bank=canonicalBank(bRows,bm,{dateOrder:'DMY'}),ledger=canonicalLedger(lRows,lm,r.project.bankLedger,{dateOrder:'DMY'});
 assert.equal(bank.length,r.bank.length);assert.equal(ledger.length,r.ledger.length);
 assert.deepEqual(bank.map(x=>x.signed),r.bank.map(x=>x.signed));
 assert.deepEqual(ledger.map(x=>x.signed),r.ledger.map(x=>x.signed));
 const fresh=runMatching(bank,ledger,2);assert.equal(fresh.matches.length,e.matchGroups);
 assert.equal(r.cheques.length,1);assert.ok(r.importHistory.length>=2);assert.ok(r.audit.length);assert.ok(r.suspense.length>=1);
 for(const t of [...r.bank,...r.ledger])assert.ok(parseDate(t.date));
}
console.log('Demo workspace regression passed: two companies, CSV round-trip, matching, balances, cheques, suspense, audit and imports.');
