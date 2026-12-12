/**
 * Techmin HR Solutions - EPFO Member Registration File Generator: accounts and activation service.
 * Google Apps Script web app (standalone). See SETUP.md in this folder.
 *
 * What it does
 *  - register an employer (name, address, GSTIN, mobile, e-mail, establishment code); a 6-digit code is e-mailed;
 *    the employer enters the code and creates a password
 *  - sign in / sign out, forgot password (code by e-mail)
 *  - activation payment for "Generate EPFO TXT": Rs 149 + GST 18% = Rs 176 (rounded to the nearest rupee), through Razorpay
 *  - e-mails: registration details to the owner, code to the employer, receipt to both
 *  - admin calls for the Techmin console (list, mark paid, disable, resend)
 *
 * Script properties (Project settings > Script properties)
 *   ADMIN_KEY            secret key used by the Techmin console
 *   RAZORPAY_KEY_ID      rzp_live_... (or rzp_test_...)
 *   RAZORPAY_KEY_SECRET  the matching secret
 *   OWNER_EMAIL          (optional) default vinodnkunni@gmail.com
 *   SELLER_NAME, SELLER_GSTIN, SELLER_ADDRESS   (optional) printed on the receipt
 */

var PRODUCT = 'EPFO_MEMBER_GENERATOR';
var BASE_RUPEES = 149;          // per month, before GST
var PERIOD_MONTHS = 1;          // each payment buys this many months
var RENEW_WINDOW_DAYS = 7;      // renewal opens this many days before expiry
var REMIND_DAYS = 5;            // renewal reminder e-mail this many days before expiry
var GST_PERCENT = 18;
var CODE_MINUTES = 15;
var CODE_MAX_TRIES = 5;
var SESSION_DAYS = 30;
var TICKET_SECONDS = 600;       // a download ticket is valid this long and only once
var MAX_TICKETS_PER_DAY = 100;
var MAX_AUDIT_PER_DAY = 1500;
var HASH_ROUNDS = 1500;
var SHEETS = {
  Accounts: ['email', 'status', 'name', 'address', 'gstin', 'mobile', 'est_code', 'salt', 'pw_hash', 'code_hash', 'code_expires', 'code_tries', 'code_purpose',
    'created', 'verified', 'last_login', 'paid', 'paid_on', 'payment_id', 'order_id', 'notes', 'paid_until', 'reminded_for', 'downloads', 'last_download', 'last_activity', 'logins'],
  Payments: ['receipt_no', 'date', 'email', 'name', 'gstin', 'order_id', 'payment_id', 'base', 'gst', 'round_off', 'total', 'method', 'status', 'period_from', 'period_to'],
  Sessions: ['token_hash', 'email', 'expires'],
  Log: ['time', 'email', 'event', 'detail'],
  Audit: ['time', 'email', 'event', 'detail', 'source', 'version', 'agent']
};

/* ------------------------------------------------------------------ entry points */
function doGet() {
  return json_({ ok: true, data: { service: 'Techmin tools accounts (EPFO Member Generator, GSTR-2B Reconciliation)', status: 'running' } });
}

function body0_(e) { try { var b = JSON.parse((e && e.postData && e.postData.contents) || '{}'); return String(b.action || '') + ' ' + String(b.product || ''); } catch (x) { return ''; } }

function doPost(e) {
  var out;
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (body.product && body.product !== PRODUCT && !TOOLS[body.product]) throw err_('EP-ACC-000', 'Unknown product.');
    out = { ok: true, data: handle_(String(body.action || ''), body) };
  } catch (x) {
    out = { ok: false, error: { code: x.code || 'EP-ACC-999', message: x.userMessage || (x.code ? x.message : 'Something went wrong. Please try again.') } };
    if (!x.code) { log_('', 'error', String(body0_(e) + ' ' + (x && x.message || x)).slice(0, 300)); }
  }
  return json_(out);
}

function handle_(action, b) {
  switch (action) {
    case 'epfo.price': return price_();
    case 'epfo.register': return lock_(function () { return register_(b); });
    case 'epfo.resend': return lock_(function () { return resend_(b); });
    case 'epfo.verify': return lock_(function () { return verify_(b); });
    case 'epfo.login': return lock_(function () { return login_(b); });
    case 'epfo.forgot': return lock_(function () { return forgot_(b); });
    case 'epfo.reset': return lock_(function () { return reset_(b); });
    case 'epfo.me': return me_(b);
    case 'epfo.profile_save': return lock_(function () { return profileSave_(b); });
    case 'epfo.logout': return lock_(function () { return logout_(b); });
    case 'epfo.order': return lock_(function () { return order_(b); });
    case 'epfo.audit': return audit_(b);
    case 'epfo.audit_list': return auditList_(b);
    case 'epfo.download_begin': return downloadBegin_(b);
    case 'epfo.download_done': return lock_(function () { return downloadDone_(b); });
    case 'epfo.pay_confirm': return lock_(function () { return payConfirm_(b); });
    case 'admin.epfo_list': return admin_(b, adminList_);
    case 'admin.epfo_mark_paid': return admin_(b, function (x) { return lock_(function () { return adminMarkPaid_(x); }); });
    case 'admin.epfo_status': return admin_(b, function (x) { return lock_(function () { return adminStatus_(x); }); });
    case 'admin.epfo_audit': return admin_(b, adminAudit_);
    case 'admin.epfo_resend': return admin_(b, function (x) { return lock_(function () { return adminResend_(x); }); });
    case 'gstr2b.register': case 'tool.register': toolSet_(b); return lock_(function () { return g2bRegister_(b); });
    case 'gstr2b.resend': case 'tool.resend': toolSet_(b); return lock_(function () { return g2bResend_(b); });
    case 'gstr2b.verify': case 'tool.verify': toolSet_(b); return lock_(function () { return g2bVerify_(b); });
    case 'gstr2b.login_start': case 'tool.login_start': toolSet_(b); return lock_(function () { return g2bLoginStart_(b); });
    case 'gstr2b.login': case 'tool.login': toolSet_(b); return lock_(function () { return g2bLogin_(b); });
    case 'gstr2b.me': case 'tool.me': toolSet_(b); return g2bMe_(b);
    case 'gstr2b.logout': case 'tool.logout': toolSet_(b); return lock_(function () { return g2bLogout_(b); });
    case 'blog.list': return blogList_(b);
    case 'rem.get': return remGet_(b);
    case 'rem.set': return lock_(function () { return remSetRoute_(b); });
    case 'rem.unsub': return lock_(function () { return remUnsub_(b); });
    case 'sub.status': toolSet_(b); return subStatus_(b);
    case 'sub.billing': toolSet_(b); return subBilling_(b);
    case 'sub.invoice_pdf': toolSet_(b); return subInvoicePdfRoute_(b);
    case 'sub.sync': toolSet_(b); return lock_(function () { return subStatus_(b); });
    case 'sub.quote': toolSet_(b); var qrow = g2bSessionRow_(b.token), qq = subQuote_(b, qrow); return { quote: { qty: qq.qty, ids: qq.ids, lines: qq.lines.map(function (l) { return { id: l.id, name: l.name, until: l.until }; }), price: qq.price } };
    case 'sub.order': toolSet_(b); return lock_(function () { return subOrder_(b); });
    case 'sub.pay_confirm': toolSet_(b); return lock_(function () { return subPayConfirm_(b); });
    case 'tool.ticket': toolSet_(b); return lock_(function () { return ticketCreate_(b); });
    case 'admin.ticket_list': return admin_(b, function (x) { toolSet_(x); return ticketAdminList_(x); });
    case 'admin.sub_list': return admin_(b, function (x) { toolSet_(x); return subAdminList_(x); });
    case 'admin.sub_comp': return admin_(b, function (x) { toolSet_(x); return lock_(function () { return subAdminComp_(x); }); });
    case 'admin.sub_add_month': return admin_(b, function (x) { toolSet_(x); return lock_(function () { return subAdminAddMonth_(x); }); });
    case 'report.list': toolSet_(b); return rptList_(b);
    case 'report.get': toolSet_(b); return rptGet_(b);
    case 'report.save': toolSet_(b); return lock_(function () { return rptSave_(b); });
    case 'report.delete': toolSet_(b); return lock_(function () { return rptDelete_(b); });
    case 'report.order': toolSet_(b); return lock_(function () { return rptOrder_(b); });
    case 'report.pay_confirm': toolSet_(b); return lock_(function () { return rptPayConfirm_(b); });
    case 'report.download': toolSet_(b); return lock_(function () { return rptDownload_(b); });
    case 'report.events': toolSet_(b); return rptEvents_(b);
    case 'report.audit': toolSet_(b); return rptMyAudit_(b);
    case 'report.price': toolSet_(b); return { price: rptPrice_() };
    case 'admin.rpt_list': return admin_(b, function (x) { return rptAdminList_(x); });
    case 'admin.rpt_audit': return admin_(b, function (x) { return rptAdminAudit_(x); });
    case 'admin.rpt_resend': return admin_(b, function (x) { return rptAdminResend_(x); });
    case 'admin.rpt_import': return admin_(b, function (x) { return lock_(function () { return rptAdminImport_(x); }); });
    case 'tool.activity': toolSet_(b); return lock_(function () { return toolActivity_(b); });
    case 'admin.tool_activity': return admin_(b, toolActivityAdmin_);
    case 'admin.tool_list': case 'admin.gstr2b_list': return admin_(b, g2bAdminList_);
    case 'admin.tool_audit': return admin_(b, toolAdminAudit_);
    case 'admin.tool_status': case 'admin.gstr2b_status': return admin_(b, function (x) { toolSet_(x); return lock_(function () { return g2bAdminStatus_(x); }); });
    default: throw err_('EP-ACC-001', 'Unknown request.');
  }
}

/* ------------------------------------------------------------------ price */
function price_() {
  var gstExact = BASE_RUPEES * GST_PERCENT / 100;
  var totalExact = BASE_RUPEES + gstExact;
  var total = Math.round(totalExact);
  return { base: BASE_RUPEES, gst_percent: GST_PERCENT, gst: round2_(gstExact), round_off: round2_(total - totalExact), total: total, currency: 'INR' };
}
function round2_(n) { return Math.round(n * 100) / 100; }

/* ------------------------------------------------------------------ registration */
function register_(b) {
  var f = cleanProfile_(b);
  var row = findAccount_(f.email);
  if (row && row.status === 'ACTIVE') throw err_('EP-ACC-004', 'This e-mail is already registered. Please sign in, or use Forgot password.');
  var code = newCode_();
  var now = new Date();
  var rec = {
    email: f.email, status: 'PENDING', name: f.name, address: f.address, gstin: f.gstin, mobile: f.mobile, est_code: f.est_code,
    code_hash: hash_(code, f.email), code_expires: new Date(now.getTime() + CODE_MINUTES * 60000).toISOString(), code_tries: 0, code_purpose: 'REGISTER',
    created: row ? row.created : now.toISOString()
  };
  if (row) updateAccount_(row.row, rec); else appendAccount_(rec);
  mail_(f.email, 'Your Techmin verification code: ' + code,
    'Hello ' + f.name + ',\n\nYour verification code for the EPFO Member Registration File Generator is ' + code + '.\nIt is valid for ' + CODE_MINUTES + ' minutes. Enter it on the registration page and create your password.\n\nIf you did not ask for this, ignore this e-mail.\n\nTechmin HR Solutions\ntools.complypro.co.in');
  mail_(ownerEmail_(), 'New EPFO tool registration: ' + f.name,
    'A new employer started registration (e-mail not yet verified).\n\n' + profileText_(f) + '\nTime: ' + stamp_(now) + '\n');
  log_(f.email, 'register', 'registration started', b);
  return { email_masked: maskEmail_(f.email), code_minutes: CODE_MINUTES };
}

function resend_(b) {
  var email = cleanEmail_(b.email);
  var row = findAccount_(email);
  if (!row || row.status !== 'PENDING') throw err_('EP-ACC-006', 'No pending registration for this e-mail. Please register again.');
  tooSoon_(row);
  var code = newCode_();
  updateAccount_(row.row, { code_hash: hash_(code, email), code_expires: new Date(Date.now() + CODE_MINUTES * 60000).toISOString(), code_tries: 0 });
  mail_(email, 'Your Techmin verification code: ' + code, 'Your verification code is ' + code + '. It is valid for ' + CODE_MINUTES + ' minutes.\n\nTechmin HR Solutions');
  return { email_masked: maskEmail_(email), code_minutes: CODE_MINUTES };
}

function verify_(b) {
  var email = cleanEmail_(b.email);
  var row = findAccount_(email);
  if (!row || row.status !== 'PENDING' || row.code_purpose !== 'REGISTER') throw err_('EP-ACC-006', 'No pending registration for this e-mail. Please register again.');
  checkCode_(row, b.code);
  var pw = cleanPassword_(b.password);
  var salt = Utilities.getUuid();
  var now = new Date().toISOString();
  updateAccount_(row.row, { status: 'ACTIVE', salt: salt, pw_hash: pwHash_(pw, salt), code_hash: '', code_expires: '', code_tries: 0, verified: now, last_login: now });
  log_(email, 'verified', 'e-mail verified, password created', b);
  mail_(ownerEmail_(), 'EPFO tool registration verified: ' + row.name,
    'The employer verified the e-mail and created a password.\n\n' + profileText_(row) + '\nTime: ' + stamp_(new Date()) + '\n');
  mail_(email, 'Welcome to the EPFO Member Registration File Generator',
    'Hello ' + row.name + ',\n\nYour account is ready. Sign in at https://tools.complypro.co.in/epfo-member-generator/ any time.\n\nGenerate EPFO TXT is available on a monthly subscription of Rs ' + price_().total + ' per month (Rs ' + BASE_RUPEES + ' + GST ' + GST_PERCENT + '%, rounded to the nearest rupee).\n\nTechmin HR Solutions');
  return session_(email);
}

function login_(b) {
  var email = cleanEmail_(b.email);
  var row = findAccount_(email);
  var bad = err_('EP-ACC-007', 'E-mail or password is not correct.');
  if (!row || row.status !== 'ACTIVE') { throw bad; }
  if (lockedOut_(email)) throw err_('EP-ACC-008', 'Too many wrong attempts. Please wait 15 minutes, or use Forgot password.');
  if (pwHash_(String(b.password || ''), row.salt) !== row.pw_hash) { log_(email, 'login_fail', 'wrong password', b); throw bad; }
  updateAccount_(row.row, { last_login: new Date().toISOString(), last_activity: new Date().toISOString(), logins: Number(row.logins || 0) + 1 });
  log_(email, 'login', 'signed in', b);
  return session_(email);
}

function forgot_(b) {
  var email = cleanEmail_(b.email);
  var row = findAccount_(email);
  if (row && row.status === 'ACTIVE') {
    tooSoon_(row);
    var code = newCode_();
    updateAccount_(row.row, { code_hash: hash_(code, email), code_expires: new Date(Date.now() + CODE_MINUTES * 60000).toISOString(), code_tries: 0, code_purpose: 'RESET' });
    mail_(email, 'Techmin password reset code: ' + code, 'Your password reset code is ' + code + '. It is valid for ' + CODE_MINUTES + ' minutes. If you did not ask for it, ignore this e-mail.\n\nTechmin HR Solutions');
    log_(email, 'forgot', '');
  }
  return { email_masked: maskEmail_(email), code_minutes: CODE_MINUTES };
}

function reset_(b) {
  var email = cleanEmail_(b.email);
  var row = findAccount_(email);
  if (!row || row.status !== 'ACTIVE' || row.code_purpose !== 'RESET') throw err_('EP-ACC-009', 'The code is not valid. Ask for a new code.');
  checkCode_(row, b.code);
  var pw = cleanPassword_(b.password);
  var salt = Utilities.getUuid();
  updateAccount_(row.row, { salt: salt, pw_hash: pwHash_(pw, salt), code_hash: '', code_expires: '', code_tries: 0, code_purpose: '' });
  dropSessions_(email);
  log_(email, 'password_reset', 'password changed', b);
  return session_(email);
}

/* ------------------------------------------------------------------ session and profile */
function me_(b) {
  var email = sessionEmail_(b.token);
  return accountView_(findAccount_(email));
}

function profileSave_(b) {
  var email = sessionEmail_(b.token);
  var row = findAccount_(email);
  var f = cleanProfile_(Object.assign({}, b, { email: email }));
  if (row.paid === 'YES' && f.gstin !== String(row.gstin || '')) throw err_('EP-ACC-014', 'The GSTIN cannot be changed after payment, because the receipt has been issued. Write to Techmin if it needs a correction.');
  updateAccount_(row.row, { name: f.name, address: f.address, gstin: f.gstin, mobile: f.mobile, est_code: f.est_code });
  log_(email, 'profile_save', 'account details changed', b);
  return accountView_(findAccount_(email));
}

function logout_(b) {
  try { var email = sessionEmail_(b.token); dropToken_(b.token); log_(email, 'logout', 'signed out', b); } catch (x) { /* already signed out */ }
  return { signed_out: true };
}

function session_(email) {
  var token = Utilities.getUuid() + Utilities.getUuid();
  var sh = sheet_('Sessions');
  sh.appendRow([hash_(token, 'session'), email, new Date(Date.now() + SESSION_DAYS * 86400000).toISOString()]);
  return { token: token, account: accountView_(findAccount_(email)) };
}

function sessionEmail_(token) {
  token = String(token || '');
  if (token.length < 40) throw err_('EP-ACC-010', 'Please sign in again.');
  var h = hash_(token, 'session');
  var rows = sheet_('Sessions').getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (rows[i][0] === h) {
      if (new Date(rows[i][2]).getTime() < Date.now()) throw err_('EP-ACC-010', 'Your session has ended. Please sign in again.');
      var acc = findAccount_(rows[i][1]);
      if (!acc || acc.status !== 'ACTIVE') throw err_('EP-ACC-011', 'This account is not active. Please contact Techmin.');
      return String(rows[i][1]);
    }
  }
  throw err_('EP-ACC-010', 'Please sign in again.');
}

function dropToken_(token) {
  var h = hash_(String(token || ''), 'session'), sh = sheet_('Sessions'), rows = sh.getDataRange().getValues();
  for (var i = rows.length - 1; i >= 1; i--) if (rows[i][0] === h) sh.deleteRow(i + 1);
}
function dropSessions_(email) {
  var sh = sheet_('Sessions'), rows = sh.getDataRange().getValues();
  for (var i = rows.length - 1; i >= 1; i--) if (rows[i][1] === email) sh.deleteRow(i + 1);
}

function isActive_(a) { return !!a.paid_until && new Date(a.paid_until).getTime() > Date.now(); }
function addMonths_(d, n) { var x = new Date(d.getTime()), day = x.getUTCDate(); x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + n); var last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate(); x.setUTCDate(Math.min(day, last)); return x; }
function accountView_(a) {
  return {
    email: a.email, name: a.name, address: a.address, gstin: a.gstin, mobile: a.mobile, est_code: a.est_code,
    paid: isActive_(a), paid_until: a.paid_until || '', ever_paid: a.paid === 'YES', paid_on: a.paid_on || '', payment_id: a.payment_id || '', price: price_(), registered: a.created, server_time: new Date().toISOString(), downloads: Number(a.downloads || 0), last_download: a.last_download || '', ent: entitlement_(a)
  };
}

