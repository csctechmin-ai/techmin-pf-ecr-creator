/* TECHMIN Bank Reconciliation - deterministic accounting engine.
 * All monetary values are integer minor units (paise for INR).
 * Bank effect convention: positive = increases bank balance; negative = decreases it.
 */
export function parseMoney(v) {
  if (v === null || v === undefined || String(v).trim() === '') return { valid: true, paise: 0, empty: true };
  let raw = String(v).trim().replace(/[\u00A0\s]/g, '');
  const paren = /^\(.*\)$/.test(raw);
  raw = raw.replace(/^\((.*)\)$/, '$1');
  let sign = paren ? -1 : 1;
  if (/^-/.test(raw)) sign *= -1;
  raw = raw.replace(/^[+-]/, '');
  raw = raw.replace(/(?:DR|CR)$/i, '');
  raw = raw.replace(/[₹$€£,]/g, '');
  if (!/^\d+(?:\.\d{1,4})?$/.test(raw)) return { valid: false, paise: 0, empty: false };
  const [whole, fraction = ''] = raw.split('.');
  const fractionPaisa = Number((fraction + '00').slice(0, 2));
  // More than two decimal places are accepted only when extra digits are zero.
  if (fraction.length > 2 && /[1-9]/.test(fraction.slice(2))) return { valid: false, paise: 0, empty: false };
  const paise = Number(whole) * 100 + fractionPaisa;
  if (!Number.isSafeInteger(paise)) return { valid: false, paise: 0, empty: false };
  return { valid: true, paise: sign * paise, empty: false };
}
export const moneyToPaise = v => parseMoney(v).paise;
export const fmtMoney = (p, c = 'INR') => new Intl.NumberFormat('en-IN', { style: 'currency', currency: c || 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format((Number.isSafeInteger(p) ? p : 0) / 100);
export const norm = v => String(v ?? '').normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g, '');

function validDate(y, m, d) {
  const x = new Date(y, m - 1, d);
  return x.getFullYear() === y && x.getMonth() === m - 1 && x.getDate() === d ? x : null;
}
export function parseDate(v, preferredOrder = 'DMY') {
  if (v instanceof Date && !Number.isNaN(v.getTime())) return new Date(v.getFullYear(), v.getMonth(), v.getDate());
  if (typeof v === 'number' && v > 20000 && v < 80000) {
    const d = new Date(Date.UTC(1899, 11, 30) + v * 86400000);
    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  }
  const s = String(v ?? '').trim();
  if (!s) return null;
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:\s.*)?$/);
  if (m) return validDate(+m[1], +m[2], +m[3]);
  m = s.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})$/);
  if (m) {
    let a = +m[1], b = +m[2], y = +m[3]; if (y < 100) y += y < 50 ? 2000 : 1900;
    let day = a, month = b;
    if (preferredOrder === 'MDY') { day = b; month = a; }
    else if (preferredOrder === 'AUTO' && a <= 12 && b > 12) { day = b; month = a; }
    return validDate(y, month, day);
  }
  m = s.match(/^(\d{1,2})[-\s]([A-Za-z]{3})[-\s](\d{2,4})$/);
  if (m) { let y = +m[3]; if (y < 100) y += y < 50 ? 2000 : 1900; const month = new Date(`${m[2]} 1 2000`).getMonth() + 1; return validDate(y, month, +m[1]); }
  return null;
}
export const dateISO = d => d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '';
export const dayDiff = (a, b) => Math.round((a - b) / 86400000);
export function detectColumn(headers, terms) {
  const h = headers.map(x => norm(x));
  for (const t of terms) { const i = h.findIndex(x => x === norm(t)); if (i >= 0) return headers[i]; }
  for (const t of terms) { const i = h.findIndex(x => x.includes(norm(t))); if (i >= 0) return headers[i]; }
  return '';
}
function amountFromColumns(row, map, source) {
  const dr = parseMoney(map.debit ? row[map.debit] : '');
  const cr = parseMoney(map.credit ? row[map.credit] : '');
  if (!dr.valid || !cr.valid) return { valid: false, debit: 0, credit: 0, directionMissing: false };
  let debit = Math.abs(dr.paise), credit = Math.abs(cr.paise), directionMissing = false;
  if (!debit && !credit && map.amount) {
    const parsed = parseMoney(row[map.amount]);
    if (!parsed.valid) return { valid: false, debit: 0, credit: 0, directionMissing: false };
    const amount = Math.abs(parsed.paise);
    const dirRaw = norm((map.direction ? row[map.direction] : '') || String(row[map.amount] ?? '').match(/(DR|CR)\s*$/i)?.[1] || '');
    if (/^(DR|DEBIT|D|WITHDRAWAL|WITHDRAW)$/.test(dirRaw)) debit = amount;
    else if (/^(CR|CREDIT|C|DEPOSIT|RECEIPT)$/.test(dirRaw)) credit = amount;
    else if (parsed.paise < 0) source === 'BANK' ? debit = amount : credit = amount;
    else directionMissing = amount > 0;
  }
  if (debit && credit) return { valid: false, debit, credit, directionMissing, bothSides: true };
  return { valid: true, debit, credit, directionMissing, bothSides: false };
}
export function canonicalBank(rows, map, options = {}) {
  return rows.map((r, i) => {
    const amt = amountFromColumns(r, map, 'BANK'); const d = parseDate(r[map.date], options.dateOrder || 'DMY');
    const bal = map.balance ? parseMoney(r[map.balance]) : { valid: true, paise: 0, empty: true };
    return { id: `B${i + 1}`, source: 'BANK', date: dateISO(d), dateObj: d, valueDate: dateISO(parseDate(r[map.valueDate], options.dateOrder || 'DMY')), description: String(r[map.description] ?? ''), reference: String(r[map.reference] ?? ''), cheque: String(r[map.cheque] ?? ''), debit: amt.debit, credit: amt.credit, signed: amt.credit - amt.debit, directionMissing: amt.directionMissing, invalidAmount: !amt.valid, bothSides: amt.bothSides, zeroAmount: !(amt.debit || amt.credit), balance: bal.paise, balanceProvided: !!map.balance && String(r[map.balance] ?? '').trim() !== '', invalidBalance: !bal.valid, sourceRow: i + 2, matched: false, original: { ...r } };
  }).filter(x => x.date || x.debit || x.credit || x.description || x.reference);
}
export function canonicalLedger(rows, map, selectedAccount, options = {}) {
  const out = [];
  rows.forEach((r, i) => {
    const acct = String((map.account ? r[map.account] : '') ?? selectedAccount ?? '').trim() || String(selectedAccount || '').trim();
    if (selectedAccount && acct && acct.toLowerCase() !== selectedAccount.toLowerCase()) return;
    const amt = amountFromColumns(r, map, 'LEDGER'); const d = parseDate(r[map.date], options.dateOrder || 'DMY');
    if (!d && !amt.debit && !amt.credit && !r[map.description]) return;
    out.push({ id: `L${i + 1}`, source: 'LEDGER', date: dateISO(d), dateObj: d, description: String(r[map.description] ?? ''), party: String(r[map.party] ?? ''), reference: String(r[map.reference] ?? ''), invoice: String(r[map.invoice] ?? ''), cheque: String(r[map.cheque] ?? ''), voucher: String(r[map.voucher] ?? ''), voucherType: String(r[map.voucherType] ?? ''), account: acct, debit: amt.debit, credit: amt.credit, signed: amt.debit - amt.credit, invalidAmount: !amt.valid, directionMissing: amt.directionMissing, bothSides: amt.bothSides, zeroAmount: !(amt.debit || amt.credit), sourceRow: i + 2, matched: false, original: { ...r } });
  });
  return out;
}
function refScore(a, b) { const ar = norm(a.reference || a.cheque || a.invoice), br = norm(b.reference || b.cheque || b.invoice); return ar && br && ar === br ? 1 : 0; }
function textScore(a, b) {
  const x = norm(`${a.description || ''} ${a.party || ''}`), y = norm(`${b.description || ''} ${b.party || ''}`);
  if (!x || !y) return 0; if (x === y) return 1;
  const tokens = (String(`${a.description || ''} ${a.party || ''}`).toUpperCase().match(/[A-Z0-9]{3,}/g) || []).filter(t => norm(t).length >= 3);
  if (!tokens.length) return 0;
  return tokens.filter(t => norm(b.description || '').includes(norm(t)) || norm(b.party || '').includes(norm(t))).length / tokens.length;
}
function uniqueSubset(items, target, maxN = 4, maxNodes = 100000) {
  const candidates = items.filter(x => Math.sign(x.signed) === Math.sign(target) && Math.abs(x.signed) > 0 && Math.abs(x.signed) <= Math.abs(target));
  let solution = null, solutions = 0, nodes = 0;
  function dfs(start, sum, chosen) {
    if (++nodes > maxNodes || solutions > 1) return;
    if (sum === target && chosen.length > 1) { solutions++; if (!solution) solution = [...chosen]; return; }
    if (chosen.length >= maxN || Math.abs(sum) >= Math.abs(target)) return;
    for (let i = start; i < candidates.length; i++) {
      const next = sum + candidates[i].signed;
      if (Math.abs(next) <= Math.abs(target)) dfs(i + 1, next, [...chosen, candidates[i]]);
      if (nodes > maxNodes || solutions > 1) return;
    }
  }
  dfs(0, 0, []);
  return solutions === 1 ? solution : null;
}
function buildSignedDateIndex(items) {
  const index = new Map();
  for (const item of items) {
    const key = `${item.signed}|${item.date}`;
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(item);
  }
  for (const list of index.values()) list.sort((a, b) => (a.sourceRow || 0) - (b.sourceRow || 0));
  return index;
}
function candidatesByDate(index, signed, dateObj, tolerance, limit = 1001) {
  const out = [];
  for (let offset = -tolerance; offset <= tolerance; offset++) {
    const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate() + offset);
    const list = index.get(`${signed}|${dateISO(d)}`);
    if (list) { for (const item of list) { out.push(item); if (out.length >= limit) return out; } }
  }
  return out;
}
function buildSignDateIndex(items) {
  const index = new Map();
  for (const item of items) {
    const key = `${Math.sign(item.signed)}|${item.date}`;
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(item);
  }
  for (const list of index.values()) list.sort((a, b) => (a.sourceRow || 0) - (b.sourceRow || 0));
  return index;
}
function candidatesBySignDate(index, sign, dateObj, tolerance, limit = 41) {
  const out = [];
  for (let offset = -tolerance; offset <= tolerance; offset++) {
    const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate() + offset);
    const list = index.get(`${sign}|${dateISO(d)}`);
    if (list) { for (const item of list) { out.push(item); if (out.length >= limit) return out; } }
  }
  return out;
}
function referenceTokens(item) { return [...new Set([item.reference, item.cheque, item.invoice].map(norm).filter(Boolean))]; }
function buildReferenceIndex(items) {
  const index = new Map();
  for (const item of items) for (const reference of referenceTokens(item)) {
    const key = `${item.signed}|${reference}`;
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(item);
  }
  return index;
}

