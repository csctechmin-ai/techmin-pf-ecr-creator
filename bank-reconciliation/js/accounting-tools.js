import { norm, fmtMoney } from './engine.js';

export function findDuplicateCandidates(rows) {
  const seen = new Map(), out = [];
  for (const x of rows) {
    const ref = norm(x.reference || x.cheque || '');
    const key = [x.date, x.signed, ref, norm(x.description)].join('|');
    if (seen.has(key)) out.push({ transaction: x, duplicateOf: seen.get(key), basis: ref ? 'DATE_AMOUNT_REFERENCE_DESCRIPTION' : 'DATE_AMOUNT_DESCRIPTION' });
    else seen.set(key, x.id);
  }
  return out;
}

export function validateBankStatement(rows, opening, closing) {
  const issues = [];
  if (!rows.length) return { valid: false, issues: [{ code: 'EMPTY_STATEMENT', message: 'No bank transactions imported.' }] };
  const invalid = rows.filter(x => !x.dateObj || x.invalidAmount || x.directionMissing || x.bothSides || x.zeroAmount || x.invalidBalance);
  invalid.forEach(x => issues.push({ code: 'INVALID_TRANSACTION_ROW', id: x.id, sourceRow: x.sourceRow, message: 'Transaction has an invalid date, amount, debit/credit direction or running balance.' }));
  const withDates = rows.filter(x => x.dateObj);
  const ascending = withDates.every((x, i) => i === 0 || x.date >= withDates[i - 1].date);
  const descending = withDates.every((x, i) => i === 0 || x.date <= withDates[i - 1].date);
  if (!ascending && !descending) issues.push({ code: 'NON_MONOTONIC_DATES', message: 'Statement dates are not in chronological or reverse-chronological order. Review source row order before relying on running-balance validation.' });
  const ordered = [...rows].sort((a, b) => (a.date || '').localeCompare(b.date || '') || (ascending ? a.sourceRow - b.sourceRow : b.sourceRow - a.sourceRow));
  let impliedOpening = Number.isSafeInteger(opening) ? opening : undefined;
  if (impliedOpening === undefined) {
    const first = ordered.find(x => x.balanceProvided);
    if (first) impliedOpening = first.balance - first.signed;
  }
  let prev = impliedOpening, checked = 0;
  for (const x of ordered) {
    if (x.balanceProvided) {
      if (Number.isSafeInteger(prev)) {
        const expected = prev + x.signed;
        if (expected !== x.balance) issues.push({ code: 'RUNNING_BALANCE_MISMATCH', id: x.id, date: x.date, expected, actual: x.balance, message: 'Running balance does not agree with the previous balance and this transaction.' });
      }
      prev = x.balance; checked++;
    } else if (Number.isSafeInteger(prev)) prev += x.signed;
  }
  const computed = Number.isSafeInteger(impliedOpening) ? impliedOpening + rows.reduce((s, x) => s + x.signed, 0) : null;
  if (Number.isSafeInteger(closing) && computed !== null && computed !== closing) issues.push({ code: 'CLOSING_BALANCE_MISMATCH', expected: computed, actual: closing, message: 'Opening balance plus imported bank movement does not equal entered closing balance.' });
  return { valid: issues.length === 0, issues, checkedRunningBalances: checked, impliedOpening: impliedOpening ?? null, computedClosing: computed };
}

export function applyBankRules(unmatchedBank, rules = []) {
  return unmatchedBank.map(tx => {
    const text = norm(tx.description);
    const rule = rules.find(r => r.enabled !== false && (!r.direction || r.direction === (tx.signed < 0 ? 'DEBIT' : 'CREDIT')) &&
      (r.matchType === 'EXACT' ? text === norm(r.pattern) : r.matchType === 'STARTS' ? text.startsWith(norm(r.pattern)) : r.matchType === 'ENDS' ? text.endsWith(norm(r.pattern)) : text.includes(norm(r.pattern))));
    return { ...tx, suggestedAccount: rule?.account || '', suggestedRule: rule?.name || '', suggestionStatus: rule ? 'PENDING' : 'NONE' };
  });
}

export function buildOutstandingItems(bank, ledger, matches = []) {
  const matchedB = new Set(), matchedL = new Set(), pendingB = new Set(), pendingL = new Set();
  matches.filter(m => m.status === 'APPROVED').forEach(m => { m.bankIds.forEach(id => matchedB.add(id)); m.ledgerIds.forEach(id => matchedL.add(id)); });
  matches.filter(m => m.status === 'PROPOSED').forEach(m => { m.bankIds.forEach(id => pendingB.add(id)); m.ledgerIds.forEach(id => pendingL.add(id)); });
  const pendingMatches = matches.filter(m => m.status === 'PROPOSED').map(m => ({ ...m, bankTransactions: m.bankIds.map(id => bank.find(x => x.id === id)).filter(Boolean), ledgerTransactions: m.ledgerIds.map(id => ledger.find(x => x.id === id)).filter(Boolean) }));
  return {
    pendingMatches,
    unpresentedCheques: ledger.filter(x => !matchedL.has(x.id) && !pendingL.has(x.id) && x.signed < 0),
    depositsInTransit: ledger.filter(x => !matchedL.has(x.id) && !pendingL.has(x.id) && x.signed > 0),
    bankOnly: bank.filter(x => !matchedB.has(x.id) && !pendingB.has(x.id))
  };
}

export function makeAdjustmentSuggestion(tx, account = 'To be classified') {
  const amount = Math.abs(tx.signed);
  const bankLedgerDebit = tx.signed > 0 ? amount : 0;
  const bankLedgerCredit = tx.signed < 0 ? amount : 0;
  const counterLedgerDebit = tx.signed < 0 ? amount : 0;
  const counterLedgerCredit = tx.signed > 0 ? amount : 0;
  return { id: `ADJ-${tx.id}`, sourceTransactionId: tx.id, date: tx.date, description: tx.description, proposedAccount: account, amount, status: 'PENDING', bankLedgerDebit, bankLedgerCredit, counterLedgerDebit, counterLedgerCredit, requiresHumanApproval: true };
}
export function buildAuditEntry(action, details = {}) {
  return { id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, at: new Date().toISOString(), action, details };
}
export function formatReportMoney(paise, currency = 'INR') { return fmtMoney(paise, currency); }