/* ------------------------------------------------------------------ payment (Razorpay) */
function order_(b) {
  var email = sessionEmail_(b.token);
  var a = findAccount_(email);
  if (a.paid_until && new Date(a.paid_until).getTime() - Date.now() > RENEW_WINDOW_DAYS * 86400000) throw err_('EP-PAY-002', 'Your subscription is active until ' + String(a.paid_until).slice(0, 10) + '. Renewal opens ' + RENEW_WINDOW_DAYS + ' days before that date.');
  var p = price_();
  var keyId = prop_('RAZORPAY_KEY_ID'), secret = prop_('RAZORPAY_KEY_SECRET');
  if (!keyId || !secret) throw err_('EP-PAY-001', 'Online payment is not set up yet. Please contact Techmin.');
  var receipt = 'EPFO-' + Utilities.getUuid().slice(0, 8).toUpperCase();
  var res = UrlFetchApp.fetch('https://api.razorpay.com/v1/orders', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Basic ' + Utilities.base64Encode(keyId + ':' + secret) },
    payload: JSON.stringify({ amount: p.total * 100, currency: 'INR', receipt: receipt, notes: { product: PRODUCT, email: email, gstin: a.gstin || '' } })
  });
  var data = JSON.parse(res.getContentText() || '{}');
  if (res.getResponseCode() >= 300 || !data.id) { log_(email, 'order_fail', String(res.getContentText()).slice(0, 200)); throw err_('EP-PAY-003', 'The payment could not be started. Please try again in a few minutes.'); }
  updateAccount_(a.row, { order_id: data.id });
  log_(email, 'payment_order', data.id + ', Rs ' + p.total, b);
  return { order_id: data.id, key_id: keyId, amount: p.total * 100, currency: 'INR', name: a.name, email: a.email, contact: a.mobile, price: p };
}

function payConfirm_(b) {
  var email = sessionEmail_(b.token);
  var a = findAccount_(email);
  var orderId = String(b.order_id || ''), payId = String(b.payment_id || ''), sig = String(b.signature || '');
  if (paymentSeen_(payId)) return accountView_(a);
  if (!orderId || !payId || !sig || orderId !== String(a.order_id)) throw err_('EP-PAY-004', 'The payment details do not match. If money was deducted, write to Techmin with the payment ID.');
  var secret = prop_('RAZORPAY_KEY_SECRET');
  var expect = hex_(Utilities.computeHmacSha256Signature(orderId + '|' + payId, secret));
  if (expect !== sig) { log_(email, 'pay_sig_fail', payId); throw err_('EP-PAY-005', 'The payment could not be verified. If money was deducted, write to Techmin with the payment ID.'); }
  var p = price_(), method = '';
  try {
    var r = UrlFetchApp.fetch('https://api.razorpay.com/v1/payments/' + encodeURIComponent(payId), { muteHttpExceptions: true, headers: { Authorization: 'Basic ' + Utilities.base64Encode(prop_('RAZORPAY_KEY_ID') + ':' + secret) } });
    var pay = JSON.parse(r.getContentText() || '{}');
    if (pay.order_id && pay.order_id !== orderId) throw err_('EP-PAY-004', 'The payment details do not match. If money was deducted, write to Techmin with the payment ID.');
    if (pay.amount && Number(pay.amount) !== p.total * 100) throw err_('EP-PAY-006', 'The amount paid does not match the price. Please write to Techmin with the payment ID.');
    if (pay.status && pay.status !== 'captured' && pay.status !== 'authorized') throw err_('EP-PAY-007', 'The payment is not complete yet. If money was deducted, it will be confirmed shortly; otherwise try again.');
    method = pay.method || '';
  } catch (x) { if (x.code) throw x; }
  return markPaid_(a, orderId, payId, method);
}

function paymentSeen_(payId) { return !!payId && readAll_('Payments').some(function (x) { return String(x.payment_id) === payId; }); }
function markPaid_(a, orderId, payId, method) {
  var p = price_();
  var no = nextReceiptNo_();
  var now = new Date();
  var from = isActive_(a) ? new Date(a.paid_until) : now;
  var until = addMonths_(from, PERIOD_MONTHS);
  updateAccount_(a.row, { paid: 'YES', paid_on: now.toISOString(), payment_id: payId, order_id: orderId, paid_until: until.toISOString() });
  sheet_('Payments').appendRow([no, now.toISOString(), a.email, a.name, a.gstin || '', orderId, payId, p.base, p.gst, p.round_off, p.total, method || '', 'PAID', from.toISOString().slice(0, 10), until.toISOString().slice(0, 10)]);
  log_(a.email, 'payment_success', payId + ', Rs ' + p.total + ', paid until ' + until.toISOString().slice(0, 10), null);
  var text = receiptText_(no, a, p, payId, now, from, until, orderId, method);
  var html = receiptHtml_(no, a, p, payId, now, from, until, orderId, method);
  mail_(a.email, 'Payment receipt ' + no, text, html);
  mail_(ownerEmail_(), 'EPFO tool payment received: ' + a.name + ' (Rs ' + p.total + ')', text + '\nEstablishment code: ' + (a.est_code || '') + '\nMobile: ' + (a.mobile || '') + '\n', html);
  return accountView_(findAccount_(a.email));
}

function receiptText_(no, a, p, payId, when, from, until, orderId, method) {
  var sellerName = prop_('SELLER_NAME') || 'Techmin HR Solutions (a brand of Techmin Wealth Partners)';
  var sellerAddr = prop_('SELLER_ADDRESS') || '1/676D AK Building, Marampally, Aluva, Kerala 683105';
  var sellerGstin = prop_('SELLER_GSTIN') || '32AEQPV4581H1ZZ';
  var line = '------------------------------------------------------------\n';
  return 'PAYMENT RECEIPT\n' + line +
    'Receipt no.:    ' + no + '\nDate and time:  ' + stamp_(when) + '\n\n' +
    'Received from (details given at registration)\n' +
    '  Employer / establishment: ' + a.name + '\n' +
    '  Address:                  ' + (a.address || '') + '\n' +
    '  GSTIN:                    ' + (a.gstin || 'not provided') + '\n' +
    '  EPF establishment code:   ' + (a.est_code || '') + '\n' +
    '  Mobile:                   ' + (a.mobile || '') + '\n' +
    '  E-mail:                   ' + a.email + '\n\n' +
    'Received by: ' + sellerName + ', ' + sellerAddr + ' (GSTIN ' + sellerGstin + ')\n\n' +
    'For: EPFO Member Registration File Generator - monthly subscription to Generate EPFO TXT, ' + PERIOD_MONTHS + ' month' + (PERIOD_MONTHS > 1 ? 's' : '') + (from && until ? '\nService period: ' + from.toISOString().slice(0, 10) + ' to ' + until.toISOString().slice(0, 10) : '') + '\n\n' +
    '  Subscription fee:  Rs ' + p.base.toFixed(2) + '\n  GST @' + p.gst_percent + '%:          Rs ' + p.gst.toFixed(2) + '\n  Round off:         Rs ' + p.round_off.toFixed(2) + '\n  Total received:    Rs ' + p.total.toFixed(2) + '\n\n' +
    'Payment ID: ' + payId + (orderId ? '\nOrder ID:   ' + orderId : '') + '\nMode:       ' + (method ? method.toUpperCase() + ' through Razorpay' : 'online through Razorpay') + '\n' + line +
    'This is a payment receipt generated by the software. It is not a GST tax invoice. The subscription is prepaid for the period shown and does not renew automatically. It is covered by the Terms of service, Refund and cancellation policy and Privacy policy in the Help menu of the tool (https://tools.complypro.co.in/epfo-member-generator/). Questions: info@techmincsc.in.\n\nThank you.\nTechmin HR Solutions\n';
}

function hx_(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function dmy_(d) { return Utilities.formatDate(d, 'Asia/Kolkata', 'dd MMM yyyy'); }
// The same receipt as receiptText_, laid out as a professional HTML e-mail (tables and inline styles only, so it shows the same in Gmail, Outlook and phones).
function receiptHtml_(no, a, p, payId, when, from, until, orderId, method) {
  var sellerName = prop_('SELLER_NAME') || 'Techmin HR Solutions (a brand of Techmin Wealth Partners)';
  var sellerAddr = prop_('SELLER_ADDRESS') || '1/676D AK Building, Marampally, Aluva, Kerala 683105';
  var sellerGstin = prop_('SELLER_GSTIN') || '32AEQPV4581H1ZZ';
  var F = 'font-family:Segoe UI,Helvetica,Arial,sans-serif;';
  function row(k, v) { return '<tr><td style="' + F + 'padding:7px 0;color:#5a6b7d;font-size:13px;width:38%;vertical-align:top">' + hx_(k) + '</td><td style="' + F + 'padding:7px 0;color:#1d2b3a;font-size:14px;vertical-align:top">' + hx_(v) + '</td></tr>'; }
  function head(t) { return '<tr><td colspan="2" style="' + F + 'padding:20px 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#087E8B;font-weight:700;border-bottom:1px solid #e3e9ef">' + hx_(t) + '</td></tr>'; }
  function money(k, v, bold) { return '<tr><td style="' + F + 'padding:8px 0;font-size:14px;color:#1d2b3a;' + (bold ? 'font-weight:700;border-top:2px solid #12345A;font-size:16px;' : '') + '">' + hx_(k) + '</td><td align="right" style="' + F + 'padding:8px 0;font-size:14px;color:#1d2b3a;' + (bold ? 'font-weight:700;border-top:2px solid #12345A;font-size:16px;' : '') + '">Rs ' + v.toFixed(2) + '</td></tr>'; }
  var mode = method ? method.toUpperCase() + ' through Razorpay' : 'Online through Razorpay';
  var period = from && until ? dmy_(from) + ' to ' + dmy_(until) : '';
  return '<!doctype html><html><body style="margin:0;padding:0;background:#eef2f6">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef2f6"><tr><td align="center" style="padding:24px 12px">' +
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:10px;overflow:hidden;border:1px solid #dde4ec">' +
    '<tr><td style="background:#12345A;padding:22px 28px;border-bottom:4px solid #F4C542"><div style="' + F + 'color:#ffffff;font-size:19px;font-weight:700">Techmin HR Solutions</div><div style="' + F + 'color:#b9cfe6;font-size:13px;margin-top:2px">EPFO Member Registration File Generator</div></td></tr>' +
    '<tr><td style="padding:26px 28px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td><div style="' + F + 'font-size:22px;font-weight:700;color:#12345A">Payment receipt</div><div style="' + F + 'font-size:13px;color:#5a6b7d;margin-top:3px">Receipt no. ' + hx_(no) + ' &middot; ' + hx_(stamp_(when)) + '</div></td>' +
    '<td align="right" valign="top"><span style="' + F + 'display:inline-block;background:#e6f4ec;color:#1b7f4b;font-weight:700;font-size:12px;padding:5px 12px;border-radius:999px">PAID</span></td></tr></table></td></tr>' +
    '<tr><td style="padding:16px 28px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f8fb;border-radius:8px"><tr><td style="padding:16px 20px"><div style="' + F + 'font-size:12px;color:#5a6b7d">Total received</div><div style="' + F + 'font-size:30px;font-weight:700;color:#12345A;margin-top:2px">Rs ' + p.total.toFixed(2) + '</div></td>' +
    '<td align="right" style="padding:16px 20px;' + F + 'font-size:13px;color:#5a6b7d;vertical-align:bottom">' + hx_(period ? 'Service period' : '') + '<div style="font-size:14px;color:#1d2b3a;font-weight:600">' + hx_(period) + '</div></td></tr></table></td></tr>' +
    '<tr><td style="padding:0 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' +
    head('Received from') + row('Employer', a.name) + row('Address', a.address || '') + row('GSTIN', a.gstin || 'Not provided') + row('EPF establishment code', a.est_code || '') + row('Mobile', a.mobile || '') + row('E-mail', a.email) +
    head('For') + row('Service', 'Generate EPFO TXT, monthly subscription (' + PERIOD_MONTHS + ' month' + (PERIOD_MONTHS > 1 ? 's' : '') + ')') + row('Product', 'EPFO Member Registration File Generator') +
    '</table></td></tr>' +
    '<tr><td style="padding:14px 28px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' +
    money('Subscription fee', p.base) + money('GST @ ' + p.gst_percent + '%', p.gst) + money('Round off', p.round_off) + money('Total received', p.total, true) +
    '</table></td></tr>' +
    '<tr><td style="padding:0 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' +
    head('Payment details') + row('Payment ID', payId) + (orderId ? row('Order ID', orderId) : '') + row('Mode', mode) + row('Received by', sellerName) + row('Address', sellerAddr) + row('GSTIN', sellerGstin) +
    '</table></td></tr>' +
    '<tr><td style="padding:22px 28px 26px"><div style="' + F + 'font-size:12px;line-height:1.6;color:#5a6b7d;border-top:1px solid #e3e9ef;padding-top:14px">This is a payment receipt generated by the software. It is not a GST tax invoice. The subscription is prepaid for the period shown and does not renew automatically. It is covered by the Terms of service, Refund and cancellation policy and Privacy policy in the Help menu of the tool, <a href="https://tools.complypro.co.in/epfo-member-generator/" style="color:#087E8B">tools.complypro.co.in/epfo-member-generator</a>. Questions: <a href="mailto:info@techmincsc.in" style="color:#087E8B">info@techmincsc.in</a>.</div></td></tr>' +
    '</table></td></tr></table></body></html>';
}

function nextReceiptNo_() {
  var props = PropertiesService.getScriptProperties();
  var n = Number(props.getProperty('RECEIPT_SEQ') || '0') + 1;
  props.setProperty('RECEIPT_SEQ', String(n));
  var d = new Date(), y = d.getFullYear(), m = d.getMonth() + 1, fy = m >= 4 ? y : y - 1;
  return 'EPFO/' + fy + '-' + String((fy + 1) % 100).padStart(2, '0') + '/' + String(n).padStart(4, '0');
}


/* ------------------------------------------------------------------ entitlement, download tickets, audit */
function b64_(bytes) { return Utilities.base64Encode(bytes); }
function sign_(text) {
  var key = prop_('SIGN_PRIVATE_KEY');
  if (!key) throw err_('EP-SEC-001', 'The security key of the service is not set up. Please contact Techmin.');
  return b64_(Utilities.computeRsaSha256Signature(text, pem_(key)));
}
// Accepts the private key with or without the BEGIN/END lines, and with or without line breaks.
function pem_(k) {
  k = String(k).replace(/\\n/g, '\n').trim();
  if (k.indexOf('-----BEGIN') === 0) return k;
  var body = k.replace(/\s+/g, ''), out = [];
  for (var i = 0; i < body.length; i += 64) out.push(body.substr(i, 64));
  return '-----BEGIN PRIVATE KEY-----\n' + out.join('\n') + '\n-----END PRIVATE KEY-----\n';
}
// A signed statement of what the account may do. The app checks the signature with the public key in config.js,
// so editing the browser's stored account data does not unlock anything.
function entitlement_(a) {
  if (!prop_('SIGN_PRIVATE_KEY')) return null;
  var payload = JSON.stringify({ v: 1, k: 'ent', email: a.email, until: a.paid_until || '', iat: Date.now() });
  return { payload: payload, sig: sign_(payload) };
}
function ticketKey_(n) { return 'tk:' + n; }
function dayCount_(key, max) {
  var c = CacheService.getScriptCache(), k = key + ':' + new Date().toISOString().slice(0, 10), n = Number(c.get(k) || '0') + 1;
  c.put(k, String(n), 21600);
  return n <= max;
}
function downloadBegin_(b) {
  var email = sessionEmail_(b.token), a = findAccount_(email);
  var kind = b.kind === 'preview' ? 'preview' : 'txt';
  if (!isActive_(a)) { log_(email, 'download_denied', kind + ': no active subscription', b, 'app'); throw err_('EP-PAY-010', 'Subscribe to Generate EPFO TXT first, or renew if the month has ended.'); }
  if (!dayCount_('tk:' + email, MAX_TICKETS_PER_DAY)) throw err_('EP-SEC-004', 'Too many download requests today. Please try again tomorrow or write to Techmin.');
  var nonce = Utilities.getUuid(), exp = Date.now() + TICKET_SECONDS * 1000, records = Math.max(0, Math.min(100000, Number(b.records) || 0));
  CacheService.getScriptCache().put(ticketKey_(nonce), JSON.stringify({ email: email, kind: kind, records: records }), TICKET_SECONDS);
  var payload = JSON.stringify({ v: 1, k: 'ticket', email: email, nonce: nonce, kind: kind, records: records, exp: exp, until: a.paid_until });
  log_(email, kind === 'txt' ? 'txt_download_authorised' : 'txt_preview', records + ' record(s), layout ' + String(b.layout || '').slice(0, 20), b, 'app');
  return { payload: payload, sig: sign_(payload) };
}
function downloadDone_(b) {
  var email = sessionEmail_(b.token), c = CacheService.getScriptCache(), raw = c.get(ticketKey_(String(b.nonce || '')));
  var t = raw ? JSON.parse(raw) : null;
  if (!t || t.email !== email || t.kind !== 'txt') throw err_('EP-SEC-003', 'The download could not be confirmed. Please try again.');
  c.remove(ticketKey_(String(b.nonce)));
  var a = findAccount_(email), n = Number(a.downloads || 0) + 1, now = new Date().toISOString();
  updateAccount_(a.row, { downloads: n, last_download: now, last_activity: now });
  log_(email, 'txt_download', 'download no. ' + n + ': ' + String(b.file || '').slice(0, 60) + ', ' + (Number(b.records) || t.records) + ' record(s), ' + (Number(b.bytes) || 0) + ' bytes', b, 'app');
  return { downloads: n, last_download: now };
}
var AUDIT_EVENTS = ['app_open', 'page_view', 'member_add', 'member_edit', 'member_delete', 'member_clear_all', 'import_excel', 'import_json', 'import_txt', 'validation_run',
  'json_download', 'xlsx_download', 'report_download', 'pdf_download', 'form_pdf_download', 'template_download', 'sample_download', 'backup_download', 'backup_restore', 'restore_previous',
  'settings_change', 'doc_open', 'payment_started', 'payment_cancelled', 'session_start'];
function cleanDetail_(v) { return String(v == null ? '' : v).replace(/\d{9,}/g, '#').replace(/[\r\n\t]+/g, ' ').slice(0, 200); }
function audit_(b) {
  var email = sessionEmail_(b.token), list = Array.isArray(b.events) ? b.events.slice(0, 50) : [], rows = [];
  if (!dayCount_('au:' + email, Math.ceil(MAX_AUDIT_PER_DAY / 10))) return { stored: 0 };   // counted per request of up to 50 events
  list.forEach(function (x) {
    var ev = String(x && x.e || '');
    if (AUDIT_EVENTS.indexOf(ev) < 0) return;
    var at = new Date(Number(x.t)); if (isNaN(at.getTime()) || Math.abs(at.getTime() - Date.now()) > 3 * 86400000) at = new Date();
    rows.push([at.toISOString(), email, ev, cleanDetail_(x.d), 'app', String(b.ver || '').slice(0, 12), String(b.agent || '').slice(0, 140)]);
  });
  if (rows.length) { var sh = sheet_('Audit'); rows.forEach(function (r) { sh.appendRow(r); }); var a = findAccount_(email); updateAccount_(a.row, { last_activity: new Date().toISOString() }); }
  return { stored: rows.length };
}
function auditList_(b) {
  var email = sessionEmail_(b.token), out = readAll_('Audit').filter(function (r) { return String(r.email) === email; }), n = Math.min(300, Number(b.limit) || 100);
  var a = findAccount_(email);
  return { rows: out.slice(-n).reverse().map(function (r) { return { time: r.time, event: r.event, detail: r.detail, source: r.source }; }), downloads: Number(a.downloads || 0), last_download: a.last_download || '', total: out.length };
}
function adminAudit_(b) {
  var em = b.email ? cleanEmail_(b.email) : '', ev = String(b.event || ''), n = Math.min(2000, Number(b.limit) || 500);
  var rows = readAll_('Audit').filter(function (r) { return (!em || String(r.email) === em) && (!ev || r.event === ev); });
  return { rows: rows.slice(-n).reverse().map(function (r) { return { time: r.time, email: r.email, event: r.event, detail: r.detail, source: r.source, version: r.version, agent: r.agent }; }), total: rows.length };
}

/* ------------------------------------------------------------------ renewal reminders (daily trigger) */
function dailyReminders() {
  try { subReminders_(); } catch (e) { /* never block the other reminders */ }
  try { filingReminders_(); } catch (e) { /* never block the other reminders */ }
  var now = Date.now();
  readAll_('Accounts').forEach(function (a) {
    if (!a.paid_until || a.status !== 'ACTIVE' || String(a.reminded_for) === String(a.paid_until)) return;
    var left = (new Date(a.paid_until).getTime() - now) / 86400000;
    if (left > REMIND_DAYS) return;
    var p = price_(), d = String(a.paid_until).slice(0, 10);
    mail_(a.email, left > 0 ? 'Your Generate EPFO TXT subscription ends on ' + d : 'Your Generate EPFO TXT subscription has ended',
      'Hello ' + a.name + ',\n\n' + (left > 0 ? 'Your monthly subscription to Generate EPFO TXT ends on ' + d + '.' : 'Your monthly subscription to Generate EPFO TXT ended on ' + d + '.') +
      ' To keep downloading the EPFO file, sign in at https://tools.complypro.co.in/epfo-member-generator/ and renew for Rs ' + p.total + ' (Rs ' + p.base + ' + GST ' + p.gst_percent + '%).\n\nThe subscription does not renew automatically and nothing is charged unless you pay. Your employee data stays in your browser either way.\n\nTechmin HR Solutions');
    updateAccount_(a.row, { reminded_for: a.paid_until });
    log_(a.email, 'reminder', d);
  });
}

/* ------------------------------------------------------------------ admin (Techmin console) */
function admin_(b, fn) {
  var key = prop_('ADMIN_KEY');
  if (!key || String(b.key || '') !== key) throw err_('EP-ACC-020', 'The console key is not correct.');
  return fn(b);
}

function adminList_() {
  var accs = readAll_('Accounts').map(function (a) {
    return { email: a.email, status: a.status, name: a.name, address: a.address, gstin: a.gstin, mobile: a.mobile, est_code: a.est_code, created: a.created, verified: a.verified, last_login: a.last_login, paid: isActive_(a), paid_until: a.paid_until, ever_paid: a.paid === 'YES', paid_on: a.paid_on, payment_id: a.payment_id, notes: a.notes, downloads: Number(a.downloads || 0), last_download: a.last_download, last_activity: a.last_activity, logins: Number(a.logins || 0) };
  });
  var pays = readAll_('Payments');
  return { accounts: accs, payments: pays, summary: { registered: accs.length, active: accs.filter(function (x) { return x.status === 'ACTIVE'; }).length, paid: accs.filter(function (x) { return x.paid; }).length, revenue: pays.reduce(function (s, x) { return s + Number(x.total || 0); }, 0), price: price_() } };
}

function adminMarkPaid_(b) {
  var a = findAccount_(cleanEmail_(b.email));
  if (!a) throw err_('EP-ACC-012', 'No such account.');
  var ref = String(b.reference || '').trim().slice(0, 60);
  if (!ref) throw err_('EP-ACC-013', 'Enter the payment reference (UTR / receipt).');
  log_(a.email, 'admin_add_month', 'reference ' + ref, null, 'admin');
  return { account: markPaid_(a, a.order_id || 'MANUAL', 'MANUAL-' + ref, 'manual') };
}

function adminStatus_(b) {
  var a = findAccount_(cleanEmail_(b.email));
  if (!a) throw err_('EP-ACC-012', 'No such account.');
  var st = b.status === 'DISABLED' ? 'DISABLED' : 'ACTIVE';
  updateAccount_(a.row, { status: st });
  if (st === 'DISABLED') dropSessions_(a.email);
  log_(a.email, 'admin_status', st, null, 'admin');
  return { status: st };
}

function adminResend_(b) {
  var a = findAccount_(cleanEmail_(b.email));
  if (!a || a.paid !== 'YES') throw err_('EP-ACC-012', 'No paid account found.');
  var recs = readAll_('Payments').filter(function (x) { return String(x.email) === a.email; }), rec = recs[recs.length - 1];
  if (!rec) throw err_('EP-ACC-012', 'No payment record found.');
  var p = price_();
  log_(a.email, 'admin_resend_receipt', rec.receipt_no, null, 'admin');
  mail_(a.email, 'Payment receipt ' + rec.receipt_no, receiptText_(rec.receipt_no, a, p, rec.payment_id, new Date(rec.date), rec.period_from ? new Date(rec.period_from) : null, rec.period_to ? new Date(rec.period_to) : null, rec.order_id, rec.method), receiptHtml_(rec.receipt_no, a, p, rec.payment_id, new Date(rec.date), rec.period_from ? new Date(rec.period_from) : null, rec.period_to ? new Date(rec.period_to) : null, rec.order_id, rec.method));
  return { sent: true };
}

/* ------------------------------------------------------------------ validation */
function cleanEmail_(v) {
  var e = String(v || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) || e.length > 100) throw err_('EP-ACC-002', 'Enter a valid e-mail address.');
  return e;
}
function cleanPassword_(v) {
  var p = String(v || '');
  if (p.length < 8 || p.length > 64 || !/[A-Za-z]/.test(p) || !/\d/.test(p)) throw err_('EP-ACC-003', 'The password must have 8 to 64 characters with at least one letter and one digit.');
  return p;
}
function cleanProfile_(b) {
  var f = {
    email: cleanEmail_(b.email),
    name: String(b.name || '').replace(/\s+/g, ' ').trim(),
    address: String(b.address || '').replace(/\s+/g, ' ').trim(),
    gstin: String(b.gstin || '').replace(/\s+/g, '').toUpperCase(),
    mobile: String(b.mobile || '').replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, ''),
    est_code: String(b.est_code || '').replace(/\s+/g, '').toUpperCase()
  };
  if (f.name.length < 3 || f.name.length > 120) throw err_('EP-ACC-002', 'Enter the employer name (3 to 120 characters).', 'name');
  if (f.address.length < 8 || f.address.length > 300) throw err_('EP-ACC-002', 'Enter the full address (8 to 300 characters).', 'address');
  if (f.gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(f.gstin)) throw err_('EP-ACC-002', 'The GSTIN is not in the correct format. Leave it blank if the establishment has no GST registration.', 'gstin');
  if (!/^[6-9]\d{9}$/.test(f.mobile)) throw err_('EP-ACC-002', 'Enter a 10-digit mobile number starting with 6 to 9.', 'mobile');
  if (!/^[A-Z0-9]{10,20}$/.test(f.est_code)) throw err_('EP-ACC-002', 'Enter the EPF establishment code (letters and digits only).', 'est_code');
  return f;
}

