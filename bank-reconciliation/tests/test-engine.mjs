import assert from 'node:assert/strict';
import {canonicalBank,canonicalLedger,runMatching,calculateBRS,moneyToPaise,parseDate} from '../js/engine.js';
const bankRows=[
 {'Date':'01-11-2026','Description':'NEFT ABC','UTR':'UTR001','Debit':'10000','Credit':'','Balance':'90000'},
 {'Date':'02-11-2026','Description':'UPI XYZ','UTR':'UPI002','Debit':'','Credit':'15000','Balance':'105000'},
 {'Date':'03-11-2026','Description':'BANK CHARGES','UTR':'CHG003','Debit':'590','Credit':'','Balance':'104410'}
];
const b=canonicalBank(bankRows,{date:'Date',description:'Description',reference:'UTR',debit:'Debit',credit:'Credit',balance:'Balance'});
assert.equal(b.length,3);assert.equal(b[0].signed,-1000000);assert.equal(b[1].signed,1500000);
const ledgerRows=[
 {'Date':'01-11-2026','Voucher':'PV1','Type':'Payment','Ledger':'Federal Bank','Narration':'NEFT ABC','UTR':'UTR001','Debit':'','Credit':'10000'},
 {'Date':'02-11-2026','Voucher':'RV1','Type':'Receipt','Ledger':'Federal Bank','Narration':'UPI XYZ','UTR':'UPI002','Debit':'15000','Credit':''}
];
const l=canonicalLedger(ledgerRows,{date:'Date',voucher:'Voucher',voucherType:'Type',account:'Ledger',description:'Narration',reference:'UTR',debit:'Debit',credit:'Credit'},'Federal Bank');
assert.equal(l.length,2);assert.equal(l[0].signed,-1000000);assert.equal(l[1].signed,1500000);
const result=runMatching(b,l,2);assert.equal(result.matches.length,2);assert.equal(result.matches[0].rule,'EXACT_REFERENCE');assert.equal(result.unmatchedBank.length,1);
const groupedBank=canonicalBank([{'Date':'01-11-2026','Debit':'','Credit':'50000'}],{date:'Date',debit:'Debit',credit:'Credit'});
const groupedLedger=canonicalLedger([{'Date':'01-11-2026','Ledger':'B','Debit':'20000','Credit':''},{'Date':'01-11-2026','Ledger':'B','Debit':'15000','Credit':''},{'Date':'01-11-2026','Ledger':'B','Debit':'15000','Credit':''}],{date:'Date',account:'Ledger',debit:'Debit',credit:'Credit'},'B');
const grouped=runMatching(groupedBank,groupedLedger,0);assert.equal(grouped.matches.length,1);assert.equal(grouped.matches[0].rule,'ONE_TO_MANY');
const brs=calculateBRS(10000000,10000000,[{signed:-59000}],[{signed:-500000}]);assert.equal(brs.adjustedBook,10441000);assert.equal(brs.difference,-441000);
assert.equal(moneyToPaise('₹1,234.56'),123456);assert.equal(parseDate('26-11-2026').getDate(),26);
console.log('All TECHMIN reconciliation engine tests passed.');