export function runMatching(bank, ledger, tolerance = 2) {
  const B = bank.map(x => ({ ...x, matched: false })), L = ledger.map(x => ({ ...x, matched: false })), matches = [];
  const validB = B.filter(x => x.signed && !x.invalidAmount && !x.directionMissing && !x.bothSides && !x.zeroAmount && x.dateObj);
  const validL = L.filter(x => x.signed && !x.invalidAmount && !x.directionMissing && !x.bothSides && !x.zeroAmount && x.dateObj);
  const ledgerBySignedDate = buildSignedDateIndex(validL), bankBySignedDate = buildSignedDateIndex(validB);
  const ledgerBySignDate = buildSignDateIndex(validL), bankBySignDate = buildSignDateIndex(validB);
  const ledgerByRef = buildReferenceIndex(validL);
  const add = (bs, ls, rule, score, reason) => {
    bs.forEach(x => x.matched = true); ls.forEach(x => x.matched = true);
    matches.push({ id: `M${matches.length + 1}`, bankIds: bs.map(x => x.id), ledgerIds: ls.map(x => x.id), bankTotal: bs.reduce((s, x) => s + x.signed, 0), ledgerTotal: ls.reduce((s, x) => s + x.signed, 0), rule, score, reason, status: 'PROPOSED', group: bs.length > 1 || ls.length > 1 });
  };
  const tol = Math.max(0, Math.min(31, Number(tolerance) || 0));
  // Priority 1: exact signed amount + exact normalised reference/cheque.
  for (const b of validB.filter(x => !x.matched)) {
    const refs = referenceTokens(b); if (!refs.length) continue;
    const candidates = new Set();
    for (const ref of refs) { for (const l of (ledgerByRef.get(`${b.signed}|${ref}`) || [])) { if (!l.matched) candidates.add(l); if (candidates.size > 1) break; } if (candidates.size > 1) break; }
    const c = [...candidates];
    if (c.length === 1) add([b], [c[0]], 'EXACT_REFERENCE', 100, 'Exact signed amount and exact normalised reference, cheque or invoice identifier.');
  }
  // Priority 2: exact signed amount + a unique candidate within the configured date window.
  for (const b of validB.filter(x => !x.matched)) {
    const c = candidatesByDate(ledgerBySignedDate, b.signed, b.dateObj, tol).filter(l => !l.matched);
    if (c.length === 1) add([b], [c[0]], 'AMOUNT_DATE', 95, `Exact signed amount; date difference ${Math.abs(dayDiff(b.dateObj, c[0].dateObj))} day(s).`);
  }
  // Priority 3: amount/date bucket narrows narration similarity; it never matches across the whole ledger.
  for (const b of validB.filter(x => !x.matched)) {
    const pool = candidatesByDate(ledgerBySignedDate, b.signed, b.dateObj, Math.max(tol, 2), 1001);
    const c = pool.length > 1000 ? [] : pool.filter(l => !l.matched && textScore(b, l) >= 0.65).slice(0, 2);
    if (c.length === 1) add([b], [c[0]], 'AMOUNT_DESCRIPTION', 85, 'Exact signed amount, date window and narration/party similarity; manual verification required.');
  }
  // Grouped matching is deliberately bounded. If the candidate pool is too large, defer to manual review.
  const groupWindow = Math.max(tol, 5);
  for (const b of validB.filter(x => !x.matched)) {
    const pool = candidatesBySignDate(ledgerBySignDate, Math.sign(b.signed), b.dateObj, groupWindow)
      .filter(l => !l.matched && Math.sign(l.signed) === Math.sign(b.signed) && Math.abs(l.signed) <= Math.abs(b.signed));
    if (pool.length > 0 && pool.length <= 40) {
      const found = uniqueSubset(pool, b.signed, 4);
      if (found) add([b], found, 'ONE_TO_MANY', 80, 'Unique bounded combination of ledger entries equals one bank transaction; manual approval required.');
    }
  }
  for (const l of validL.filter(x => !x.matched)) {
    const pool = candidatesBySignDate(bankBySignDate, Math.sign(l.signed), l.dateObj, groupWindow)
      .filter(b => !b.matched && Math.sign(b.signed) === Math.sign(l.signed) && Math.abs(b.signed) <= Math.abs(l.signed));
    if (pool.length > 0 && pool.length <= 40) {
      const found = uniqueSubset(pool, l.signed, 4);
      if (found) add(found, [l], 'MANY_TO_ONE', 80, 'Unique bounded combination of bank transactions equals one ledger entry; manual approval required.');
    }
  }
  return { bank: B, ledger: L, matches, unmatchedBank: B.filter(x => !x.matched), unmatchedLedger: L.filter(x => !x.matched), invalidBank: B.filter(x => x.invalidAmount || x.directionMissing || x.bothSides || x.zeroAmount || !x.dateObj), invalidLedger: L.filter(x => x.invalidAmount || x.directionMissing || x.bothSides || x.zeroAmount || !x.dateObj) };
}

