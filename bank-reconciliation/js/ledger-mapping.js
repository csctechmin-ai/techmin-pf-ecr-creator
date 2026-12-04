import { moneyToPaise, parseMoney, parseDate, norm, dateISO } from './engine.js';

const BANK_WORDS = ['BANK', 'CURRENT ACCOUNT', 'SAVINGS ACCOUNT', 'OD ACCOUNT', 'CASH CREDIT'];
const BANK_NAMES = ['FEDERAL', 'HDFC', 'ICICI', 'SBI', 'STATEBANK', 'AXIS', 'CANARA', 'KOTAK', 'IDFC', 'UNION', 'PNB', 'INDIANBANK', 'SOUTHINDIAN'];

/** Carry Tally's blank continuation columns only within the same voucher.
 * A new voucher starts when a date or voucher number is supplied. */
export function expandTallyVoucherRows(rows, map = {}) {
  let last = {};
  return rows.map((row, i) => {
    const out = { ...row };
    const dateCol = map.date, voucherCol = map.voucher, typeCol = map.voucherType;
    const currentDate = dateCol ? String(out[dateCol] ?? '').trim() : '';
    const currentVoucher = voucherCol ? String(out[voucherCol] ?? '').trim() : '';
    const newVoucherNumber = currentVoucher && currentVoucher !== String(last.voucher ?? '').trim();
    const hasNewVoucher = !!currentDate || !!newVoucherNumber;
    if (hasNewVoucher) last = {};
    for (const key of ['date', 'voucher', 'voucherType']) {
      const col = map[key]; if (!col) continue;
      const value = String(out[col] ?? '').trim();
      if (value) last[key] = out[col];
      else if (last[key] !== undefined) out[col] = last[key];
    }
    out.__sourceRow = i + 2;
    return out;
  });
}

export function inspectLedger(rows, headers, mapping = {}) {
  const accounts = new Map(), voucherTypes = new Map(), issues = [];
  for (const [i, row] of rows.entries()) {
    const account = String(row[mapping.account] ?? row['Ledger Name'] ?? row['Ledger'] ?? row['Account'] ?? '').trim();
    if (account) accounts.set(account, (accounts.get(account) || 0) + 1);
    const vt = String(row[mapping.voucherType] ?? row['Voucher Type'] ?? row['Vch Type'] ?? '').trim();
    if (vt) voucherTypes.set(vt, (voucherTypes.get(vt) || 0) + 1);
    if (!Object.values(row).some(v => String(v ?? '').trim())) issues.push({ row: i + 2, code: 'EMPTY_ROW', message: 'Empty row' });
  }
  const suggestions = [...accounts.keys()].map(name => ({ name, count: accounts.get(name), score: bankNameScore(name), reasons: bankNameReasons(name) })).sort((a, b) => b.score - a.score);
  return { accounts: [...accounts.keys()], voucherTypes: [...voucherTypes.entries()].map(([name, count]) => ({ name, count })), suggestions, issues, headers };
}
function bankNameScore(name) {
  const n = norm(name); let score = 0;
  if (BANK_WORDS.some(w => n.includes(norm(w)))) score += 15;
  if (BANK_NAMES.some(w => n.includes(w))) score += 35;
  if (n.includes('ACCOUNT')) score += 15;
  return Math.min(score, 65);
}
function bankNameReasons(name) {
  const n = norm(name);
  return [...BANK_WORDS.filter(w => n.includes(norm(w))), ...BANK_NAMES.filter(w => n.includes(w))];
}
export function scoreLedgerMapping(bank = { bank: '', nickname: '', account: '' }, ledgerName = '') {
  const b = norm([bank.bank, bank.nickname].filter(Boolean).join(' ')), l = norm(ledgerName);
  if (!l) return { score: 0, level: 'LOW', reasons: [] };
  const reasons = []; let score = 0;
  const bankTokens = b.match(/[A-Z0-9]{3,}/g) || [];
  const hits = bankTokens.filter(t => l.includes(t));
  if (hits.length) { score += Math.min(55, hits.length * 30); reasons.push(`Bank name token match: ${hits.join(', ')}`); }
  if (l.includes('BANK') || l.includes('ACCOUNT')) { score += 15; reasons.push('Ledger name resembles a bank account'); }
  const accountDigits = String(bank.account || '').replace(/\D/g, '');
  if (accountDigits.length >= 4 && l.includes(accountDigits.slice(-4))) { score += 30; reasons.push('Account suffix match'); }
  score = Math.min(score, 100);
  return { score, level: score >= 85 ? 'HIGH' : score >= 55 ? 'MEDIUM' : 'LOW', reasons };
}

/** Interpret the selected bank ledger's own posting line.
 * Tally convention: debit to bank ledger increases book bank balance; credit decreases it.
 * Signed bank effect therefore equals debit - credit. */