/* ------------------------------------------------------------------ codes and hashing */
function newCode_() { return String(Math.floor(100000 + Math.random() * 900000)); }
function hash_(s, salt) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(salt) + '|' + String(s) + '|' + PRODUCT)); }
function pwHash_(pw, salt) { var h = String(pw) + '|' + salt; for (var i = 0; i < HASH_ROUNDS; i++) h = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h + '|' + salt)); return h; }
function hex_(bytes) { return bytes.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join(''); }

function checkCode_(row, code) {
  code = String(code || '').replace(/\s+/g, '');
  if (!row.code_hash || !row.code_expires || new Date(row.code_expires).getTime() < Date.now()) throw err_('EP-ACC-009', 'The code has expired. Ask for a new code.');
  if (Number(row.code_tries || 0) >= CODE_MAX_TRIES) throw err_('EP-ACC-009', 'Too many wrong codes. Ask for a new code.');
  if (hash_(code, row.email) !== row.code_hash) {
    updateAccount_(row.row, { code_tries: Number(row.code_tries || 0) + 1 });
    throw err_('EP-ACC-009', 'The code is not correct. Check the e-mail and try again.');
  }
}
function tooSoon_(row) {
  if (row.code_expires) {
    var issued = new Date(row.code_expires).getTime() - CODE_MINUTES * 60000;
    if (Date.now() - issued < 45000) throw err_('EP-ACC-005', 'A code was sent a moment ago. Please wait a minute before asking again.');
  }
}
function lockedOut_(email) {
  var rows = sheet_('Log').getDataRange().getValues(), cut = Date.now() - 15 * 60000, n = 0;
  for (var i = rows.length - 1; i >= 1 && i > rows.length - 200; i--) {
    if (rows[i][1] === email && new Date(rows[i][0]).getTime() >= cut) { if (rows[i][2] === 'login_fail') n++; else if (rows[i][2] === 'login' || rows[i][2] === 'reset') break; }
  }
  return n >= 8;
}

/* ------------------------------------------------------------------ storage */
var SS_ = null, SH_ = {};   // kept for the length of one request: opening the spreadsheet and a sheet is the slow part
function ss_() {
  if (SS_) return SS_;
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  if (id) { SS_ = SpreadsheetApp.openById(id); return SS_; }
  var ss = SpreadsheetApp.create('Techmin EPFO Member Generator - accounts');
  props.setProperty('SHEET_ID', ss.getId());
  SS_ = ss;
  return ss;
}
function sheet_(name) {
  if (SH_[name]) return SH_[name];
  var ss = ss_(), sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(SHEETS[name]);
    sh.setFrozenRows(1);
  } else {
    var ck = 'hdr:' + name + ':' + SHEETS[name].length, cache = CacheService.getScriptCache();
    if (!cache.get(ck)) {   // add columns introduced by later versions; checked once an hour, not on every request
      var have = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0];
      SHEETS[name].forEach(function (c) { if (have.indexOf(c) < 0) { sh.getRange(1, sh.getLastColumn() + 1).setValue(c); have.push(c); } });
      cache.put(ck, '1', 3600);
    }
  }
  SH_[name] = sh;
  return sh;
}
function readAll_(name) {
  var rows = sheet_(name).getDataRange().getValues(), head = rows[0] || SHEETS[name], out = [];
  for (var i = 1; i < rows.length; i++) { var o = { row: i + 1 }; for (var j = 0; j < head.length; j++) { var v = rows[i][j]; o[head[j]] = v instanceof Date ? v.toISOString() : (v === null || v === undefined ? '' : v); } out.push(o); }
  return out;
}
function findAccount_(email) {
  var all = readAll_('Accounts');
  for (var i = 0; i < all.length; i++) if (String(all[i].email).toLowerCase() === email) return all[i];
  return null;
}
function appendAccount_(rec) {
  var sh = sheet_('Accounts');
  sh.appendRow(SHEETS.Accounts.map(function (k) { return rec[k] === undefined ? '' : rec[k]; }));
}
function updateAccount_(rowNo, patch) {
  var sh = sheet_('Accounts'), cols = SHEETS.Accounts;
  Object.keys(patch).forEach(function (k) {
    var c = cols.indexOf(k);
    if (c >= 0) sh.getRange(rowNo, c + 1).setValue(patch[k]);
  });
}
function log_(email, event, detail, ctx, source) {
  try {
    var t = new Date().toISOString(), d = String(detail == null ? '' : detail).slice(0, 300);
    sheet_('Audit').appendRow([t, email, ((typeof TP !== 'undefined' && TOOLS[TP] && TOOLS[TP].price && /^g2b_/.test(event)) ? String(event).replace(/^g2b_/, '') : event), d, (typeof TP !== 'undefined' && TOOLS[TP] && TOOLS[TP].price && /^g2b_/.test(event)) ? TP : (source || 'server'), ctx && ctx.ver ? String(ctx.ver).slice(0, 12) : '', ctx && ctx.agent ? String(ctx.agent).slice(0, 140) : '']);
    if (event === 'login_fail') sheet_('Log').appendRow([t, email, event, d]);   // used by the sign-in lock-out check
  } catch (x) { /* logging must never break a request */ }
}

/* ------------------------------------------------------------------ helpers */
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k) || ''; }
function ownerEmail_() { return prop_('OWNER_EMAIL') || 'vinodnkunni@gmail.com'; }
function maskEmail_(e) { var p = e.split('@'); return p[0].slice(0, 2) + '***@' + p[1]; }
function stamp_(d) { return Utilities.formatDate(d, 'Asia/Kolkata', 'dd/MM/yyyy HH:mm') + ' IST'; }
function profileText_(f) {
  return 'Employer name: ' + f.name + '\nAddress: ' + f.address + '\nGSTIN: ' + (f.gstin || '(none - not GST registered)') + '\nMobile: ' + f.mobile + '\nE-mail: ' + f.email + '\nEstablishment code: ' + (f.est_code) + '\n';
}
function mail_(to, subject, body, html, attachments) {
  try { var o = { to: to, subject: subject, body: body, name: 'Techmin HR Solutions' }; if (html) o.htmlBody = html; if (attachments && attachments.length) o.attachments = attachments; MailApp.sendEmail(o); } catch (x) { log_(to, 'mail_fail', String(x && x.message || x).slice(0, 200)); throw err_('EP-ACC-015', 'The e-mail could not be sent. Please check the address and try again.'); }
}
function err_(code, message, field) { var x = new Error(message); x.code = code; x.userMessage = message; x.field = field; return x; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
/* Mail off the critical path: owner copies and welcome mails go to an outbox that a one-minute trigger sends; the sign-in code mail is sent after the lock is released. */
var AFTER_ = [];
function defer_(f) { AFTER_.push(f); }
function deferMail_(to, subject, body, html) { defer_(function () { mail_(to, subject, body, html); }); }
function queueMail_(to, subject, body, html) {
  if (prop_('OUTBOX_ON') === '1') {
    try {
      var P = PropertiesService.getScriptProperties(), q = JSON.parse(P.getProperty('OUTBOX') || '[]');
      if (q.length < 40) { q.push([to, subject, String(body).slice(0, 3000), html ? String(html).slice(0, 6000) : '']); var j = JSON.stringify(q); if (j.length < 8500) { P.setProperty('OUTBOX', j); return; } }
    } catch (x) { /* fall through to a direct send */ }
  }
  defer_(function () { try { mail_(to, subject, body, html); } catch (e) { /* already logged by mail_ */ } });
}
function flushOutbox_() {
  var lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (x) { return; }
  var q = [], P = PropertiesService.getScriptProperties();
  try { q = JSON.parse(P.getProperty('OUTBOX') || '[]'); P.deleteProperty('OUTBOX'); } finally { lock.releaseLock(); }
  q.forEach(function (m) { try { mail_(m[0], m[1], m[2], m[3] || undefined); } catch (e) { /* logged by mail_ */ } });
}
function lock_(fn) {
  var lock = LockService.getScriptLock(), r;
  try { lock.waitLock(25000); } catch (x) { throw err_('EP-SYS-001', 'The service is busy for a moment. Please try again in a few seconds.'); }
  try { r = fn(); } finally { lock.releaseLock(); }
  var q = AFTER_; AFTER_ = [];
  q.forEach(function (f) { f(); });
  return r;
}

/** Run once from the editor after setting the script properties: creates the sheet and checks the settings. */
function setup() {
  ss_();
  ['Accounts', 'Payments', 'Sessions', 'Log', 'Audit', 'Tool_Users', 'Tool_Activity', 'Reports', 'ReportData', 'RPayments'].forEach(sheet_);
  var missing = ['ADMIN_KEY', 'RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'SIGN_PRIVATE_KEY'].filter(function (k) { return !prop_(k); });
  var hasTrigger = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'dailyReminders'; });
  if (!hasTrigger) ScriptApp.newTrigger('dailyReminders').timeBased().everyDays(1).atHour(9).create();
  var hasOut = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'flushOutbox_'; });
  if (!hasOut) ScriptApp.newTrigger('flushOutbox_').timeBased().everyMinutes(1).create();
  PropertiesService.getScriptProperties().setProperty('OUTBOX_ON', '1');
  Logger.log(missing.length ? 'Set these script properties: ' + missing.join(', ') : 'Setup complete. Deploy as a web app (Execute as: Me, Who has access: Anyone).');
  Logger.log('Sheet: ' + ss_().getUrl());
}


/* REMINDERS-START ------------------------------------------------------------------ filing reminders (PF ECR File Creator)
   Two days before the 15th (the 13th, IST) every registered user of the tool gets one generic e-mail from info@techmincsc.in.
   The e-mail knows nothing about payroll or filing status: it is the same for everyone. Each e-mail carries a one-click unsubscribe link,
   and the user can switch it on or off inside the tool. Sent by the existing daily trigger (dailyReminders), once for each month. */