export function preserveApprovedMatches(previous, next) {
  if (!previous?.matches?.length || !next?.bank || !next?.ledger) return next;
  const oldBank = new Map((previous.bank || []).map(x => [x.id, x]));
  const oldLedger = new Map((previous.ledger || []).map(x => [x.id, x]));
  const newBank = new Map(next.bank.map(x => [x.id, x]));
  const newLedger = new Map(next.ledger.map(x => [x.id, x]));
  const usedB = new Set(), usedL = new Set(), preserved = [];
  const fingerprint = x => [x.date || '', x.signed, norm(x.reference || ''), norm(x.cheque || ''), norm(x.invoice || ''), norm(x.description || ''), norm(x.party || ''), norm(x.voucher || ''), norm(x.account || '')].join('|');
  for (const match of previous.matches.filter(m => m.status === 'APPROVED')) {
    const bs = match.bankIds.map(id => [oldBank.get(id), newBank.get(id)]);
    const ls = match.ledgerIds.map(id => [oldLedger.get(id), newLedger.get(id)]);
    if (!bs.length || !ls.length || bs.some(([a,b]) => !a || !b || fingerprint(a) !== fingerprint(b)) || ls.some(([a,b]) => !a || !b || fingerprint(a) !== fingerprint(b))) continue;
    if (match.bankIds.some(id => usedB.has(id)) || match.ledgerIds.some(id => usedL.has(id))) continue;
    const bankTotal = bs.reduce((sum, pair) => sum + pair[1].signed, 0);
    const ledgerTotal = ls.reduce((sum, pair) => sum + pair[1].signed, 0);
    if (bankTotal !== ledgerTotal) continue;
    match.bankIds.forEach(id => usedB.add(id)); match.ledgerIds.forEach(id => usedL.add(id));
    preserved.push({ ...match, status: 'APPROVED' });
  }
  if (!preserved.length) return next;
  next.matches = next.matches.filter(m => !m.bankIds.some(id => usedB.has(id)) && !m.ledgerIds.some(id => usedL.has(id)));
  next.matches.push(...preserved);
  const approvedB = new Set(), approvedL = new Set(), reservedB = new Set(), reservedL = new Set();
  next.matches.filter(m => m.status === 'APPROVED' || m.status === 'PROPOSED').forEach(m => { m.bankIds.forEach(id => reservedB.add(id)); m.ledgerIds.forEach(id => reservedL.add(id)); });
  next.matches.filter(m => m.status === 'APPROVED').forEach(m => { m.bankIds.forEach(id => approvedB.add(id)); m.ledgerIds.forEach(id => approvedL.add(id)); });
  next.bank.forEach(x => x.matched = approvedB.has(x.id));
  next.ledger.forEach(x => x.matched = approvedL.has(x.id));
  next.unmatchedBank = next.bank.filter(x => !reservedB.has(x.id));
  next.unmatchedLedger = next.ledger.filter(x => !reservedL.has(x.id));
  return next;
}