export function normaliseVoucherRows(rows, map, selectedAccount, options = {}) {
  const out = [], warnings = [];
  rows.forEach((r, i) => {
    const sourceRow = Number(r.__sourceRow || i + 2);
    const account = String((map.account ? r[map.account] : '') ?? '').trim() || String(selectedAccount || '').trim();
    if (selectedAccount && account && account.toLocaleLowerCase() !== selectedAccount.toLocaleLowerCase()) return;
    const dr = parseMoney(map.debit ? r[map.debit] : '');
    const cr = parseMoney(map.credit ? r[map.credit] : '');
    if (!dr.valid || !cr.valid) { warnings.push({ row: sourceRow, code: 'INVALID_AMOUNT', message: 'Debit or credit value is not a valid monetary amount.' }); return; }
    let debit = Math.abs(dr.paise), credit = Math.abs(cr.paise), directionMissing = false;
    if (!debit && !credit && map.amount) {
      const amt = parseMoney(r[map.amount]);
      if (!amt.valid) { warnings.push({ row: sourceRow, code: 'INVALID_AMOUNT', message: 'Single amount value is invalid.' }); return; }
      const dir = norm((map.direction ? r[map.direction] : '') || String(r[map.amount] ?? '').match(/(DR|CR)\s*$/i)?.[1] || '');
      if (/^(DR|DEBIT|D)$/.test(dir)) debit = Math.abs(amt.paise);
      else if (/^(CR|CREDIT|C)$/.test(dir)) credit = Math.abs(amt.paise);
      else if (amt.paise < 0) credit = Math.abs(amt.paise);
      else directionMissing = Math.abs(amt.paise) > 0;
    }
    if (debit && credit) warnings.push({ row: sourceRow, code: 'BOTH_SIDES', message: 'Both debit and credit are populated on this bank-ledger line. Verify source mapping.' });
    if (directionMissing) warnings.push({ row: sourceRow, code: 'LEDGER_DIRECTION_MISSING', message: 'Single amount column has no recognised debit/credit direction.' });
    const date = parseDate(r[map.date], options.dateOrder || 'DMY');
    if (!date && (debit || credit)) warnings.push({ row: sourceRow, code: 'INVALID_DATE', message: 'Transaction amount exists but date is missing or invalid.' });
    if (!date && !debit && !credit) return;
    if (!debit && !credit) warnings.push({ row: sourceRow, code: 'NO_AMOUNT', message: 'Ledger row has no non-zero bank-ledger debit or credit amount.' });
    out.push({
      id: `L${sourceRow}`, source: 'LEDGER', date: dateISO(date), dateObj: date,
      description: String(r[map.description] ?? ''), party: String(r[map.party] ?? ''),
      reference: String(r[map.reference] ?? ''), invoice: String(r[map.invoice] ?? ''), cheque: String(r[map.cheque] ?? ''),
      voucher: String(r[map.voucher] ?? ''), voucherType: String(r[map.voucherType] ?? ''),
      account, debit, credit, signed: debit - credit, sourceRow, matched: false,
      invalidAmount: false, directionMissing, bothSides: !!(debit && credit), original: { ...r }
    });
  });
  return { transactions: out, warnings };
}
export function validateLedgerMapping({ rows, transactions, warnings = [], account, bankOpening, bookOpening, bankClosing, bookClosing }) {
  const issues = [];
  if (!account) issues.push({ severity: 'BLOCKER', code: 'NO_BANK_LEDGER', message: 'Select the exact book ledger representing this bank account.' });
  if (!transactions.length) issues.push({ severity: 'BLOCKER', code: 'NO_LEDGER_ROWS', message: 'No transaction rows were mapped to the selected ledger.' });
  if (rows?.length && transactions.length === 0) issues.push({ severity: 'BLOCKER', code: 'ACCOUNT_NOT_FOUND', message: 'Selected account was not found in the imported rows.' });
  const invalid = (transactions || []).filter(x => !x.dateObj || x.directionMissing || x.bothSides || x.invalidAmount || !x.signed);
  const blockingWarnings = (warnings || []).filter(x => ['INVALID_AMOUNT','BOTH_SIDES','LEDGER_DIRECTION_MISSING','INVALID_DATE','NO_AMOUNT'].includes(x.code));
  if (invalid.length || blockingWarnings.length) issues.push({ severity: 'BLOCKER', code: 'INVALID_LEDGER_TRANSACTIONS', message: `${Math.max(invalid.length, blockingWarnings.length)} selected-ledger row(s) have invalid dates, amounts, missing direction or zero amount.` });
  if (Number.isFinite(bankOpening) && Number.isFinite(bookOpening) && bankOpening !== bookOpening) issues.push({ severity: 'WARNING', code: 'OPENING_BALANCE_DIFF', message: 'Bank and book opening balances differ; investigate brought-forward items.' });
  const sum = (transactions || []).reduce((s, x) => s + x.signed, 0);
  if (Number.isFinite(bookOpening) && Number.isFinite(bookClosing) && bookOpening + sum !== bookClosing) issues.push({ severity: 'WARNING', code: 'LEDGER_ROLL_FORWARD', message: 'Opening balance plus selected bank-ledger postings does not equal the entered closing balance.' });
  return { valid: !issues.some(x => x.severity === 'BLOCKER'), issues, transactionCount: transactions.length, netMovement: sum };
}
export function detectVoucherGroups(rows, map) {
  const groups = new Map();
  rows.forEach((r, i) => {
    const key = String(r[map.voucher] ?? '').trim(); if (!key) return;
    if (!groups.has(key)) groups.set(key, []);
    const debit = moneyToPaise(r[map.debit]), credit = moneyToPaise(r[map.credit]);
    groups.get(key).push({ row: Number(r.__sourceRow || i + 2), account: String(r[map.account] ?? ''), debit, credit, voucherType: String(r[map.voucherType] ?? '') });
  });
  return [...groups].map(([voucher, lines]) => ({ voucher, lines, balanced: lines.reduce((s, x) => s + x.debit - x.credit, 0) === 0, bankLines: lines.filter(x => x.account) }));
}