// Production hardening regressions: malformed amounts, ambiguous grouped candidates,
// and approval-aware outstanding balance calculation.
import {parseMoney,getUnapprovedTransactions} from '../js/engine.js';
assert.equal(parseMoney('₹ 1,23,456.78').paise,12345678);
assert.equal(parseMoney('(₹1,000.50)').paise,-100050);
assert.equal(parseMoney('1,000.009').valid,false);
assert.equal(parseMoney('not-an-amount').valid,false);
const ambiguousBank=canonicalBank([{'Date':'10-11-2026','Debit':'100','Credit':''}],{date:'Date',debit:'Debit',credit:'Credit'});
const ambiguousLedger=canonicalLedger([
 {'Date':'10-11-2026','Debit':'60','Credit':''},
 {'Date':'10-11-2026','Debit':'40','Credit':''},
 {'Date':'10-11-2026','Debit':'70','Credit':''},
 {'Date':'10-11-2026','Debit':'30','Credit':''}
],{date:'Date',debit:'Debit',credit:'Credit'},'Bank');
assert.equal(runMatching(ambiguousBank,ambiguousLedger,0).matches.length,0,'Ambiguous grouped candidates must not be proposed as a unique match');
const proposalState={bank:[{id:'B1',signed:-100}],ledger:[{id:'L1',signed:-100}],matches:[{status:'PROPOSED',bankIds:['B1'],ledgerIds:['L1']}]};
const unresolved=getUnapprovedTransactions(proposalState);
assert.equal(unresolved.bank.length,1,'Unapproved proposed bank matches remain in unresolved set');
assert.equal(unresolved.ledger.length,1,'Unapproved proposed ledger matches remain in unresolved set');
proposalState.matches[0].status='APPROVED';
assert.equal(getUnapprovedTransactions(proposalState).bank.length,0,'Only approved matches are excluded');
console.log('Production hardening regression tests passed.');
const chargeBRS=calculateBRS(941000,1000000,[{signed:-59000}],[]);
assert.equal(chargeBRS.adjustedBank,1000000);
assert.equal(chargeBRS.adjustedBook,941000);
assert.equal(chargeBRS.difference,0);
const chequeBRS=calculateBRS(1000000,900000,[ ],[{signed:-100000}]);
assert.equal(chequeBRS.adjustedBank,900000);
assert.equal(chequeBRS.adjustedBook,1000000);
assert.equal(chequeBRS.difference,0);
console.log('Independent adjusted-balance BRS tests passed.');
import {preserveApprovedMatches} from '../js/engine.js';
const prevApproved={bank:[{id:'B1',date:'2026-11-01',signed:-100,reference:'R1',description:'PAYMENT'}],ledger:[{id:'L1',date:'2026-11-01',signed:-100,reference:'R1',description:'PAYMENT',voucher:'PV1',account:'BANK'}],matches:[{id:'M1',bankIds:['B1'],ledgerIds:['L1'],bankTotal:-100,ledgerTotal:-100,status:'APPROVED',rule:'EXACT_REFERENCE'}]};
const rerun={bank:structuredClone(prevApproved.bank),ledger:structuredClone(prevApproved.ledger),matches:[{id:'M1',bankIds:['B1'],ledgerIds:['L1'],bankTotal:-100,ledgerTotal:-100,status:'PROPOSED',rule:'EXACT_REFERENCE'}],unmatchedBank:[],unmatchedLedger:[]};
preserveApprovedMatches(prevApproved,rerun);
assert.equal(rerun.matches[0].status,'APPROVED','Approved matches should survive a rerun when source transaction fingerprints are unchanged');
const changed={bank:[{...prevApproved.bank[0],signed:-200}],ledger:structuredClone(prevApproved.ledger),matches:[],unmatchedBank:[],unmatchedLedger:[]};
preserveApprovedMatches(prevApproved,changed);
assert.equal(changed.matches.length,0,'Approval must not carry forward when source data changes');
console.log('Approved-match preservation tests passed.');
const sameDateBank=canonicalBank([{'Date':'01-11-2026','Debit':'100','Credit':''}],{date:'Date',debit:'Debit',credit:'Credit'});
const sameDateLedger=canonicalLedger([
 {'Date':'01-11-2026','Debit':'100','Credit':'','Narration':'First'},
 {'Date':'01-11-2026','Debit':'100','Credit':'','Narration':'Second'}
],{date:'Date',debit:'Debit',credit:'Credit',description:'Narration'},'Bank');
assert.equal(runMatching(sameDateBank,sameDateLedger,0).matches.length,0,'Ambiguous one-to-one amount/date matches must not be proposed');
const highCandidateBank=canonicalBank([{'Date':'01-11-2026','Debit':'400','Credit':''}],{date:'Date',debit:'Debit',credit:'Credit'});
const highCandidateLedger=canonicalLedger(Array.from({length:41},(_,i)=>({'Date':'01-11-2026','Debit':'100','Credit':'','Voucher':`V${i}`})),{date:'Date',debit:'Debit',credit:'Credit',voucher:'Voucher'},'Bank');
assert.equal(runMatching(highCandidateBank,highCandidateLedger,0).matches.length,0,'Grouped search must defer when candidate pool exceeds its configured bound');
const stressDate=new Date(2026,10,1);
const stressBank=Array.from({length:5000},(_,i)=>({id:`SB${i}`,date:'2026-11-01',dateObj:stressDate,signed:-(100+i),reference:`REF${i}`,description:`PAYMENT ${i}`,sourceRow:i+1}));
const stressLedger=stressBank.map((x,i)=>({id:`SL${i}`,date:x.date,dateObj:stressDate,signed:x.signed,reference:x.reference,description:x.description,sourceRow:i+1}));
assert.equal(runMatching(stressBank,stressLedger,0).matches.length,5000,'Indexed exact-reference matching should handle a 5,000-row smoke test');
console.log('Ambiguity, candidate-bound and 5,000-row matching smoke tests passed.');
import {createManualGroupMatch} from '../js/engine.js';
const manualGroup=createManualGroupMatch(
 [{id:'MB1',date:'2026-11-01',dateObj:new Date(2026,10,1),signed:-200},{id:'MB2',date:'2026-11-01',dateObj:new Date(2026,10,1),signed:-300}],
 [{id:'ML1',date:'2026-11-01',dateObj:new Date(2026,10,1),signed:-500}],
 'MGTEST'
);
assert.equal(manualGroup.bankTotal,-500);
assert.equal(manualGroup.status,'APPROVED');
assert.throws(()=>createManualGroupMatch([{id:'B',dateObj:new Date(),signed:-500}],[{id:'L',dateObj:new Date(),signed:500}]),/same bank-effect direction/);
assert.throws(()=>createManualGroupMatch([{id:'B',dateObj:new Date(),signed:-500}],[{id:'L',dateObj:new Date(),signed:-400}]),/totals do not agree/);
console.log('Manual grouped matching tests passed.');
const invoiceBank=canonicalBank([{'Date':'01-11-2026','Debit':'2500','Credit':'','Reference':'INV-500'}],{date:'Date',debit:'Debit',credit:'Credit',reference:'Reference'});
const invoiceLedger=canonicalLedger([{'Date':'01-11-2026','Credit':'2500','Debit':'','Invoice':'INV-500'}],{date:'Date',debit:'Debit',credit:'Credit',invoice:'Invoice'},'Bank');
assert.equal(runMatching(invoiceBank,invoiceLedger,0).matches[0].rule,'EXACT_REFERENCE','Invoice identifier can be used as a reference match');
console.log('Invoice-reference matching tests passed.');