export function createManualGroupMatch(bankItems, ledgerItems, id = 'MANUAL-GROUP') {
  if (!Array.isArray(bankItems) || !Array.isArray(ledgerItems) || !bankItems.length || !ledgerItems.length) throw new Error('Select at least one bank transaction and one book ledger transaction.');
  const bankIds = new Set(bankItems.map(x => x.id)), ledgerIds = new Set(ledgerItems.map(x => x.id));
  if (bankIds.size !== bankItems.length || ledgerIds.size !== ledgerItems.length) throw new Error('Duplicate transaction selection detected.');
  const valid = items => items.every(x => Number.isSafeInteger(x.signed) && x.signed !== 0 && x.dateObj && !x.invalidAmount && !x.directionMissing && !x.bothSides && !x.zeroAmount);
  if (!valid(bankItems) || !valid(ledgerItems)) throw new Error('Selected transactions contain invalid amounts, dates or directions.');
  const bankSigns = new Set(bankItems.map(x => Math.sign(x.signed))), ledgerSigns = new Set(ledgerItems.map(x => Math.sign(x.signed)));
  if (bankSigns.size !== 1 || ledgerSigns.size !== 1 || [...bankSigns][0] !== [...ledgerSigns][0]) throw new Error('All selected transactions on both sides must have the same bank-effect direction.');
  const bankTotal = bankItems.reduce((sum, x) => sum + x.signed, 0), ledgerTotal = ledgerItems.reduce((sum, x) => sum + x.signed, 0);
  if (bankTotal !== ledgerTotal) throw new Error('The selected bank and ledger totals do not agree exactly.');
  return { id, bankIds: [...bankIds], ledgerIds: [...ledgerIds], bankTotal, ledgerTotal, rule: 'MANUAL_GROUP', score: 100, reason: 'Manually grouped by the user after checking the supporting vouchers and bank statement.', status: 'APPROVED', group: bankItems.length > 1 || ledgerItems.length > 1, manuallyCreated: true };
}

export function getUnapprovedTransactions(results) {
  const approvedB = new Set(), approvedL = new Set();
  (results?.matches || []).filter(m => m.status === 'APPROVED').forEach(m => { m.bankIds.forEach(id => approvedB.add(id)); m.ledgerIds.forEach(id => approvedL.add(id)); });
  return { bank: (results?.bank || []).filter(x => !approvedB.has(x.id)), ledger: (results?.ledger || []).filter(x => !approvedL.has(x.id)) };
}
export function calculateBRS(bankClosing, bookClosing, bankOnly, ledgerOnly) {
  const bankOnlyEffect = bankOnly.reduce((s, x) => s + x.signed, 0), ledgerOnlyEffect = ledgerOnly.reduce((s, x) => s + x.signed, 0);
  const adjustedBook = bookClosing + bankOnlyEffect - ledgerOnlyEffect;
  const adjustedBank = bankClosing - bankOnlyEffect + ledgerOnlyEffect;
  return { bankClosing, bookClosing, bankOnlyEffect, ledgerOnlyEffect, adjustedBank, adjustedBook, difference: adjustedBank - bookClosing };
}