SHEETS.Tool_Prefs = ['product', 'email', 'remind', 'updated', 'last_sent'];
var REM_PRODUCT = 'PF_ECR_CREATOR', REM_FROM = 'info@techmincsc.in', REM_DUE_DAY = 15, REM_BEFORE = 2, REM_BATCH = 450;
function remToken_(email) { var k = prop_('ADMIN_KEY'); if (!k) return ''; return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'rem|' + String(email).toLowerCase() + '|' + k)).slice(0, 32); }
function remPref_(email) { var all = readAll_('Tool_Prefs'), e = String(email).toLowerCase(); for (var i = 0; i < all.length; i++) if (String(all[i].product) === REM_PRODUCT && String(all[i].email).toLowerCase() === e) return all[i]; return null; }
function remSet_(email, on) {
  var sh = sheet_('Tool_Prefs'), cur = remPref_(email), e = String(email).toLowerCase();
  if (cur) sh.getRange(cur.row, 1, 1, 5).setValues([[REM_PRODUCT, e, on ? 'yes' : 'no', new Date().toISOString(), cur.last_sent || '']]);
  else sh.appendRow([REM_PRODUCT, e, on ? 'yes' : 'no', new Date().toISOString(), '']);
}
function remMonthName_(ym) { return Utilities.formatDate(new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7) - 1, 15, 6)), 'Asia/Kolkata', 'MMMM yyyy'); }
function remPrevYm_(ym) { var y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1; if (m < 1) { y--; m = 12; } return y + '-' + ('0' + m).slice(-2); }
function remUrl_(email) { return 'https://tools.complypro.co.in/pf-ecr-creator/unsubscribe/?e=' + encodeURIComponent(email) + '&t=' + remToken_(email); }
function remBody_(name, ym, email) {
  var wage = remMonthName_(remPrevYm_(ym)), due = '15 ' + remMonthName_(ym);
  var text = 'Hello ' + (name || 'there') + ',\n\nThis is a reminder that the EPF ECR and challan payment for the wage month of ' + wage + ' fall due on ' + due + ', two days from now.\n\n' +
    'Open the PF ECR File Creator to prepare the file: https://tools.complypro.co.in/pf-ecr-creator/\n\n' +
    'This reminder is the same for every registered user. Techmin does not see your payroll or know whether you have already filed, so please ignore it if the work is done. The due date can change when EPFO notifies an extension; check the current EPFO notice.\n\n' +
    'Techmin HR Solutions\n\nTo stop these reminders: ' + remUrl_(email) + '\nYou can also switch them on or off under Subscription in the tool.';
  var html = '<div style="font:15px/1.55 Arial,Helvetica,sans-serif;color:#12212b;max-width:560px"><p>Hello ' + hx_(name || 'there') + ',</p><p>This is a reminder that the EPF ECR and challan payment for the wage month of <b>' + hx_(wage) + '</b> fall due on <b>' + hx_(due) + '</b>, two days from now.</p>' +
    '<p><a href="https://tools.complypro.co.in/pf-ecr-creator/" style="background:#0a5c7a;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;display:inline-block">Open PF ECR File Creator</a></p>' +
    '<p style="color:#4a5b68;font-size:13px">This reminder is the same for every registered user. Techmin does not see your payroll or know whether you have already filed, so please ignore it if the work is done. The due date can change when EPFO notifies an extension; check the current EPFO notice.</p>' +
    '<p>Techmin HR Solutions</p><p style="color:#6b7b88;font-size:12px"><a href="' + hx_(remUrl_(email)) + '">Stop these reminders</a>. You can also switch them on or off under Subscription in the tool.</p></div>';
  return { text: text, html: html };
}
function remMail_(to, subject, text, html) {
  var o = { name: 'Techmin HR Solutions', replyTo: REM_FROM, htmlBody: html };
  try { o.from = REM_FROM; GmailApp.sendEmail(to, subject, text, o); return 'gmail'; } catch (x) { remFallback_ = String(x && x.message || x).slice(0, 160); }
  MailApp.sendEmail({ to: to, subject: subject, body: text, htmlBody: html, name: 'Techmin HR Solutions', replyTo: REM_FROM });
  return 'mail';
}
var remFallback_ = '';
/** Sends the reminders for the month ym (YYYY-MM) to everyone who has not stopped them and has not had this month's. dry = count only. */
function remSend_(ym, dry) {
  if (!remToken_('x')) return { sent: 0, error: 'ADMIN_KEY is not set' };
  var prefs = {}; readAll_('Tool_Prefs').forEach(function (x) { if (String(x.product) === REM_PRODUCT) prefs[String(x.email).toLowerCase()] = x; });
  var sh = sheet_('Tool_Prefs'), sent = 0, skipped = 0, failed = 0, left = 0, via = '';
  readAll_('Tool_Users').forEach(function (u) {
    if (String(u.product) !== REM_PRODUCT || u.status !== 'ACTIVE') return;
    var email = String(u.email).toLowerCase(), pr = prefs[email];
    if (!email || (pr && pr.remind === 'no') || (pr && String(pr.last_sent) === ym)) { skipped++; return; }
    if (sent >= REM_BATCH) { left++; return; }
    if (dry) { sent++; return; }
    try {
      var m = remBody_(u.name, ym, email);
      via = remMail_(email, 'Reminder: PF ECR and challan due on 15 ' + remMonthName_(ym), m.text, m.html);
      if (pr) sh.getRange(pr.row, 5).setValue(ym); else sh.appendRow([REM_PRODUCT, email, 'yes', new Date().toISOString(), ym]);
      sent++;
    } catch (x) { failed++; log_(email, 'rem_fail', String(x && x.message || x).slice(0, 160)); }
  });
  if (!dry) log_('', 'rem_run', ym + ': sent ' + sent + ', skipped ' + skipped + ', failed ' + failed + ', waiting ' + left + (via ? ', via ' + via : '') + (remFallback_ ? ', from-address fallback: ' + remFallback_ : ''));
  return { sent: sent, skipped: skipped, failed: failed, waiting: left, via: via };
}
/** Called by the daily trigger. Runs on the 13th and, if anything was left over (daily mail limit), on the 14th. */
function filingReminders_() {
  var t = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd'), day = +t.slice(8, 10);
  if (day < REM_DUE_DAY - REM_BEFORE || day >= REM_DUE_DAY) return;
  remSend_(t.slice(0, 7), false);
}
/** Run from the editor: shows how many people would get this month's reminder, sends nothing. */
function remindersDryRun() { var t = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd'); Logger.log(JSON.stringify(remSend_(t.slice(0, 7), true)) + ' | aliases: ' + (function () { try { return GmailApp.getAliases().join(', ') || 'none'; } catch (x) { return 'not authorised: ' + x.message; } })()); }
/** Run from the editor: sends one sample reminder to the owner only. */
function remindersSendTest() { var to = ownerEmail_(), m = remBody_('Owner', Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd').slice(0, 7), to); Logger.log('sent via ' + remMail_(to, '[TEST] Reminder: PF ECR and challan due', m.text, m.html) + (remFallback_ ? ' (from-address fallback: ' + remFallback_ + ')' : '')); }
function remGet_(b) { toolSet_(b); var row = g2bSessionRow_(b.token), p = remPref_(row.email); return { remind: !(p && p.remind === 'no'), from: REM_FROM, day: REM_DUE_DAY - REM_BEFORE }; }
function remSetRoute_(b) { toolSet_(b); var row = g2bSessionRow_(b.token); remSet_(row.email, b.remind === true || b.remind === 'yes'); log_(row.email, 'rem_pref', b.remind === true || b.remind === 'yes' ? 'on' : 'off'); return { remind: b.remind === true || b.remind === 'yes' }; }
function remUnsub_(b) { toolSet_(b); var email = String(b.email || '').toLowerCase().trim(), t = String(b.t || ''); if (!email || !t || t !== remToken_(email)) throw err_('REM-E001', 'This link is not valid. Sign in to the tool and switch the reminders off under Subscription.'); remSet_(email, false); log_(email, 'rem_pref', 'off by link'); return { remind: false }; }
/* REMINDERS-END */

/* ------------------------------------------------------------------ GSTR-2B Reconciliation: free registration and sign-in by e-mailed code (no payment, no password) */
var G2B_PRODUCT = 'GSTR2B_RECONCILIATION';
// Free tools that use registration and sign-in by e-mailed code. k = value of "k" in the signed pass; url = where the tool lives.
var TOOLS = {
  GSTR2B_RECONCILIATION: { label: 'GSTR-2B Reconciliation', url: 'https://tools.complypro.co.in/gstr2b-reco/', k: 'g2b' },
  PF_ECR_CREATOR: { label: 'PF ECR File Creator', url: 'https://tools.complypro.co.in/pf-ecr-creator/', k: 'PF_ECR_CREATOR', sub: 249, subcode: 'PFCM' },
  ESIC_MC_CREATOR: { label: 'ESIC Monthly Contribution Creator', url: 'https://tools.complypro.co.in/esic-mc-creator/', k: 'ESIC_MC_CREATOR' },
  PAYROLL_PLANNER: { label: 'Statutory Payroll Planner', url: 'https://tools.complypro.co.in/payroll-planner/', k: 'PAYROLL_PLANNER' },
  GOVT_TAX_CALCULATOR: { label: 'Income Tax Calculator for Government Employees', url: 'https://tools.complypro.co.in/govt-tax-calculator/', k: 'GOVT_TAX_CALCULATOR' },
  FS_STUDIO: { label: 'Indian Financial Statements Studio', url: 'https://tools.complypro.co.in/fs-studio/', k: 'FS_STUDIO' },
  PAYROLL_MANAGER: { label: 'Techmin Payroll Manager', url: 'https://tools.complypro.co.in/payroll-manager/', k: 'PAYROLL_MANAGER' },
  PARTNERSHIP_DEED_MAKER: { label: 'Partnership Deed Maker', url: 'https://tools.complypro.co.in/partnership-deed-maker/', k: 'PARTNERSHIP_DEED_MAKER' },
  FINAL_ACCOUNTS_BUILDER: { label: 'Final Accounts Builder', url: 'https://tools.complypro.co.in/final-accounts-builder/', k: 'FINAL_ACCOUNTS_BUILDER' },
  GSTR7_PREPARER: { label: 'GSTR-7 Return Preparer', url: 'https://tools.complypro.co.in/gstr7-utility/', k: 'GSTR7_PREPARER' },
  BANK_RECONCILIATION: { label: 'TECHMIN Bank Reconciliation', url: 'https://tools.complypro.co.in/bank-reconciliation/', k: 'BANK_RECONCILIATION' },
  CMA_REPORT_MAKER: { label: 'CMA Report Maker', url: 'https://tools.complypro.co.in/cma-report-maker/', k: 'CMA_REPORT_MAKER', price: 399, code: 'CMA' },
  PROJECT_REPORT_GENERATOR: { label: 'Project Report Generator', url: 'https://tools.complypro.co.in/project-report/', k: 'PROJECT_REPORT_GENERATOR', price: 499, code: 'PRJ' }
};
var TP = G2B_PRODUCT;            // the tool of the request being served (set by toolSet_)
function toolSet_(b) { var p = String((b && b.product) || G2B_PRODUCT); if (!TOOLS[p]) throw err_('EP-ACC-000', 'Unknown product.'); TP = p; return TOOLS[p]; }
function toolLabel_() { return TOOLS[TP].label; }
var G2B_PASS_DAYS = 30;          // the signed sign-in pass stays valid this long on the device
SHEETS.Tool_Activity = ['date', 'product', 'email', 'category', 'count', 'updated'];
SHEETS.Tool_Users = ['product', 'email', 'status', 'name', 'firm', 'gstin', 'mobile', 'role', 'code_hash', 'code_expires', 'code_tries', 'code_purpose', 'created', 'verified', 'last_login', 'logins', 'last_activity', 'notes'];

function g2bFind_(email) {
  var all = readAll_('Tool_Users');
  for (var i = 0; i < all.length; i++) if (String(all[i].email).toLowerCase() === email && String(all[i].product) === TP) return all[i];
  return null;
}
function g2bUpdate_(rowNo, patch) {
  /* one read and one write for the whole row (was one service call for every column, which added seconds before the code e-mail was sent) */
  var sh = sheet_('Tool_Users'), cols = SHEETS.Tool_Users, rng = sh.getRange(rowNo, 1, 1, cols.length), vals = rng.getValues();
  Object.keys(patch).forEach(function (k) { var c = cols.indexOf(k); if (c >= 0) vals[0][c] = patch[k]; });
  rng.setValues(vals);
}
function g2bAppend_(rec) { rec.product = TP; sheet_('Tool_Users').appendRow(SHEETS.Tool_Users.map(function (k) { return rec[k] === undefined ? '' : rec[k]; })); }
function g2bHash_(s, salt) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(salt) + '|' + String(s) + '|' + TP)); }

function g2bClean_(b) {
  var f = {
    email: cleanEmail_(b.email),
    name: String(b.name || '').replace(/\s+/g, ' ').trim(),
    firm: String(b.firm || '').replace(/\s+/g, ' ').trim(),
    gstin: String(b.gstin || '').replace(/\s+/g, '').toUpperCase(),
    mobile: String(b.mobile || '').replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, ''),
    role: String(b.role || '').replace(/\s+/g, ' ').trim().slice(0, 40)
  };
  if (f.name.length < 3 || f.name.length > 100) throw err_('GR-ACC-002', 'Enter your name (3 to 100 characters).', 'name');
  if (f.firm.length < 2 || f.firm.length > 120) throw err_('GR-ACC-002', 'Enter your firm or organisation name.', 'firm');
  if (f.gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(f.gstin)) throw err_('GR-ACC-002', 'The GSTIN is not in the correct format. Leave it blank if you do not have one.', 'gstin');
  if (!/^[6-9]\d{9}$/.test(f.mobile)) throw err_('GR-ACC-002', 'Enter a 10-digit mobile number starting with 6 to 9.', 'mobile');
  return f;
}
function g2bProfileText_(f) {
  return 'Tool: ' + toolLabel_() + '\nName: ' + f.name + '\nFirm / organisation: ' + f.firm + '\nGSTIN: ' + (f.gstin || '(not given)') + '\nMobile: ' + f.mobile + '\nE-mail: ' + f.email + '\nUsing the tool as: ' + (f.role || '(not given)') + '\n';
}
function g2bTooSoon_(row) {
  if (row.code_expires) {
    var issued = new Date(row.code_expires).getTime() - CODE_MINUTES * 60000;
    if (Date.now() - issued < 45000) throw err_('GR-ACC-005', 'A code was sent a moment ago. Please wait a minute before asking again.');
  }
}
function g2bCheckCode_(row, code, purpose) {
  code = String(code || '').replace(/\s+/g, '');
  if (row.code_purpose !== purpose || !row.code_hash || !row.code_expires || new Date(row.code_expires).getTime() < Date.now()) throw err_('GR-ACC-009', 'The code has expired. Ask for a new code.');
  if (Number(row.code_tries || 0) >= CODE_MAX_TRIES) throw err_('GR-ACC-008', 'Too many wrong codes. Ask for a new code.');
  if (g2bHash_(code, row.email) !== row.code_hash) {
    g2bUpdate_(row.row, { code_tries: Number(row.code_tries || 0) + 1 });
    throw err_('GR-ACC-009', 'The code is not correct. Check the e-mail and try again.');
  }
}
function g2bIssueCode_(row, email, purpose) {
  var code = newCode_();
  g2bUpdate_(row.row, { code_hash: g2bHash_(code, email), code_expires: new Date(Date.now() + CODE_MINUTES * 60000).toISOString(), code_tries: 0, code_purpose: purpose });
  return code;
}

function g2bRegister_(b) {
  if (b.accept !== true) throw err_('GR-ACC-012', 'Please tick the box to accept the Terms of use and Privacy policy.');
  var f = g2bClean_(b), row = g2bFind_(f.email);
  if (row && row.status === 'ACTIVE') throw err_('GR-ACC-004', 'This e-mail is already registered. Please press Sign in; a code will be sent to it.');
  if (row && row.status === 'DISABLED') throw err_('GR-ACC-011', 'This account is not active. Please contact Techmin.');
  var now = new Date();
  if (row) { g2bTooSoon_(row); g2bUpdate_(row.row, { name: f.name, firm: f.firm, gstin: f.gstin, mobile: f.mobile, role: f.role }); }
  else g2bAppend_({ email: f.email, status: 'PENDING', name: f.name, firm: f.firm, gstin: f.gstin, mobile: f.mobile, role: f.role, created: now.toISOString() });
  row = g2bFind_(f.email);
  var code = g2bIssueCode_(row, f.email, 'REGISTER');
  deferMail_(f.email, 'Your Techmin verification code: ' + code,
    'Hello ' + f.name + ',\n\nYour verification code for ' + toolLabel_() + ' is ' + code + '.\nIt is valid for ' + CODE_MINUTES + ' minutes. Enter it on the registration page to finish registering. Registration is free.\n\nIf you did not ask for this, ignore this e-mail.\n\nTechmin Wealth Partners / Techmin HR Solutions');
  queueMail_(ownerEmail_(), 'New ' + toolLabel_() + ' registration: ' + f.name, 'A new user started registration (e-mail not yet verified).\n\n' + g2bProfileText_(f) + 'Time: ' + stamp_(now) + '\n');
  log_(f.email, 'g2b_register', 'registration started', b);
  return { email_masked: maskEmail_(f.email), code_minutes: CODE_MINUTES };
}

function g2bResend_(b) {
  var email = cleanEmail_(b.email), row = g2bFind_(email);
  if (!row || row.status !== 'PENDING') throw err_('GR-ACC-006', 'No pending registration for this e-mail. Please register again.');
  g2bTooSoon_(row);
  var code = g2bIssueCode_(row, email, 'REGISTER');
  deferMail_(email, 'Your Techmin verification code: ' + code, 'Your verification code is ' + code + '. It is valid for ' + CODE_MINUTES + ' minutes.\n\nTechmin Wealth Partners / Techmin HR Solutions');
  return { email_masked: maskEmail_(email), code_minutes: CODE_MINUTES };
}

function g2bVerify_(b) {
  var email = cleanEmail_(b.email), row = g2bFind_(email);
  if (!row || row.status !== 'PENDING') throw err_('GR-ACC-006', 'No pending registration for this e-mail. Please register again.');
  g2bCheckCode_(row, b.code, 'REGISTER');
  var now = new Date().toISOString();
  g2bUpdate_(row.row, { status: 'ACTIVE', code_hash: '', code_expires: '', code_tries: 0, code_purpose: '', verified: now, last_login: now, last_activity: now, logins: 1 });
  row = g2bFind_(email);
  log_(email, 'g2b_verified', 'e-mail verified', b);
  queueMail_(ownerEmail_(), toolLabel_() + ' registration completed: ' + row.name, 'The user verified the e-mail. Registration is complete.\n\n' + g2bProfileText_(row) + 'Time: ' + stamp_(new Date()) + '\n');
  queueMail_(email, 'Welcome to ' + toolLabel_(),
    'Hello ' + row.name + ',\n\nYour registration is complete. ' + (rptPaid_() ? 'Registration is free; each report costs Rs ' + TOOLS[TP].price + ' plus 18% GST (rounded to the nearest rupee), paid when you download that report.' : (TOOLS[TP].sub ? 'Registration is free. From ' + dmy_(subEnforceFrom_()) + ' the tool needs a subscription of Rs ' + subPrice_(1).base + ' plus GST (Rs ' + subPrice_(1).total + ' including GST) a month for each establishment you use, paid in advance through Razorpay with no automatic renewal. Until then it is free to use.' : 'The tool is free.')) + '\n\nTo sign in at any time, open ' + TOOLS[TP].url + ' and press Sign in. A 6-digit code will be sent to this e-mail address.\n\nYour own data stays in your browser; the registration details above are all we keep.\n\nTechmin Wealth Partners / Techmin HR Solutions');
  return g2bSession_(row);
}

function g2bLoginStart_(b) {
  var email = cleanEmail_(b.email), row = g2bFind_(email);
  if (!row || row.status === 'PENDING') throw err_('GR-ACC-003', 'This e-mail is not registered yet. Please register first.');
  if (row.status !== 'ACTIVE') throw err_('GR-ACC-011', 'This account is not active. Please contact Techmin.');
  g2bTooSoon_(row);
  var code = g2bIssueCode_(row, email, 'LOGIN');
  deferMail_(email, 'Your ' + toolLabel_() + ' sign-in code: ' + code, 'Your sign-in code is ' + code + '. It is valid for ' + CODE_MINUTES + ' minutes. If you did not try to sign in, ignore this e-mail.\n\nTechmin Wealth Partners / Techmin HR Solutions');
  log_(email, 'g2b_login_code', 'sign-in code sent', b);
  return { email_masked: maskEmail_(email), code_minutes: CODE_MINUTES };
}

function g2bLogin_(b) {
  var email = cleanEmail_(b.email), row = g2bFind_(email);
  if (!row || row.status !== 'ACTIVE') throw err_('GR-ACC-003', 'This e-mail is not registered yet. Please register first.');
  g2bCheckCode_(row, b.code, 'LOGIN');
  var now = new Date().toISOString();
  g2bUpdate_(row.row, { code_hash: '', code_expires: '', code_tries: 0, code_purpose: '', last_login: now, last_activity: now, logins: Number(row.logins || 0) + 1 });
  log_(email, 'g2b_login', 'signed in', b);
  return g2bSession_(g2bFind_(email));
}

function g2bView_(row) { return { email: row.email, name: row.name, firm: row.firm, gstin: row.gstin, mobile: row.mobile, role: row.role, created: row.created }; }

