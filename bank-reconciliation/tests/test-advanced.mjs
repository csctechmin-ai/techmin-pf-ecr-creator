import assert from 'node:assert/strict';
import {inspectLedger,scoreLedgerMapping,validateLedgerMapping,normaliseVoucherRows,expandTallyVoucherRows} from '../js/ledger-mapping.js';
import {canonicalBank} from '../js/engine.js';
import {findDuplicateCandidates,validateBankStatement,applyBankRules,buildOutstandingItems,makeAdjustmentSuggestion} from '../js/accounting-tools.js';
const amountBank=canonicalBank([{'Date':'03-11-2026','Amount':'1250.00','Dr/Cr':'DR'}],{date:'Date',amount:'Amount',direction:'Dr/Cr'});
assert.equal(amountBank[0].signed,-125000);
const tallyAmountBank=canonicalBank([{'Date':'03-11-2026','Amount':'₹2,500.00 Dr'}],{date:'Date',amount:'Amount'});
assert.equal(tallyAmountBank[0].signed,-250000);
const headers=['Date','Voucher No','Voucher Type','Particulars','Debit','Credit','Reference'];
const rows=[
 {'Date':'01-11-2026','Voucher No':'PV001','Voucher Type':'Payment','Particulars':'Federal Bank Current Account','Debit':'10000','Credit':'','Reference':'UTR001'},
 {'Date':'02-11-2026','Voucher No':'RV002','Voucher Type':'Receipt','Particulars':'Federal Bank Current Account','Debit':'15000','Credit':'','Reference':'UTR002'}
];
const tallyRows=expandTallyVoucherRows([{'Date':'01-11-2026','Voucher No':'PV10','Voucher Type':'Payment','Particulars':'Supplier','Debit':'1000','Credit':''},{'Date':'','Voucher No':'','Voucher Type':'','Particulars':'Federal Bank Current Account','Debit':'','Credit':'1000'}],{date:'Date',voucher:'Voucher No',voucherType:'Voucher Type'});
assert.equal(tallyRows[1]['Date'],'01-11-2026');
assert.equal(tallyRows[1]['Voucher No'],'PV10');
const info=inspectLedger(rows,headers,{account:'Particulars',voucherType:'Voucher Type'});
assert.equal(info.accounts.length,1);
assert.ok(scoreLedgerMapping({bank:'Federal Bank'},'Federal Bank Current Account').score>=45);
const normed=normaliseVoucherRows(rows,{date:'Date',voucher:'Voucher No',voucherType:'Voucher Type',account:'Particulars',debit:'Debit',credit:'Credit',reference:'Reference'},'Federal Bank Current Account');
assert.equal(normed.transactions.length,2);
assert.equal(normed.transactions[0].signed,1000000);
const amountLedger=normaliseVoucherRows([{'Date':'04-11-2026','Amount':'750.00','Dr/Cr':'CR'}],{date:'Date',amount:'Amount',direction:'Dr/Cr'},'Federal Bank Current Account');
assert.equal(amountLedger.transactions[0].signed,-75000);
const tallyAmountLedger=normaliseVoucherRows([{'Date':'04-11-2026','Amount':'₹1,250 Cr'}],{date:'Date',amount:'Amount'},'Federal Bank Current Account');
assert.equal(tallyAmountLedger.transactions[0].signed,-125000);
const val=validateLedgerMapping({rows,transactions:normed.transactions,account:'Federal Bank Current Account'});
assert.equal(val.valid,true);
const bank=[{id:'B1',date:'2026-11-01',signed:-1000000,description:'NEFT BANK CHARGE',reference:'',balance:9000000},{id:'B2',date:'2026-11-01',signed:-1000000,description:'NEFT BANK CHARGE',reference:'',balance:8000000}];
assert.equal(findDuplicateCandidates(bank).length,1);
const integrity=validateBankStatement(bank,10000000,8000000);
assert.equal(integrity.computedClosing,8000000);
const ruled=applyBankRules([bank[0]],[{name:'NEFT fee',pattern:'NEFT',account:'Bank Charges',matchType:'CONTAINS',enabled:true}]);
assert.equal(ruled[0].suggestedAccount,'Bank Charges');
const suggestion=makeAdjustmentSuggestion(ruled[0],ruled[0].suggestedAccount);
assert.equal(suggestion.requiresHumanApproval,true);
assert.equal(suggestion.counterLedgerDebit,1000000);
assert.equal(suggestion.bankLedgerCredit,1000000);
const creditSuggestion=makeAdjustmentSuggestion({id:'BCR',date:'2026-11-02',description:'INTEREST CREDIT',signed:25000},'Interest Received');
assert.equal(creditSuggestion.bankLedgerDebit,25000);
assert.equal(creditSuggestion.counterLedgerCredit,25000);
const outstanding=buildOutstandingItems(bank,normed.transactions,[]);
assert.equal(outstanding.bankOnly.length,2);
console.log('All advanced mapping, integrity, rules, outstanding and adjustment tests passed.');