// A session token (kept on the server, 30 days) and a signed pass that the page checks with the public key in config.js.
function g2bSession_(row) {
  var token = Utilities.getUuid() + Utilities.getUuid();
  sheet_('Sessions').appendRow([g2bHash_(token, 'session'), TP + ':' + row.email, new Date(Date.now() + G2B_PASS_DAYS * 86400000).toISOString()]);
  var payload = JSON.stringify({ v: 1, k: TOOLS[TP].k, email: row.email, until: new Date(Date.now() + G2B_PASS_DAYS * 86400000).toISOString(), iat: Date.now() });
  return { token: token, account: g2bView_(row), pass: { payload: payload, sig: sign_(payload) } };
}
function g2bSessionRow_(token) {
  token = String(token || '');
  if (token.length < 40) throw err_('GR-ACC-010', 'Please sign in again.');
  var h = g2bHash_(token, 'session'), rows = sheet_('Sessions').getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (rows[i][0] === h) {
      if (new Date(rows[i][2]).getTime() < Date.now()) throw err_('GR-ACC-010', 'Your session has ended. Please sign in again.');
      var row = g2bFind_(String(rows[i][1]).replace(/^[A-Z0-9_]+:/, ''));
      if (!row || row.status !== 'ACTIVE') throw err_('GR-ACC-011', 'This account is not active. Please contact Techmin.');
      return row;
    }
  }
  throw err_('GR-ACC-010', 'Please sign in again.');
}
function g2bMe_(b) {
  var row = g2bSessionRow_(b.token);
  g2bUpdate_(row.row, { last_activity: new Date().toISOString() });
  return { account: g2bView_(row), pass: (function () { var payload = JSON.stringify({ v: 1, k: TOOLS[TP].k, email: row.email, until: new Date(Date.now() + G2B_PASS_DAYS * 86400000).toISOString(), iat: Date.now() }); return { payload: payload, sig: sign_(payload) }; })() };
}
function g2bLogout_(b) {
  try {
    var row = g2bSessionRow_(b.token), h = g2bHash_(String(b.token), 'session'), sh = sheet_('Sessions'), rows = sh.getDataRange().getValues();
    for (var i = rows.length - 1; i >= 1; i--) if (rows[i][0] === h) sh.deleteRow(i + 1);
    log_(row.email, 'g2b_logout', 'signed out', b);
  } catch (x) { /* already signed out */ }
  return { signed_out: true };
}

/* ---- activity counts from the tools' audit logs: a date, a category and a number only; never any business data ---- */
function toolActivityClean_(counts) {
  var out = [], keys = Object.keys(counts && typeof counts === 'object' ? counts : {}).slice(0, 60);
  keys.forEach(function (k) {
    var m = /^(\d{4}-\d{2}-\d{2})\|([A-Za-z0-9 ]{1,30})$/.exec(k), n = Number(counts[k]);
    if (m && isFinite(n) && n >= 1 && n <= 100000) out.push({ date: m[1], category: m[2], count: Math.floor(n) });
  });
  return out;
}
function toolActivity_(b) {
  var row = g2bSessionRow_(b.token), items = toolActivityClean_(b.counts);
  if (!items.length) return { saved: 0 };
  var sh = sheet_('Tool_Activity'), rows = sh.getDataRange().getValues(), idx = {}, now = new Date().toISOString();
  for (var i = 1; i < rows.length; i++) idx[String(rows[i][0]).slice(0, 10) + '|' + rows[i][1] + '|' + String(rows[i][2]).toLowerCase() + '|' + rows[i][3]] = i + 1;
  items.forEach(function (it) {
    var k = it.date + '|' + TP + '|' + row.email + '|' + it.category;
    if (idx[k]) { var r = idx[k], cur = Number(sh.getRange(r, 5).getValue()) || 0; sh.getRange(r, 5, 1, 2).setValues([[cur + it.count, now]]); }
    else { sh.appendRow([it.date, TP, row.email, it.category, it.count, now]); idx[k] = sh.getLastRow(); }
  });
  return { saved: items.length };
}
function toolActivityAdmin_() {
  var rows = readAll_('Tool_Activity').concat(gstActivityRows_()), cut = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10), by = {}, users = {};
  rows.forEach(function (r) {
    var d = String(r.date).slice(0, 10); if (d < cut) return;
    var t = TOOLS[r.product] ? TOOLS[r.product].label : r.product;
    by[t] = (by[t] || 0) + (Number(r.count) || 0);
    var u = r.email + '|' + t; users[u] = users[u] || { email: r.email, tool: t, actions: 0, last: '' };
    users[u].actions += Number(r.count) || 0; if (d > users[u].last) users[u].last = d;
  });
  return { since: cut, by_tool: by, users: Object.keys(users).map(function (k) { return users[k]; }).sort(function (a, b) { return b.actions - a.actions; }).slice(0, 200) };
}

function g2bAdminList_() {
  var users = readAll_('Tool_Users').map(function (u) { var t = TOOLS[u.product]; return { product: u.product, tool: t ? t.label : u.product, email: u.email, status: u.status, name: u.name, firm: u.firm, gstin: u.gstin, mobile: u.mobile, role: u.role, created: u.created, verified: u.verified, last_login: u.last_login, last_activity: u.last_activity, logins: Number(u.logins || 0) }; });
  var by = {}; users.forEach(function (x) { by[x.tool] = (by[x.tool] || 0) + 1; });
  return { users: users, by_tool: by, tools: Object.keys(TOOLS).map(function (k) { return { product: k, label: TOOLS[k].label }; }), summary: { registered: users.length, active: users.filter(function (x) { return x.status === 'ACTIVE'; }).length, pending: users.filter(function (x) { return x.status === 'PENDING'; }).length, disabled: users.filter(function (x) { return x.status === 'DISABLED'; }).length } };
}
// Activity of the free tools (app opened, files and backups downloaded, restores) sent through report.events.
// Only the kind of action and a file type are stored; the tools never send bank data, amounts or file contents.
function toolAdminAudit_(b) {
  var em = b.email ? cleanEmail_(b.email) : '', ev = String(b.event || ''), pr = String(b.product || ''), n = Math.min(3000, Number(b.limit) || 500);
  var rows = readAll_('Audit').filter(function (r) { return TOOLS[r.source] && !TOOLS[r.source].price && RPT_EVENTS.indexOf(String(r.event)) >= 0 && (!pr || r.source === pr) && (!em || String(r.email) === em) && (!ev || r.event === ev); });
  var counts = {};
  rows.forEach(function (r) { var k = r.source + '|' + r.event; counts[k] = (counts[k] || 0) + 1; });
  var summary = Object.keys(counts).map(function (k) { var p = k.split('|'); return { product: p[0], tool: TOOLS[p[0]].label, event: p[1], count: counts[k] }; });
  return { rows: rows.slice(-n).reverse().map(function (r) { return { time: r.time, email: r.email, event: r.event, detail: r.detail, product: r.source, tool: TOOLS[r.source].label, version: r.version, agent: r.agent }; }), total: rows.length, summary: summary };
}
function g2bAdminStatus_(b) {
  var row = g2bFind_(cleanEmail_(b.email));
  if (!row) throw err_('GR-ACC-012', 'No such user.');
  var st = b.status === 'DISABLED' ? 'DISABLED' : 'ACTIVE';
  g2bUpdate_(row.row, { status: st });
  if (st === 'DISABLED') { var sh = sheet_('Sessions'), rows = sh.getDataRange().getValues(); for (var i = rows.length - 1; i >= 1; i--) if (rows[i][1] === TP + ':' + row.email) sh.deleteRow(i + 1); }
  log_(row.email, 'g2b_admin_status', st, null, 'admin');
  return { status: st };
}

/* ------------------------------------------------------------------ Paid reports: CMA Report Maker (Rs 399) and Project Report Generator (Rs 499), each + 18% GST, per report */
// Registration and sign-in are the same as for the free tools (tool.* actions). A report is saved on the server for its owner,
// can be opened and edited later, and is paid for once; the business name and proprietor name are locked once it is created.
SHEETS.Reports = ['product', 'report_id', 'email', 'title', 'business', 'proprietor', 'status', 'created', 'updated', 'version', 'paid_on', 'receipt_no', 'payment_id', 'order_id', 'downloads', 'last_download', 'edits', 'size', 'chunks'];
SHEETS.ReportData = ['report_id', 'seq', 'chunk'];
SHEETS.RPayments = ['receipt_no', 'date', 'product', 'email', 'name', 'firm', 'gstin', 'report_id', 'business', 'order_id', 'payment_id', 'base', 'gst', 'round_off', 'total', 'method', 'status'];
var CHUNK_CHARS = 45000;          // a Google Sheets cell holds at most 50,000 characters
var MAX_REPORT_CHARS = 1800000;
var MAX_REPORTS_PER_USER = 200;
var RPT_EVENTS = ['app_open', 'page_view', 'report_new', 'report_view', 'validation_run', 'preview', 'print', 'import_data', 'sample_load', 'doc_open', 'payment_started', 'payment_cancelled', 'backup_download', 'settings_change', 'session_start', 'edit_session', 'export_download'];
var RPT_KINDS = ['pdf', 'xlsx', 'json', 'doc', 'html', 'csv', 'print', 'zip', 'txt'];

function rptPaid_() { return !!(TOOLS[TP] && TOOLS[TP].price); }
function rptPrice_() {
  var base = TOOLS[TP].price, gst = round2_(base * GST_PERCENT / 100), exact = base + gst, total = Math.round(exact);
  return { base: base, gst_percent: GST_PERCENT, gst: gst, round_off: round2_(total - exact), total: total, currency: 'INR', unit: 'report', label: TOOLS[TP].label };
}
function rptAudit_(email, event, detail, b) {
  try { sheet_('Audit').appendRow([new Date().toISOString(), email, event, cleanDetail_(detail), TP, b && b.ver ? String(b.ver).slice(0, 12) : '', b && b.agent ? String(b.agent).slice(0, 140) : '']); } catch (x) { /* never break a request */ }
}
function rptClean_(v, max) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max); }
function rptMeta_(r) {
  return { id: r.report_id, title: r.title, business: r.business, proprietor: r.proprietor, status: r.status, created: r.created, updated: r.updated, version: Number(r.version || 1),
    paid_on: r.paid_on, receipt_no: r.receipt_no, downloads: Number(r.downloads || 0), last_download: r.last_download, edits: Number(r.edits || 0), size: Number(r.size || 0) };
}
function rptFind_(id, email) {
  var all = readAll_('Reports');
  for (var i = 0; i < all.length; i++) if (all[i].product === TP && String(all[i].report_id) === String(id) && String(all[i].email) === email) return all[i];
  return null;
}
function rptIndex_() {      // report_id and seq of every data row, without reading the data itself
  var sh = sheet_('ReportData'), n = sh.getLastRow() - 1, out = [];
  if (n < 1) return out;
  var v = sh.getRange(2, 1, n, 2).getValues();
  for (var i = 0; i < n; i++) out.push({ row: i + 2, id: String(v[i][0]), seq: Number(v[i][1]) });
  return out;
}
function rptUpdate_(rowNo, patch) {
  var sh = sheet_('Reports'), cols = SHEETS.Reports;
  Object.keys(patch).forEach(function (k) { var c = cols.indexOf(k); if (c >= 0) sh.getRange(rowNo, c + 1).setValue(patch[k]); });
}
function rptWriteData_(id, text) {
  var sh = sheet_('ReportData'), idx = rptIndex_().filter(function (x) { return x.id === id; }).sort(function (a, c) { return a.seq - c.seq; });
  var parts = [], i;
  for (i = 0; i < text.length; i += CHUNK_CHARS) parts.push(text.slice(i, i + CHUNK_CHARS));
  if (!parts.length) parts.push('');
  for (i = 0; i < parts.length; i++) {
    if (i < idx.length) { sh.getRange(idx[i].row, 2, 1, 2).setValues([[i, parts[i]]]); }
    else sh.appendRow([id, i, parts[i]]);
  }
  for (i = idx.length - 1; i >= parts.length; i--) sh.deleteRow(idx[i].row);
  return parts.length;
}
function rptReadData_(id) {
  var sh = sheet_('ReportData'), idx = rptIndex_().filter(function (x) { return x.id === id; }).sort(function (a, c) { return a.seq - c.seq; }), out = '';
  idx.forEach(function (x) { out += String(sh.getRange(x.row, 3).getValue()); });
  return out;
}

function rptList_(b) {
  var row = g2bSessionRow_(b.token), reports = readAll_('Reports').filter(function (r) { return r.product === TP && String(r.email) === row.email; });
  g2bUpdate_(row.row, { last_activity: new Date().toISOString() });
  return { reports: reports.map(rptMeta_).sort(function (a, c) { return a.updated < c.updated ? 1 : -1; }), price: rptPrice_() };
}
function rptSave_(b) {
  var row = g2bSessionRow_(b.token), email = row.email, now = new Date().toISOString();
  if (!dayCount_('sv:' + email, 600)) throw err_('RP-SEC-005', 'Too many saves today. Please try again tomorrow or write to Techmin.');
  var business = rptClean_(b.business, 150), proprietor = rptClean_(b.proprietor, 100), title = rptClean_(b.title, 150) || business, data = String(b.data || '');
  if (business.length < 2) throw err_('RP-REP-001', 'Enter the business name.', 'business');
  if (proprietor.length < 2) throw err_('RP-REP-001', 'Enter the proprietor name.', 'proprietor');
  if (!data || data.length > MAX_REPORT_CHARS) throw err_('RP-REP-002', 'The report data is empty or too large to save.');
  var r = b.id ? rptFind_(b.id, email) : null;
  if (b.id && !r) throw err_('RP-REP-003', 'This report was not found in your account.');
  if (!r) {
    if (readAll_('Reports').filter(function (x) { return x.product === TP && String(x.email) === email; }).length >= MAX_REPORTS_PER_USER) throw err_('RP-REP-004', 'You have reached the limit of ' + MAX_REPORTS_PER_USER + ' saved reports. Delete an unpaid report first.');
    var id = Utilities.getUuid().replace(/-/g, '').slice(0, 16), chunks = rptWriteData_(id, data);
    sheet_('Reports').appendRow([TP, id, email, title, business, proprietor, 'DRAFT', now, now, 1, '', '', '', '', 0, '', 0, data.length, chunks]);
    rptAudit_(email, 'report_create', business + ' / ' + proprietor + ', ' + data.length + ' chars', b);
    return { report: rptMeta_(rptFind_(id, email)), created: true };
  }
  if (rptClean_(r.business, 150).toLowerCase() !== business.toLowerCase() || rptClean_(r.proprietor, 100).toLowerCase() !== proprietor.toLowerCase()) {
    rptAudit_(email, 'lock_violation', 'tried to change the business or proprietor name of ' + r.report_id, b);
    throw err_('RP-LOCK-001', 'The business name and proprietor name are locked once a report is created. Create a new report for a different business.');
  }
  if (b.base_version && Number(b.base_version) !== Number(r.version)) throw err_('RP-REP-005', 'This report was changed somewhere else (version ' + r.version + '). Open it again before saving.');
  var ch = rptWriteData_(r.report_id, data), edits = Number(r.edits || 0) + 1, ver = Number(r.version || 1) + 1;
  rptUpdate_(r.row, { title: title, updated: now, version: ver, edits: edits, size: data.length, chunks: ch });
  rptAudit_(email, 'report_edit', r.report_id + ' saved as version ' + ver + ', ' + data.length + ' chars', b);
  return { report: rptMeta_(rptFind_(r.report_id, email)), created: false };
}
function rptGet_(b) {
  var row = g2bSessionRow_(b.token), r = rptFind_(b.id, row.email);
  if (!r) throw err_('RP-REP-003', 'This report was not found in your account.');
  rptAudit_(row.email, 'report_open', r.report_id + ' ' + r.business, b);
  return { report: rptMeta_(r), data: rptReadData_(r.report_id) };
}
function rptDelete_(b) {
  var row = g2bSessionRow_(b.token), r = rptFind_(b.id, row.email);
  if (!r) throw err_('RP-REP-003', 'This report was not found in your account.');
  if (r.status === 'PAID') throw err_('RP-REP-006', 'A paid report cannot be deleted because it is part of the payment record.');
  var idx = rptIndex_().filter(function (x) { return x.id === r.report_id; }).sort(function (a, c) { return c.row - a.row; }), sh = sheet_('ReportData');
  idx.forEach(function (x) { sh.deleteRow(x.row); });
  sheet_('Reports').deleteRow(r.row);
  rptAudit_(row.email, 'report_delete', r.report_id + ' ' + r.business, b);
  return { deleted: true };
}

function rptOrder_(b) {
  var row = g2bSessionRow_(b.token), r = rptFind_(b.id, row.email);
  if (!r) throw err_('RP-REP-003', 'This report was not found in your account.');
  if (r.status === 'PAID') throw err_('RP-PAY-002', 'This report is already paid for.');
  var p = rptPrice_(), keyId = prop_('RAZORPAY_KEY_ID'), secret = prop_('RAZORPAY_KEY_SECRET');
  if (!keyId || !secret) throw err_('RP-PAY-001', 'Online payment is not set up yet. Please contact Techmin.');
  var receipt = TOOLS[TP].code + '-' + Utilities.getUuid().slice(0, 8).toUpperCase();
  var res = UrlFetchApp.fetch('https://api.razorpay.com/v1/orders', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Basic ' + Utilities.base64Encode(keyId + ':' + secret) },
    payload: JSON.stringify({ amount: p.total * 100, currency: 'INR', receipt: receipt, notes: { product: TP, email: row.email, report: r.report_id, business: String(r.business).slice(0, 60) } }) });
  var data = JSON.parse(res.getContentText() || '{}');
  if (res.getResponseCode() >= 300 || !data.id) { rptAudit_(row.email, 'order_fail', String(res.getContentText()).slice(0, 150), b); throw err_('RP-PAY-003', 'The payment could not be started. Please try again in a few minutes.'); }
  rptUpdate_(r.row, { order_id: data.id });
  rptAudit_(row.email, 'payment_order', data.id + ', Rs ' + p.total + ' for ' + r.report_id, b);
  return { order_id: data.id, key_id: keyId, amount: p.total * 100, currency: 'INR', name: row.name, email: row.email, contact: row.mobile, price: p, description: TOOLS[TP].label + ' report: ' + r.business };
}
function rptPayConfirm_(b) {
  var row = g2bSessionRow_(b.token), email = row.email, r = rptFind_(b.id, email);
  if (!r) throw err_('RP-REP-003', 'This report was not found in your account.');
  var orderId = String(b.order_id || ''), payId = String(b.payment_id || ''), sig = String(b.signature || '');
  if (r.status === 'PAID' && String(r.payment_id) === payId) return { report: rptMeta_(r) };
  if (readAll_('RPayments').some(function (x) { return String(x.payment_id) === payId; })) return { report: rptMeta_(rptFind_(r.report_id, email)) };
  if (!orderId || !payId || !sig || orderId !== String(r.order_id)) throw err_('RP-PAY-004', 'The payment details do not match. If money was deducted, write to Techmin with the payment ID.');
  var secret = prop_('RAZORPAY_KEY_SECRET');
  if (hex_(Utilities.computeHmacSha256Signature(orderId + '|' + payId, secret)) !== sig) { rptAudit_(email, 'pay_sig_fail', payId, b); throw err_('RP-PAY-005', 'The payment could not be verified. If money was deducted, write to Techmin with the payment ID.'); }
  var p = rptPrice_(), method = '';
  try {
    var pr = UrlFetchApp.fetch('https://api.razorpay.com/v1/payments/' + encodeURIComponent(payId), { muteHttpExceptions: true, headers: { Authorization: 'Basic ' + Utilities.base64Encode(prop_('RAZORPAY_KEY_ID') + ':' + secret) } });
    var pay = JSON.parse(pr.getContentText() || '{}');
    if (pay.order_id && pay.order_id !== orderId) throw err_('RP-PAY-004', 'The payment details do not match. If money was deducted, write to Techmin with the payment ID.');
    if (pay.amount && Number(pay.amount) !== p.total * 100) throw err_('RP-PAY-006', 'The amount paid does not match the price. Please write to Techmin with the payment ID.');
    if (pay.status && pay.status !== 'captured' && pay.status !== 'authorized') throw err_('RP-PAY-007', 'The payment is not complete yet. If money was deducted, it will be confirmed shortly; otherwise try again.');
    method = pay.method || '';
  } catch (x) { if (x.code) throw x; }
  var no = rptReceiptNo_(), now = new Date();
  rptUpdate_(r.row, { status: 'PAID', paid_on: now.toISOString(), receipt_no: no, payment_id: payId, order_id: orderId });
  sheet_('RPayments').appendRow([no, now.toISOString(), TP, email, row.name, row.firm, row.gstin || '', r.report_id, r.business, orderId, payId, p.base, p.gst, p.round_off, p.total, method, 'PAID']);
  rptAudit_(email, 'payment_success', payId + ', Rs ' + p.total + ', ' + no + ', ' + r.report_id, b);
  rptMailReceipt_(no, row, r, p, payId, orderId, method, now);
  return { report: rptMeta_(rptFind_(r.report_id, email)), receipt_no: no };
}
function rptReceiptNo_() {
  var props = PropertiesService.getScriptProperties(), key = 'RECEIPT_SEQ_' + TOOLS[TP].code, n = Number(props.getProperty(key) || '0') + 1;
  props.setProperty(key, String(n));
  var d = new Date(), y = d.getFullYear(), m = d.getMonth() + 1, fy = m >= 4 ? y : y - 1;
  return TOOLS[TP].code + '/' + fy + '-' + String((fy + 1) % 100).padStart(2, '0') + '/' + String(n).padStart(4, '0');
}
function rptMailReceipt_(no, u, r, p, payId, orderId, method, when) {
  var sellerName = prop_('SELLER_NAME') || 'Techmin Wealth Partners', sellerAddr = prop_('SELLER_ADDRESS') || '1/676D AK Building, Marampally, Aluva, Kerala 683105', sellerGstin = prop_('SELLER_GSTIN') || '32AEQPV4581H1ZZ';
  var label = TOOLS[TP].label, mode = method ? method.toUpperCase() + ' through Razorpay' : 'Online through Razorpay';
  var text = 'PAYMENT RECEIPT\n------------------------------------------------------------\nReceipt no.:   ' + no + '\nDate and time: ' + stamp_(when) + '\n\nReceived from\n  Name: ' + u.name + '\n  Firm: ' + u.firm + '\n  GSTIN: ' + (u.gstin || 'not provided') + '\n  Mobile: ' + u.mobile + '\n  E-mail: ' + u.email +
    '\n\nFor: ' + label + ', one report\n  Business: ' + r.business + '\n  Proprietor: ' + r.proprietor + '\n\n  Fee for one report:  Rs ' + p.base.toFixed(2) + '\n  GST @' + p.gst_percent + '%:          Rs ' + p.gst.toFixed(2) + '\n  Round off:           Rs ' + p.round_off.toFixed(2) + '\n  Total received:      Rs ' + p.total.toFixed(2) +
    '\n\nPayment ID: ' + payId + '\nOrder ID:   ' + orderId + '\nMode:       ' + mode + '\nReceived by: ' + sellerName + ', ' + sellerAddr + ' (GSTIN ' + sellerGstin + ')\n------------------------------------------------------------\nThis is a payment receipt generated by the software. It is not a GST tax invoice. The fee covers all downloads of this report, including after you edit its figures. ' + TOOLS[TP].url + '\n\nTechmin Wealth Partners\n';
  var F = 'font-family:Segoe UI,Helvetica,Arial,sans-serif;';
  function rw(k, v) { return '<tr><td style="' + F + 'padding:6px 0;color:#5a6b7d;font-size:13px;width:38%;vertical-align:top">' + hx_(k) + '</td><td style="' + F + 'padding:6px 0;color:#1d2b3a;font-size:14px">' + hx_(v) + '</td></tr>'; }
  function mn(k, v, bold) { return '<tr><td style="' + F + 'padding:7px 0;font-size:14px;color:#1d2b3a;' + (bold ? 'font-weight:700;border-top:2px solid #12345A;font-size:16px;' : '') + '">' + hx_(k) + '</td><td align="right" style="' + F + 'padding:7px 0;font-size:14px;color:#1d2b3a;' + (bold ? 'font-weight:700;border-top:2px solid #12345A;font-size:16px;' : '') + '">Rs ' + v.toFixed(2) + '</td></tr>'; }
  var html = '<!doctype html><html><body style="margin:0;padding:0;background:#eef2f6"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef2f6"><tr><td align="center" style="padding:24px 12px">' +
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#fff;border-radius:10px;border:1px solid #dde4ec">' +
    '<tr><td style="background:#12345A;padding:20px 28px;border-bottom:4px solid #F4C542"><div style="' + F + 'color:#fff;font-size:19px;font-weight:700">Techmin Wealth Partners</div><div style="' + F + 'color:#b9cfe6;font-size:13px">' + hx_(label) + '</div></td></tr>' +
    '<tr><td style="padding:24px 28px 4px"><div style="' + F + 'font-size:22px;font-weight:700;color:#12345A">Payment receipt</div><div style="' + F + 'font-size:13px;color:#5a6b7d;margin-top:3px">Receipt no. ' + hx_(no) + ' &middot; ' + hx_(stamp_(when)) + ' &middot; <b style="color:#1b7f4b">PAID</b></div></td></tr>' +
    '<tr><td style="padding:14px 28px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f8fb;border-radius:8px"><tr><td style="padding:14px 20px"><div style="' + F + 'font-size:12px;color:#5a6b7d">Total received</div><div style="' + F + 'font-size:28px;font-weight:700;color:#12345A">Rs ' + p.total.toFixed(2) + '</div></td></tr></table></td></tr>' +
    '<tr><td style="padding:8px 28px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' + rw('Received from', u.name) + rw('Firm', u.firm) + rw('GSTIN', u.gstin || 'Not provided') + rw('Mobile', u.mobile) + rw('E-mail', u.email) + rw('For', label + ', one report') + rw('Business', r.business) + rw('Proprietor', r.proprietor) + '</table></td></tr>' +
    '<tr><td style="padding:10px 28px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' + mn('Fee for one report', p.base) + mn('GST @ ' + p.gst_percent + '%', p.gst) + mn('Round off', p.round_off) + mn('Total received', p.total, true) + '</table></td></tr>' +
    '<tr><td style="padding:8px 28px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' + rw('Payment ID', payId) + rw('Order ID', orderId) + rw('Mode', mode) + rw('Received by', sellerName) + rw('Address', sellerAddr) + rw('GSTIN', sellerGstin) + '</table></td></tr>' +
    '<tr><td style="padding:18px 28px 24px"><div style="' + F + 'font-size:12px;line-height:1.6;color:#5a6b7d;border-top:1px solid #e3e9ef;padding-top:12px">This is a payment receipt generated by the software. It is not a GST tax invoice. The fee covers all downloads of this report, including after you edit its figures.</div></td></tr></table></td></tr></table></body></html>';
  mail_(u.email, 'Payment receipt ' + no + ' - ' + label, text, html);
  mail_(ownerEmail_(), label + ' payment received: ' + u.name + ' (Rs ' + p.total + ')', text, html);
}

function rptDownload_(b) {
  var row = g2bSessionRow_(b.token), email = row.email, r = rptFind_(b.id, email), kind = String(b.kind || '').toLowerCase();
  if (!r) throw err_('RP-REP-003', 'This report was not found in your account.');
  if (RPT_KINDS.indexOf(kind) < 0) throw err_('RP-DL-001', 'Unknown download type.');
  if (r.status !== 'PAID') { rptAudit_(email, 'download_denied', kind + ': report not paid, ' + r.report_id, b); throw err_('RP-PAY-010', 'Pay for this report to download it.'); }
  if (!dayCount_('dl:' + email, 300)) throw err_('RP-SEC-004', 'Too many downloads today. Please try again tomorrow or write to Techmin.');
  var n = Number(r.downloads || 0) + 1, now = new Date().toISOString();
  rptUpdate_(r.row, { downloads: n, last_download: now });
  g2bUpdate_(row.row, { last_activity: now });
  rptAudit_(email, 'report_download', kind + ' no. ' + n + ' of ' + r.report_id + ' (' + r.business + ')', b);
  var payload = JSON.stringify({ v: 1, k: 'dl', product: TP, email: email, report: r.report_id, kind: kind, n: n, exp: Date.now() + 600000, iat: Date.now() });
  return { downloads: n, last_download: now, pass: { payload: payload, sig: sign_(payload) } };
}
function rptEvents_(b) {
  var row = g2bSessionRow_(b.token), list = Array.isArray(b.events) ? b.events.slice(0, 50) : [], rows = [];
  if (!dayCount_('ev:' + row.email, Math.ceil(MAX_AUDIT_PER_DAY / 10))) return { stored: 0 };
  list.forEach(function (x) {
    var ev = String(x && x.e || '');
    if (RPT_EVENTS.indexOf(ev) < 0) return;
    var at = new Date(Number(x.t)); if (isNaN(at.getTime()) || Math.abs(at.getTime() - Date.now()) > 3 * 86400000) at = new Date();
    rows.push([at.toISOString(), row.email, ev, cleanDetail_(x.d), TP, String(b.ver || '').slice(0, 12), String(b.agent || '').slice(0, 140)]);
  });
  if (rows.length) { var sh = sheet_('Audit'); rows.forEach(function (r) { sh.appendRow(r); }); g2bUpdate_(row.row, { last_activity: new Date().toISOString() }); }
  return { stored: rows.length };
}
function rptMyAudit_(b) {
  var row = g2bSessionRow_(b.token), n = Math.min(300, Number(b.limit) || 100);
  var out = readAll_('Audit').filter(function (r) { return String(r.email) === row.email && r.source === TP; });
  return { rows: out.slice(-n).reverse().map(function (r) { return { time: r.time, event: r.event, detail: r.detail }; }), total: out.length };
}

function rptAdminList_(b) {
  var prods = Object.keys(TOOLS).filter(function (k) { return TOOLS[k].price; }), want = b.product && TOOLS[b.product] && TOOLS[b.product].price ? [b.product] : prods;
  var users = readAll_('Tool_Users').filter(function (u) { return want.indexOf(u.product) >= 0; }).map(function (u) { return { product: u.product, tool: TOOLS[u.product].label, email: u.email, status: u.status, name: u.name, firm: u.firm, gstin: u.gstin, mobile: u.mobile, role: u.role, created: u.created, verified: u.verified, last_login: u.last_login, last_activity: u.last_activity, logins: Number(u.logins || 0) }; });
  var reports = readAll_('Reports').filter(function (r) { return want.indexOf(r.product) >= 0; }).map(function (r) { var m = rptMeta_(r); m.product = r.product; m.tool = TOOLS[r.product].label; m.email = r.email; return m; });
  var pays = readAll_('RPayments').filter(function (p) { return want.indexOf(p.product) >= 0; });
  var rev = 0, dls = 0; pays.forEach(function (p) { rev += Number(p.total || 0); }); reports.forEach(function (r) { dls += r.downloads; });
  return { users: users, reports: reports, payments: pays, summary: { registered: users.length, active: users.filter(function (x) { return x.status === 'ACTIVE'; }).length, reports: reports.length, paid_reports: reports.filter(function (x) { return x.status === 'PAID'; }).length, downloads: dls, revenue: rev }, products: prods.map(function (k) { return { product: k, label: TOOLS[k].label, price: TOOLS[k].price }; }) };
}
function rptAdminAudit_(b) {
  var em = b.email ? cleanEmail_(b.email) : '', ev = String(b.event || ''), pr = String(b.product || ''), n = Math.min(3000, Number(b.limit) || 500);
  var rows = readAll_('Audit').filter(function (r) { return TOOLS[r.source] && TOOLS[r.source].price && (!pr || r.source === pr) && (!em || String(r.email) === em) && (!ev || r.event === ev); });
  return { rows: rows.slice(-n).reverse().map(function (r) { return { time: r.time, email: r.email, event: r.event, detail: r.detail, product: r.source, version: r.version, agent: r.agent }; }), total: rows.length };
}
/* Migration: bring users of the old registry into the new accounts. They become ACTIVE, so they can sign in at once with an e-mailed code.
   No e-mail is sent. Existing accounts are never changed. Called from the Techmin Console (the console holds the old list). */
function rptAdminImport_(b) {
  var prods = (b.products || []).filter(function (k) { return k === 'CMA_REPORT_MAKER' || k === 'PROJECT_REPORT_GENERATOR'; });
  var list = Array.isArray(b.users) ? b.users.slice(0, 2000) : [];
  if (!prods.length) throw err_('RP-IMP-001', 'Choose at least one tool to import into.');
  var res = { added: 0, skipped_existing: 0, skipped_invalid: 0, by_tool: {} };
  var now = new Date().toISOString();
  prods.forEach(function (k) {
    TP = k;
    var n = 0;
    list.forEach(function (u) {
      var email;
      try { email = cleanEmail_(u.email); } catch (e) { res.skipped_invalid++; return; }
      if (g2bFind_(email)) { res.skipped_existing++; return; }
      var mobile = String(u.mobile || '').replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '');
      if (!/^[6-9]\d{9}$/.test(mobile)) mobile = '';
      var name = String(u.name || '').replace(/\s+/g, ' ').trim().slice(0, 100) || email;
      var firm = String(u.organisation || u.firm || '').replace(/\s+/g, ' ').trim().slice(0, 120) || name;
      g2bAppend_({ email: email, status: 'ACTIVE', name: name, firm: firm, gstin: '', mobile: mobile, role: String(u.designation || u.role || '').slice(0, 40),
        created: String(u.registered_at || now), verified: now, logins: 0, last_activity: now, notes: 'Migrated from the old registry' });
      n++; res.added++;
    });
    res.by_tool[k] = n;
    rptAudit_('admin', 'users_imported', n + ' users from the old registry', b);
  });
  return res;
}
function rptAdminResend_(b) {
  var p = readAll_('RPayments').filter(function (x) { return String(x.receipt_no) === String(b.receipt_no); })[0];
  if (!p) throw err_('RP-PAY-020', 'No such receipt.');
  TP = p.product;
  var u = g2bFind_(String(p.email)), r = rptFind_(p.report_id, String(p.email));
  if (!u || !r) throw err_('RP-PAY-020', 'The user or report was not found.');
  var pr = { base: Number(p.base), gst_percent: GST_PERCENT, gst: Number(p.gst), round_off: Number(p.round_off), total: Number(p.total) };
  mail_(u.email, 'Payment receipt ' + p.receipt_no + ' - ' + TOOLS[TP].label + ' (copy)', 'Copy of your receipt ' + p.receipt_no + '. Total Rs ' + pr.total.toFixed(2) + ', payment ID ' + p.payment_id + ', business ' + r.business + '.\n\nTechmin Wealth Partners');
  return { sent: true };
}

// Counts sent by the GST Refund tool are kept in the GST Refund spreadsheet (same Google account).
// They are added to the Console totals here. Counts only: date, kind of action, number.
var GST_ACTIVITY_SHEET_ID = '12-uehqsQmoAJLbMrM7joacdaplHDf7_qiQlSFS8b9Lw';
function gstActivityRows_() {
  try {
    var sh = SpreadsheetApp.openById(GST_ACTIVITY_SHEET_ID).getSheetByName('Tool_Activity');
    if (!sh || sh.getLastRow() < 2) return [];
    var v = sh.getDataRange().getValues(), out = [];
    for (var i = 1; i < v.length; i++) out.push({ date: (v[i][0] instanceof Date ? Utilities.formatDate(v[i][0], 'Asia/Kolkata', 'yyyy-MM-dd') : String(v[i][0]).slice(0, 10)), product: 'GST Refund Preparer', email: v[i][2], category: v[i][3], count: v[i][4], updated: v[i][5] });
    return out;
  } catch (e) { return []; }
}

/* ------------------------------------------------------------------ monthly subscription for a tool (PF Compliance Manager): Rs 249 + GST 18% = Rs 294, through Razorpay
   - the price and the paid-until date are decided here, never in the page
   - complimentary (permanent, zero cost) accounts: the owner e-mail, any e-mail in script property COMP_EMAILS (comma separated) and any account the console marks complimentary
   - enforcement is OFF until script property SUB_ENFORCE contains the product (for example PF_ECR_CREATOR); until then the tool stays free and this only reports status
   - payment is prepaid for one month, is not auto-renewed, and is confirmed only after the Razorpay signature, payment status and amount are checked; a payment ID is used once */