// Ledger continuation rows inherit voucher metadata; invalid amount/direction warnings are surfaced.
const continuation=expandTallyVoucherRows([
 {'Date':'05-11-2026','Voucher No':'PV050','Voucher Type':'Payment','Account':'Supplier','Debit':'','Credit':'500'},
 {'Date':'','Voucher No':'','Voucher Type':'','Account':'Federal Bank','Debit':'','Credit':'500'}
],{date:'Date',voucher:'Voucher No',voucherType:'Voucher Type'});
assert.equal(continuation[1]['Date'],'05-11-2026');
assert.equal(continuation[1]['Voucher No'],'PV050');
const badLedger=normaliseVoucherRows([{'Date':'05-11-2026','Amount':'500'}],{date:'Date',amount:'Amount'},'Federal Bank');
assert.ok(badLedger.warnings.some(x=>x.code==='LEDGER_DIRECTION_MISSING'));
console.log('Ledger mapping regression tests passed.');
const repeatedVoucher=expandTallyVoucherRows([
 {'Date':'05-11-2026','Voucher No':'PV051','Voucher Type':'Payment','Account':'Supplier','Debit':'100','Credit':''},
 {'Date':'','Voucher No':'PV051','Voucher Type':'Payment','Account':'Federal Bank','Debit':'','Credit':'100'}
],{date:'Date',voucher:'Voucher No',voucherType:'Voucher Type'});
assert.equal(repeatedVoucher[1]['Date'],'05-11-2026','Repeated voucher identifiers on continuation lines must retain the original date');
console.log('Repeated Tally continuation-row tests passed.');
const pendingOutstanding=buildOutstandingItems(
 [{id:'PB1',date:'2026-11-01',signed:-100,description:'BANK LINE'}],
 [{id:'PL1',date:'2026-11-01',signed:-100,description:'BOOK LINE'}],
 [{id:'PM1',status:'PROPOSED',bankIds:['PB1'],ledgerIds:['PL1'],bankTotal:-100,reason:'Candidate'}]
);
assert.equal(pendingOutstanding.pendingMatches.length,1);
assert.equal(pendingOutstanding.bankOnly.length,0,'Pending match candidate should not be misclassified as a bank-only item');
assert.equal(pendingOutstanding.unpresentedCheques.length,0,'Pending match candidate should not be misclassified as an unpresented cheque');
console.log('Pending-match outstanding classification tests passed.');
const descendingRows=canonicalBank([
 {'Date':'03-11-2026','Debit':'0','Credit':'300','Balance':'10400'},
 {'Date':'02-11-2026','Debit':'200','Credit':'0','Balance':'10100'},
 {'Date':'01-11-2026','Debit':'0','Credit':'10000','Balance':'10300'}
],{date:'Date',debit:'Debit',credit:'Credit',balance:'Balance'});
const descendingCheck=validateBankStatement(descendingRows,30000,1040000);
assert.equal(descendingCheck.valid,true,'Reverse chronological statements should be checked in chronological transaction order');
console.log('Reverse-chronological bank statement tests passed.');