SHEETS.Tool_Subs = ['product', 'email', 'comp', 'comp_note', 'paid_until', 'order_id', 'payment_id', 'updated', 'est_qty', 'order_qty'];
/* one row for every establishment of an account: its own paid-until date, so each establishment is paid, unpaid or expired on its own */
SHEETS.Tool_Est = ['product', 'email', 'est_id', 'name', 'paid_until', 'last_receipt', 'last_paid', 'last_payment_id', 'removed', 'first_seen', 'updated'];
/* one row for every establishment on every payment, for the console */
SHEETS.Tool_Est_Pay = ['receipt_no', 'date', 'email', 'est_id', 'est_name', 'period_from', 'period_to', 'base', 'payment_id'];
var SUB_MAXEST = 100;   // most establishments one account can have
/* the fee is Rs 249 (plus GST) for each establishment for one month. Only the establishment's id and name are sent to Techmin, never employee or payroll data */
function priceFromBase_(base, qty) {
  var gst = round2_(base * GST_PERCENT / 100), exact = base + gst, total = Math.round(exact);
  return { base: base, gst_percent: GST_PERCENT, gst: gst, round_off: round2_(total - exact), total: total, currency: 'INR', unit: 'month', per: 'establishment', unit_base: TOOLS[TP].sub, qty: qty, label: TOOLS[TP].label };
}
function subQty_(q) { return Math.max(1, Math.min(SUB_MAXEST, Math.floor(Number(q) || 1))); }
function estClean_(list) {
  var seen = {}, out = [];
  (Array.isArray(list) ? list : []).slice(0, SUB_MAXEST).forEach(function (x) {
    var id = String(x && x.id || '').trim(), name = String(x && x.name || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!/^[A-Za-z0-9_-]{4,40}$/.test(id) || seen[id]) return;
    seen[id] = 1; out.push({ id: id, name: name || id });
  });
  return out;
}
function estRows_(email) {
  return readAll_('Tool_Est').filter(function (r) { return String(r.product) === TP && String(r.email).toLowerCase() === email; });
}
function estUpsert_(email, id, patch) {
  var sh = sheet_('Tool_Est'), cols = SHEETS.Tool_Est, cur = estRows_(email).filter(function (r) { return String(r.est_id) === id; })[0];
  patch.updated = new Date().toISOString();
  if (!cur) { var rec = { product: TP, email: email, est_id: id, first_seen: patch.updated }; Object.keys(patch).forEach(function (k) { rec[k] = patch[k]; }); sh.appendRow(cols.map(function (k) { return rec[k] === undefined ? '' : rec[k]; })); return; }
  Object.keys(patch).forEach(function (k) { var c = cols.indexOf(k); if (c >= 0) sh.getRange(cur.row, c + 1).setValue(patch[k]); });
}
/* the account's list of establishments is kept the same as the tool's; one that is gone is marked removed (its payment history stays) */
function estSync_(email, list) {
  var have = estRows_(email), want = estClean_(list), ids = {};
  want.forEach(function (w) { ids[w.id] = 1; var r = have.filter(function (h) { return String(h.est_id) === w.id; })[0]; if (!r) estUpsert_(email, w.id, { name: w.name }); else if (String(r.name) !== w.name || String(r.removed) === 'YES') estUpsert_(email, w.id, { name: w.name, removed: '' }); });
  have.forEach(function (h) { if (!ids[String(h.est_id)] && String(h.removed) !== 'YES') estUpsert_(email, String(h.est_id), { removed: 'YES' }); });
}
function estList_(email, comp) {
  var legacy = subFind_(email), lu = legacy && legacy.paid_until ? String(legacy.paid_until) : '';
  var all = estRows_(email), tracked = all.some(function (r) { return !!r.last_paid; });   // legacy dates apply only to an account that has never paid per establishment
  return all.filter(function (r) { return String(r.removed) !== 'YES'; }).map(function (r) {
    var until = comp ? '' : (r.paid_until ? String(r.paid_until) : (lu && !tracked ? lu : ''));   // an account paid before establishments were tracked keeps its old paid-until date for them
    var paid = comp || (!!until && new Date(until).getTime() > Date.now());
    return { id: String(r.est_id), name: String(r.name), paid: paid, paid_until: until, comp: !!comp, ever_paid: !!until || !!r.last_paid };
  });
}
function subPrice_(qty) {
  var base = TOOLS[TP].sub;
  if (!base) throw err_('SB-SUB-000', 'This tool has no subscription.');
  var n = subQty_(qty);
  return priceFromBase_(base * n, n);
}
/* what a payment would be: a full month for every establishment (first payment or renewal), or, while a paid month is running, only the establishments added since, for the days left */
function subFind_(email) {
  var all = readAll_('Tool_Subs');
  for (var i = 0; i < all.length; i++) if (String(all[i].email).toLowerCase() === email && String(all[i].product) === TP) return all[i];
  return null;
}
function subUpsert_(email, patch) {
  var sh = sheet_('Tool_Subs'), cols = SHEETS.Tool_Subs, cur = subFind_(email);
  ['est_qty', 'order_qty'].forEach(function (h) { var c = cols.indexOf(h) + 1; if (c > 0 && !sh.getRange(1, c).getValue()) sh.getRange(1, c).setValue(h); });
  patch.updated = new Date().toISOString();
  if (!cur) { var rec = { product: TP, email: email }; Object.keys(patch).forEach(function (k) { rec[k] = patch[k]; }); sh.appendRow(cols.map(function (k) { return rec[k] === undefined ? '' : rec[k]; })); return; }
  Object.keys(patch).forEach(function (k) { var c = cols.indexOf(k); if (c >= 0) sh.getRange(cur.row, c + 1).setValue(patch[k]); });
}
var SUB_FREE = ['vinodnkunni@gmail.com', 'vinoddecpl@gmail.com'];   // permanent complimentary accounts
function subIsComp_(email) {
  email = String(email || '').toLowerCase();
  if (email === String(ownerEmail_()).toLowerCase() || SUB_FREE.indexOf(email) >= 0) return true;
  var list = prop_('COMP_EMAILS').toLowerCase().split(/[\s,;]+/);
  if (list.indexOf(email) >= 0) return true;
  var r = subFind_(email);
  return !!r && String(r.comp) === 'YES';
}
function subEnforceFrom_() { var v = prop_('SUB_ENFORCE_FROM') || '2026-12-20'; var d = new Date(v + 'T00:00:00+05:30'); return isNaN(d.getTime()) ? new Date('2026-12-20T00:00:00+05:30') : d; }
function subEnforced_() { var l = prop_('SUB_ENFORCE').toUpperCase().split(/[\s,;]+/); if (l.indexOf('OFF') >= 0) return false; if (l.indexOf(TP) >= 0) return true; return Date.now() >= subEnforceFrom_().getTime(); }
function subState_(email) {
  var comp = subIsComp_(email), ests = estList_(email, comp), r = subFind_(email), until = r && r.paid_until ? String(r.paid_until) : '';
  var latest = ests.reduce(function (m, e) { return e.paid_until && e.paid_until > m ? e.paid_until : m; }, '');
  if (latest) until = latest;
  var paidCount = ests.filter(function (e) { return e.paid; }).length, paid = ests.length ? paidCount > 0 : (!!until && new Date(until).getTime() > Date.now());
  return { active: comp || paid, comp: comp, paid: paid, paid_until: comp ? '' : until, enforced: subEnforced_(), enforce_from: Utilities.formatDate(subEnforceFrom_(), 'Asia/Kolkata', 'yyyy-MM-dd'), price: subPrice_(1), ests: ests, paid_count: comp ? ests.length : paidCount, unpaid_count: comp ? 0 : ests.length - paidCount, server_time: new Date().toISOString() };
}
function subEntitlement_(email, st) {
  if (!prop_('SIGN_PRIVATE_KEY')) return null;
  var payload = JSON.stringify({ v: 2, k: 'sub:' + TOOLS[TP].k, email: email, comp: st.comp, ests: st.ests.filter(function (e) { return e.paid; }).map(function (e) { return { id: e.id, until: st.comp ? 'permanent' : e.paid_until }; }), until: st.comp ? 'permanent' : st.paid_until, iat: Date.now() });
  return { payload: payload, sig: sign_(payload) };
}
function subStatus_(b) {
  var row = g2bSessionRow_(b.token);
  if (Array.isArray(b.ests)) estSync_(row.email, b.ests);
  var st = subState_(row.email);
  return { status: st, entitlement: st.active ? subEntitlement_(row.email, st) : null };
}
/* which establishments a payment covers, and what it costs: a full month for each, starting now (unpaid or expired) or when the paid month ends (renewal in the last 7 days) */
function subQuote_(b, row) {
  var st = subState_(row.email);
  if (st.comp) throw err_('SB-SUB-002', 'Your account has a complimentary subscription. No payment is needed.');
  if (Array.isArray(b.ests)) estSync_(row.email, b.ests), st = subState_(row.email);
  var want = {}, ids = [].concat(b.est_ids || []).map(String);
  ids.forEach(function (i) { want[i] = 1; });
  var lines = [], now = Date.now();
  st.ests.forEach(function (e) {
    if (!want[e.id]) return;
    var remain = e.paid ? new Date(e.paid_until).getTime() - now : 0;
    if (e.paid && remain > RENEW_WINDOW_DAYS * 86400000) throw err_('SB-SUB-003', '"' + e.name + '" is paid until ' + String(e.paid_until).slice(0, 10) + '. Renewal opens ' + RENEW_WINDOW_DAYS + ' days before that date.');
    var from = e.paid ? new Date(e.paid_until) : new Date(now);
    lines.push({ id: e.id, name: e.name, from: from.toISOString(), until: addMonths_(from, 1).toISOString() });
  });
  if (!lines.length) throw err_('SB-SUB-009', 'Choose at least one establishment to pay for.');
  return { ids: lines.map(function (l) { return l.id; }), lines: lines, qty: lines.length, price: subPrice_(lines.length) };
}
function subOrder_(b) {
  var row = g2bSessionRow_(b.token);
  var q = subQuote_(b, row), p = q.price, keyId = prop_('RAZORPAY_KEY_ID'), secret = prop_('RAZORPAY_KEY_SECRET');
  if (!keyId || !secret) throw err_('SB-SUB-001', 'Online payment is not set up yet. Please contact Techmin.');
  var receipt = TOOLS[TP].subcode + '-' + Utilities.getUuid().slice(0, 8).toUpperCase();
  var res = UrlFetchApp.fetch('https://api.razorpay.com/v1/orders', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Basic ' + Utilities.base64Encode(keyId + ':' + secret) },
    payload: JSON.stringify({ amount: p.total * 100, currency: 'INR', receipt: receipt, notes: { product: TP, email: row.email, kind: 'subscription', establishments: String(q.qty) } }) });
  var data = JSON.parse(res.getContentText() || '{}');
  if (res.getResponseCode() >= 300 || !data.id) { log_(row.email, 'sub_order_fail', String(res.getContentText()).slice(0, 150), b); throw err_('SB-SUB-004', 'The payment could not be started. Please try again in a few minutes.'); }
  subUpsert_(row.email, { order_id: data.id, order_qty: q.ids.join(',') });
  log_(row.email, 'sub_order', data.id + ', ' + q.qty + ' establishment(s), Rs ' + p.total, b);
  return { order_id: data.id, key_id: keyId, amount: p.total * 100, currency: 'INR', name: row.name, email: row.email, contact: row.mobile, price: p, quote: { qty: q.qty, ids: q.ids, names: q.lines.map(function (l) { return l.name; }) }, description: TOOLS[TP].label + ' subscription, 1 month for ' + q.qty + ' establishment' + (q.qty > 1 ? 's' : '') };
}
function subPayConfirm_(b) {
  var row = g2bSessionRow_(b.token), email = row.email, cur = subFind_(email);
  var orderId = String(b.order_id || ''), payId = String(b.payment_id || ''), sig = String(b.signature || '');
  if (paymentSeen_(payId)) return { status: subState_(email) };
  if (!cur || !orderId || !payId || !sig || orderId !== String(cur.order_id)) throw err_('SB-SUB-005', 'The payment details do not match. If money was deducted, write to Techmin with the payment ID.');
  var secret = prop_('RAZORPAY_KEY_SECRET'), ids = String(cur.order_qty || '').split(',').filter(String), p = priceFromBase_(TOOLS[TP].sub * Math.max(1, ids.length), Math.max(1, ids.length));
  if (hex_(Utilities.computeHmacSha256Signature(orderId + '|' + payId, secret)) !== sig) { log_(email, 'sub_sig_fail', payId, b); throw err_('SB-SUB-006', 'The payment could not be verified. If money was deducted, write to Techmin with the payment ID.'); }
  var method = '';
  try {
    var r = UrlFetchApp.fetch('https://api.razorpay.com/v1/payments/' + encodeURIComponent(payId), { muteHttpExceptions: true, headers: { Authorization: 'Basic ' + Utilities.base64Encode(prop_('RAZORPAY_KEY_ID') + ':' + secret) } });
    var pay = JSON.parse(r.getContentText() || '{}');
    if (pay.order_id && pay.order_id !== orderId) throw err_('SB-SUB-005', 'The payment details do not match. If money was deducted, write to Techmin with the payment ID.');
    if (pay.amount && Number(pay.amount) !== p.total * 100) throw err_('SB-SUB-007', 'The amount paid does not match the price. Please write to Techmin with the payment ID.');
    if (pay.status && pay.status !== 'captured' && pay.status !== 'authorized') throw err_('SB-SUB-008', 'The payment is not complete yet. If money was deducted, it will be confirmed shortly; otherwise try again.');
    method = pay.method || '';
  } catch (x) { if (x.code) throw x; }
  if (!ids.length) throw err_('SB-SUB-005', 'The payment details do not match. If money was deducted, write to Techmin with the payment ID.');
  return { status: subRecordPayment_(row, orderId, payId, method, 'razorpay', ids) };
}
function subReceiptNo_() {
  var props = PropertiesService.getScriptProperties(), key = 'RECEIPT_SEQ_' + TOOLS[TP].subcode, n = Number(props.getProperty(key) || '0') + 1;
  props.setProperty(key, String(n));
  var d = new Date(), y = d.getFullYear(), m = d.getMonth() + 1, fy = m >= 4 ? y : y - 1;
  return TOOLS[TP].subcode + '/' + fy + '-' + String((fy + 1) % 100).padStart(2, '0') + '/' + String(n).padStart(4, '0');
}
/* Techmin logo for the invoice PDF: fetched once from the website and kept in the cache */
function logoData_() {
  var c = CacheService.getScriptCache(), v = c.get('logo64');
  if (v) return v;
  try {
    var r = UrlFetchApp.fetch('https://tools.complypro.co.in/shared/techmin-logo.png', { muteHttpExceptions: true });
    if (r.getResponseCode() === 200) { v = 'data:image/png;base64,' + Utilities.base64Encode(r.getContent()); if (v.length < 90000) c.put('logo64', v, 21600); return v; }
  } catch (x) { /* the invoice is made without the logo */ }
  return '';
}
function subInvoiceHtml_(inv) {
  var p = inv.p, row = inv.row, g = String(row.gstin || '').toUpperCase(), intra = !g || g.slice(0, 2) === '32', half = round2_(p.gst / 2);
  var sellerName = prop_('SELLER_NAME') || 'Techmin HR Solutions (a brand of Techmin Wealth Partners)', sellerAddr = prop_('SELLER_ADDRESS') || '1/676D AK Building, Marampally, Aluva, Kerala 683105', sellerGstin = prop_('SELLER_GSTIN') || '32AEQPV4581H1ZZ';
  var money = function (n) { return 'Rs ' + Number(n).toFixed(2); }, logo = logoData_();
  var items = inv.lines.map(function (l, i) { return '<tr><td>' + (i + 1) + '</td><td>' + hx_(l.name) + '<br><small>' + hx_(TOOLS[TP].label) + ' subscription, 1 month</small></td><td>' + hx_(dmy_(new Date(l.from))) + ' to ' + hx_(dmy_(new Date(l.until))) + '</td><td style="text-align:right">' + money(p.unit_base) + '</td></tr>'; }).join('');
  var tax = intra ? '<tr><td colspan="3">CGST @' + (p.gst_percent / 2) + '%</td><td style="text-align:right">' + money(half) + '</td></tr><tr><td colspan="3">SGST @' + (p.gst_percent / 2) + '%</td><td style="text-align:right">' + money(round2_(p.gst - half)) + '</td></tr>' : '<tr><td colspan="3">IGST @' + p.gst_percent + '%</td><td style="text-align:right">' + money(p.gst) + '</td></tr>';
  return '<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#12212b}h1{font-size:18px;margin:0;color:#0a6670}table{border-collapse:collapse;width:100%}td,th{border:1px solid #9aa9b6;padding:5px 6px;vertical-align:top}th{background:#eef3f5;text-align:left}.nb td{border:0;padding:2px 0}small{color:#445}</style></head><body>' +
    '<table class="nb"><tr><td>' + (logo ? '<img src="' + logo + '" style="height:46px">' : '<b style="font-size:16px;color:#0a6670">TECHMIN WEALTH PARTNERS</b>') + '</td><td style="text-align:right"><h1>TAX INVOICE</h1>Invoice no.: <b>' + hx_(inv.no) + '</b><br>Date: ' + hx_(dmy_(inv.date)) + '</td></tr></table><hr style="border:0;border-top:2px solid #b07d2a;margin:8px 0">' +
    '<table class="nb"><tr><td style="width:50%"><b>Seller</b><br>' + hx_(sellerName) + '<br>' + hx_(sellerAddr) + '<br>GSTIN: ' + hx_(sellerGstin) + '<br>SAC: 997331</td><td><b>Buyer</b><br>' + hx_(row.firm || row.name || '') + (row.address ? '<br>' + hx_(row.address) : '') + '<br>' + (g ? 'GSTIN: ' + hx_(g) : 'Unregistered') + '<br>E-mail: ' + hx_(row.email || '') + '<br>Place of supply: ' + hx_(intra ? 'Kerala (32)' : g.slice(0, 2)) + '</td></tr></table><br>' +
    '<table><tr><th style="width:24px">#</th><th>Establishment and service</th><th>Service period</th><th style="text-align:right">Taxable value</th></tr>' + items +
    '<tr><td colspan="3"><b>Taxable value</b></td><td style="text-align:right"><b>' + money(p.base) + '</b></td></tr>' + tax + '<tr><td colspan="3">Round off</td><td style="text-align:right">' + money(p.round_off) + '</td></tr><tr><td colspan="3"><b>Invoice total</b></td><td style="text-align:right"><b>' + money(p.total) + '</b></td></tr></table>' +
    '<p>Payment ID: ' + hx_(inv.payId) + '. Reverse charge: No.</p><p><small>This is a computer-generated invoice and needs no signature. The subscription is prepaid for the period shown and does not renew automatically. The Terms and the Refund policy apply. Questions: info@techmincsc.in</small></p></body></html>';
}
function subInvoicePdf_(inv) {
  return Utilities.newBlob(subInvoiceHtml_(inv), 'text/html', 'invoice.html').getAs('application/pdf').setName('Invoice-' + String(inv.no).replace(/[^A-Za-z0-9]+/g, '-') + '.pdf');
}
/* the user's own receipts, with the establishments on each, for the Billing page */
function subReceiptLines_(email, no) {
  return readAll_('Tool_Est_Pay').filter(function (r) { return String(r.receipt_no) === no && String(r.email).toLowerCase() === email; }).map(function (r) { return { id: String(r.est_id), name: String(r.est_name), from: String(r.period_from).slice(0, 10), until: String(r.period_to).slice(0, 10) }; });
}
/* ---- public blog feed for the tool home page (Blogger JSON feed, cached 1 h) ---- */
function blogList_(b) {
  var cache = CacheService.getScriptCache(), hit = cache.get('blog_list_v3');
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  var out = { posts: [] };
  try {
    var r = UrlFetchApp.fetch('https://www.complypro.co.in/feeds/posts/default?alt=json&max-results=6', { muteHttpExceptions: true, followRedirects: true });
    if (r.getResponseCode() === 200) {
      var j = JSON.parse(r.getContentText()), en = (j.feed && j.feed.entry) || [];
      out.posts = en.slice(0, 6).map(function (x) {
        var link = '', i, ls = x.link || [];
        for (i = 0; i < ls.length; i++) if (ls[i].rel === 'alternate') link = ls[i].href;
        var txt = String((x.content && x.content.$t) || (x.summary && x.summary.$t) || '').replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&amp;|&#\d+;/g, ' ').replace(/\s+/g, ' ').trim(); if (txt.indexOf('}') >= 0) txt = txt.slice(txt.lastIndexOf('}') + 1).trim();
        var d = String((x.published && x.published.$t) || '').slice(0, 10);
        return { title: String((x.title && x.title.$t) || '').slice(0, 140), url: link, date: d, summary: txt.slice(0, 140) };
      }).filter(function (p) { return p.title && /^https:\/\/www\.complypro\.co\.in\//.test(p.url); });
    }
  } catch (e) { log_('', 'blog_list_error', String(e).slice(0, 120)); }
  if (out.posts.length) cache.put('blog_list_v3', JSON.stringify(out), 3600);
  return out;
}

function subBilling_(b) {
  var row = g2bSessionRow_(b.token), email = row.email;
  var list = readAll_('Payments').filter(function (r) { return String(r.email).toLowerCase() === email && String(r.receipt_no).indexOf(TOOLS[TP].subcode + '/') === 0; }).slice(-100).reverse().map(function (r) {
    return { receipt_no: String(r.receipt_no), date: String(r.date), base: Number(r.base) || 0, gst: Number(r.gst) || 0, round_off: Number(r.round_off) || 0, total: Number(r.total) || 0, payment_id: String(r.payment_id), method: String(r.method || ''), establishments: subReceiptLines_(email, String(r.receipt_no)) };
  });
  return { receipts: list, state: subState_(email) };
}
function subInvoicePdfRoute_(b) {
  var row = g2bSessionRow_(b.token), email = row.email, no = String(b.receipt_no || '').trim();
  var pay = readAll_('Payments').filter(function (r) { return String(r.receipt_no) === no && String(r.email).toLowerCase() === email; })[0];
  if (!pay) throw err_('SB-SUB-013', 'That receipt was not found for your account.');
  var lines = subReceiptLines_(email, no).map(function (l) { return { name: l.name, from: l.from + 'T00:00:00+05:30', until: l.until + 'T00:00:00+05:30' }; });
  if (!lines.length) lines = [{ name: String(pay.name || ''), from: String(pay.period_from), until: String(pay.period_to) }];
  var p = priceFromBase_(Number(pay.base) || 0, lines.length); p.unit_base = lines.length ? round2_((Number(pay.base) || 0) / lines.length) : TOOLS[TP].sub; p.gst = Number(pay.gst) || p.gst; p.round_off = Number(pay.round_off) || 0; p.total = Number(pay.total) || p.total;
  var blob = subInvoicePdf_({ no: no, date: new Date(pay.date), row: { name: row.name, firm: pay.name || row.firm, address: row.address, gstin: pay.gstin || row.gstin, email: email }, p: p, payId: String(pay.payment_id), lines: lines });
  return { filename: blob.getName(), base64: Utilities.base64Encode(blob.getBytes()), mime: 'application/pdf' };
}
function subRecordPayment_(row, orderId, payId, method, via, ids) {
  var email = row.email, now = new Date(), st = subState_(email), byId = {};
  st.ests.forEach(function (e) { byId[e.id] = e; });
  var lines = [];
  ids.forEach(function (id) {
    var e = byId[id]; if (!e) return;
    var from = e.paid && e.paid_until ? new Date(e.paid_until) : now;
    lines.push({ id: id, name: e.name, from: from, until: addMonths_(from, 1) });
  });
  if (!lines.length) throw err_('SB-SUB-009', 'Choose at least one establishment to pay for.');
  var n = lines.length, p = priceFromBase_(TOOLS[TP].sub * n, n), no = subReceiptNo_(), last = lines.reduce(function (m, l) { return l.until > m ? l.until : m; }, lines[0].until);
  lines.forEach(function (l) {
    estUpsert_(email, l.id, { paid_until: l.until.toISOString(), last_receipt: no, last_paid: now.toISOString(), last_payment_id: payId });
    sheet_('Tool_Est_Pay').appendRow([no, now.toISOString(), email, l.id, l.name, l.from.toISOString().slice(0, 10), l.until.toISOString().slice(0, 10), TOOLS[TP].sub, payId]);
  });
  var cur = subFind_(email), curU = cur && cur.paid_until ? new Date(cur.paid_until) : null;
  subUpsert_(email, { paid_until: (curU && curU > last ? curU : last).toISOString(), payment_id: payId, order_id: orderId, est_qty: n });
  sheet_('Payments').appendRow([no, now.toISOString(), email, row.firm || row.name, row.gstin || '', orderId, payId, p.base, p.gst, p.round_off, p.total, method || via, 'PAID', lines[0].from.toISOString().slice(0, 10), last.toISOString().slice(0, 10)]);
  log_(email, 'sub_payment', payId + ', Rs ' + p.total + ', ' + lines.map(function (l) { return l.name; }).join(' / ').slice(0, 100), null, via === 'razorpay' ? undefined : 'admin');
  var list = lines.map(function (l) { return '  - ' + l.name + ': ' + dmy_(l.from) + ' to ' + dmy_(l.until) + ', Rs ' + TOOLS[TP].sub.toFixed(2); }).join('\n');
  var unpaid = subState_(email).ests.filter(function (e) { return !e.paid; });
  var text = 'PAYMENT RECEIPT\n' + Array(61).join('-') + '\nReceipt no.: ' + no + '\nDate: ' + dmy_(now) + '\nReceived from: ' + (row.firm || row.name) + (row.gstin ? ' (GSTIN ' + row.gstin + ')' : '') + '\nE-mail: ' + email +
    '\nFor: ' + TOOLS[TP].label + ', monthly subscription for ' + n + ' establishment' + (n > 1 ? 's' : '') + ' at Rs ' + p.unit_base + ' each:\n' + list + '\n  Subscription fee: Rs ' + p.base.toFixed(2) + '\n  GST @' + p.gst_percent + '%: Rs ' + p.gst.toFixed(2) + '\n  Round off: Rs ' + p.round_off.toFixed(2) + '\n  Total received: Rs ' + p.total.toFixed(2) +
    '\nPayment ID: ' + payId + '\nReceived by: ' + (prop_('SELLER_NAME') || 'Techmin HR Solutions (a brand of Techmin Wealth Partners)') + ' (GSTIN ' + (prop_('SELLER_GSTIN') || '32AEQPV4581H1ZZ') + ')\n' +
    (unpaid.length ? 'Establishments still unpaid (locked until paid): ' + unpaid.map(function (e) { return e.name; }).join(', ') + '\n' : '') +
    'This receipt is generated by the software; a GST tax invoice follows in a separate e-mail. The subscription is prepaid, does not renew automatically and is covered by the Terms and the Refund policy.\n';
  var html = '<pre style="font-family:Consolas,monospace;font-size:13px">' + hx_(text) + '</pre>';
  mail_(email, 'Payment receipt ' + no, text, html);
  try { var inv = subInvoiceText_(no, row, p, payId, now, lines), att = []; try { att = [subInvoicePdf_({ no: no, date: now, row: { name: row.name, firm: row.firm, address: row.address, gstin: row.gstin, email: email }, p: p, payId: payId, lines: lines })]; } catch (pe) { log_(email, 'invoice_pdf_error', String(pe && pe.message || pe).slice(0, 120), null, 'system'); } mail_(email, 'Tax invoice ' + no, inv + (att.length ? '\nThe invoice is attached as a PDF.\n' : ''), '<pre style="font-family:Consolas,monospace;font-size:13px">' + hx_(inv) + '</pre>', att); } catch (ie) { log_(email, 'invoice_error', String(ie && ie.message || ie).slice(0, 120), null, 'system'); }
  mail_(ownerEmail_(), TOOLS[TP].label + ' subscription received: ' + (row.firm || row.name) + ' (Rs ' + p.total + ', ' + lines.map(function (l) { return l.name; }).join(', ') + ')', text, html);
  return subState_(email);
}
function subAdminList_(b) {
  var estAll = readAll_('Tool_Est').filter(function (r) { return String(r.product) === TP; }), now = Date.now();
  var subs = readAll_('Tool_Subs').filter(function (r) { return String(r.product) === TP; }).map(function (r) {
    var em = String(r.email).toLowerCase(), comp = String(r.comp) === 'YES';
    var ests = estAll.filter(function (e) { return String(e.email).toLowerCase() === em; }).map(function (e) { var u = e.paid_until ? String(e.paid_until) : ''; return { id: e.est_id, name: e.name, removed: String(e.removed) === 'YES', status: comp ? 'COMPLIMENTARY' : (!u ? 'UNPAID' : (new Date(u).getTime() > now ? 'PAID' : 'EXPIRED')), paid_until: u, last_receipt: e.last_receipt, last_paid: e.last_paid }; });
    var u = g2bFind_(em) || {};
    return { email: r.email, user_name: String(u.name || ''), comp: comp, comp_note: r.comp_note, paid_until: r.paid_until, establishments: ests, updated: r.updated };
  });
  var pays = readAll_('Payments').filter(function (r) { return String(r.receipt_no).indexOf(TOOLS[TP].subcode + '/') === 0; }).slice(-300).reverse();
  var estPays = readAll_('Tool_Est_Pay').slice(-2000).reverse();
  var active = subs.filter(function (r) { return r.comp || r.establishments.some(function (e) { return e.status === 'PAID'; }) || (r.paid_until && new Date(r.paid_until).getTime() > now); }).length;
  return { price: subPrice_(), enforced: subEnforced_(), owner_comp: ownerEmail_(), subscriptions: subs, payments: pays, establishment_payments: estPays, summary: { subscribers: subs.length, active: active }, dashboard: subDashboard_() };
}
function subAdminComp_(b) {
  var email = cleanEmail_(b.email), on = b.comp === true || b.comp === 'YES';
  if (!email) throw err_('SB-SUB-010', 'Enter a valid e-mail.');
  subUpsert_(email, { comp: on ? 'YES' : '', comp_note: String(b.note || '').slice(0, 120) });
  log_(email, 'admin_sub_comp', (on ? 'granted' : 'removed') + ' complimentary subscription: ' + String(b.note || '').slice(0, 80), null, 'admin');
  return { email: email, comp: subIsComp_(email) };
}
function subAdminAddMonth_(b) {
  var email = cleanEmail_(b.email), row = g2bFind_(email), ref = String(b.reference || '').trim().slice(0, 60);
  if (!row) throw err_('SB-SUB-011', 'No such account for this tool.');
  if (!ref) throw err_('SB-SUB-012', 'Enter the payment reference (UTR / receipt).');
  var ids = [].concat(b.est_ids || []).map(String).filter(String);
  if (!ids.length) ids = subState_(email).ests.filter(function (e) { return !e.paid; }).map(function (e) { return e.id; });
  var cur = subFind_(email);
  return { status: subRecordPayment_(row, cur ? cur.order_id || 'MANUAL' : 'MANUAL', 'MANUAL-' + ref, 'manual', 'manual', ids) };
}

/* ---------------------------------------------------------------- GST tax invoice e-mail and renewal reminders (PF ECR File Creator subscription) */
function subInvoiceText_(no, row, p, payId, now, lines) {
  var sellerName = prop_('SELLER_NAME') || 'Techmin HR Solutions (a brand of Techmin Wealth Partners)', sellerAddr = prop_('SELLER_ADDRESS') || '1/676D AK Building, Marampally, Aluva, Kerala 683105', sellerGstin = prop_('SELLER_GSTIN') || '32AEQPV4581H1ZZ';
  var g = String(row.gstin || '').toUpperCase(), intra = !g || g.slice(0, 2) === '32', half = round2_(p.gst / 2);
  var tax = intra ? '  CGST @' + (p.gst_percent / 2) + '%: Rs ' + half.toFixed(2) + '\n  SGST @' + (p.gst_percent / 2) + '%: Rs ' + round2_(p.gst - half).toFixed(2) : '  IGST @' + p.gst_percent + '%: Rs ' + p.gst.toFixed(2);
  var items = lines.map(function (l, i) { return '  ' + (i + 1) + '. ' + l.name + ' - ' + TOOLS[TP].label + ' subscription, service period ' + dmy_(l.from) + ' to ' + dmy_(l.until) + ': Rs ' + TOOLS[TP].sub.toFixed(2); }).join('\n');
  return 'TAX INVOICE\n' + Array(61).join('-') + '\nInvoice no.: ' + no + '\nDate: ' + dmy_(now) + '\nSeller: ' + sellerName + ', ' + sellerAddr + ' (GSTIN ' + sellerGstin + ')\nBuyer: ' + (row.firm || row.name) + (row.address ? ', ' + row.address : '') + (g ? ' (GSTIN ' + g + ')' : ' (unregistered)') +
    '\nPlace of supply: ' + (intra ? 'Kerala (32)' : g.slice(0, 2)) + '\nDescription (one line for each establishment, Rs ' + p.unit_base + ' a month each):\n' + items + '\nSAC: 997331\n  Taxable value: Rs ' + p.base.toFixed(2) + '\n' + tax + '\n  Round off: Rs ' + p.round_off.toFixed(2) + '\n  Invoice total: Rs ' + p.total.toFixed(2) +
    '\nPayment ID: ' + payId + '\nReverse charge: No\nThis is a computer-generated invoice. The subscription is prepaid for the period shown and does not renew automatically. Terms and the Refund policy apply.\n';
}
function subReminders_() {
  var prev = TP; TP = 'PF_ECR_CREATOR';
  try {
    var props = PropertiesService.getScriptProperties(), now = Date.now(), by = {};
    readAll_('Tool_Est').forEach(function (r) {
      if (String(r.product) !== TP || String(r.removed) === 'YES' || !r.paid_until) return;
      var em = String(r.email).toLowerCase(); if (subIsComp_(em)) return;
      var left = (new Date(r.paid_until).getTime() - now) / 86400000; if (left > 7) return;
      var d = String(r.paid_until).slice(0, 10), stage = left > 0 ? 'soon' : 'ended', key = 'SUBREM_' + em + '_' + r.est_id;
      if (props.getProperty(key) === d + ':' + stage) return;
      (by[em] = by[em] || []).push({ key: key, tag: d + ':' + stage, text: r.name + ' (' + (left > 0 ? 'ends on ' : 'ended on ') + d + ')' });
    });
    Object.keys(by).forEach(function (em) {
      var p = subPrice_(), row = g2bFind_(em) || {};
      mail_(em, 'Your ' + TOOLS[TP].label + ' subscription needs renewal',
        'Hello ' + (row.name || '') + ',\n\nThese establishments need a renewal; an establishment that is not renewed is locked:\n' + by[em].map(function (x) { return '  - ' + x.text; }).join('\n') + '\n\nSign in at https://tools.complypro.co.in/pf-ecr-creator/ and renew them on the Subscription tab. The fee is Rs ' + p.base + ' + GST for each establishment for one month (Rs ' + p.total + ' including GST each). Payment is through Razorpay; it does not renew automatically. Your data stays in your browser.\n\nTechmin HR Solutions\n');
      by[em].forEach(function (x) { props.setProperty(x.key, x.tag); });
      log_(em, 'sub_reminder', by[em].length + ' establishment(s)', null, 'system');
    });
  } finally { TP = prev; }
}
function subDashboard_() {
  var subs = readAll_('Tool_Subs').filter(function (r) { return String(r.product) === TP; }), now = Date.now(), c = { complimentary: 0, paid_active: 0, expiring_7d: 0, expired: 0, unpaid: 0, establishments: 0 };
  var comp = {}; subs.forEach(function (r) { if (String(r.comp) === 'YES') { c.complimentary++; comp[String(r.email).toLowerCase()] = 1; } });
  readAll_('Tool_Est').forEach(function (r) {
    if (String(r.product) !== TP || String(r.removed) === 'YES' || comp[String(r.email).toLowerCase()]) return;
    c.establishments++;
    if (!r.paid_until) { c.unpaid++; return; }
    var t = new Date(r.paid_until).getTime();
    if (t > now) { c.paid_active++; if (t - now <= 7 * 86400000) c.expiring_7d++; } else c.expired++;
  });
  var pays = readAll_('Payments').filter(function (r) { return String(r.receipt_no).indexOf(TOOLS[TP].subcode + '/') === 0; }), ym = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM'), tot = 0, mon = 0, monN = 0;
  pays.forEach(function (r) { var a = Number(r.total) || 0; tot += a; if (Utilities.formatDate(new Date(r.date), 'Asia/Kolkata', 'yyyy-MM') === ym) { mon += a; monN++; } });
  var tk = readAll_('Tool_Tickets').filter(function (r) { return String(r.product) === TP; });
  c.revenue_total = round2_(tot); c.revenue_month = round2_(mon); c.payments_month = monN; c.payments_total = pays.length;
  c.tickets_total = tk.length; c.tickets_open = tk.filter(function (r) { return String(r.status || 'OPEN').toUpperCase() === 'OPEN'; }).length;
  return c;
}
/* ---------------------------------------------------------------- support tickets (with the user's audit log) */
SHEETS.Tool_Tickets = ['ticket_id', 'created', 'product', 'email', 'name', 'firm', 'category', 'subject', 'message', 'audit_lines', 'audit', 'version', 'status'];
var TICKET_CATS = ['Question', 'Problem', 'Payment', 'Suggestion', 'Other'];
function ticketCreate_(b) {
  var row = g2bSessionRow_(b.token), email = row.email, sh = sheet_('Tool_Tickets');
  var cat = String(b.category || ''), subj = String(b.subject || '').replace(/\s+/g, ' ').trim(), msg = String(b.message || '').trim();
  if (TICKET_CATS.indexOf(cat) < 0) throw err_('SUP-E001', 'Choose what the ticket is about.');
  if (subj.length < 3 || subj.length > 120) throw err_('SUP-E002', 'Write a short subject (3 to 120 characters).');
  if (msg.length < 10 || msg.length > 4000) throw err_('SUP-E003', 'Describe the problem in 10 to 4,000 characters.');
  var rows = sh.getDataRange().getValues(), since = Date.now() - 3600000, n = 0;
  for (var i = 1; i < rows.length; i++) if (String(rows[i][3]).toLowerCase() === email && new Date(rows[i][1]).getTime() > since) n++;
  if (n >= 5) throw err_('SUP-E004', 'Five tickets were sent in the last hour. Please wait before sending another.');
  var au = Array.isArray(b.audit) ? b.audit.slice(-200).map(function (x) { return String(x).replace(/[\r\n]+/g, ' ').slice(0, 200); }) : [], auText = au.join('\n').slice(0, 40000);
  var u = g2bFind_(email) || {}, id = 'TKT-' + TOOLS[TP].subcode + '-' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMdd') + '-' + ('000' + rows.length).slice(-4);
  sh.appendRow([id, new Date().toISOString(), TP, email, u.name || '', u.firm || '', cat, subj, msg, au.length, auText, String(b.version || '').slice(0, 20), 'OPEN']);
  log_(email, 'ticket', id + ' ' + cat, null, undefined);
  var text = 'Ticket ' + id + '\nTool: ' + TOOLS[TP].label + ' ' + String(b.version || '') + '\nFrom: ' + (u.name || '') + ' <' + email + '>, ' + (u.firm || '') + '\nAbout: ' + cat + '\nSubject: ' + subj + '\n\n' + msg + '\n\nAudit log sent with the ticket (' + au.length + ' lines):\n' + auText.slice(0, 20000);
  mail_(ownerEmail_(), '[' + id + '] ' + subj, text, '<pre style="font-family:Consolas,monospace;font-size:13px">' + hx_(text) + '</pre>');
  if (String(ownerEmail_()).toLowerCase() !== 'vinodnkunni@gmail.com') { try { mail_('vinodnkunni@gmail.com', '[' + id + '] ' + subj, text, '<pre style="font-family:Consolas,monospace;font-size:13px">' + hx_(text) + '</pre>'); } catch (e) {} }
  var ack = 'Your ticket ' + id + ' was received.\nSubject: ' + subj + '\nWe will reply to this e-mail address. The audit log of your actions (' + au.length + ' lines, with no payroll figures) was attached to the ticket to help us.\n\nTechmin HR Solutions';
  try { mail_(email, 'Ticket ' + id + ' received', ack, '<pre style="font-family:Consolas,monospace;font-size:13px">' + hx_(ack) + '</pre>'); } catch (x) { /* the ticket is saved even if the acknowledgement fails */ }
  return { ticket_id: id };
}
function ticketAdminList_() {
  var rows = readAll_('Tool_Tickets').filter(function (r) { return String(r.product) === TP; }).slice(-200).reverse();
  return { tickets: rows };
}
