/**
 * VLE360 4.12.0 — Event gate page on the centre's mini website: https://tools.complypro.co.in/<slug>/gate
 * The organiser's gate staff open it with the gate link (#g=<gate code>) and the 6-digit PIN from the centre, then
 * scan each pass (the phone's camera app opens the pass link #p=<code> here), use the camera button (where the
 * browser can read QR codes), or search by name / pass number, and let each guest in.
 * Every check goes to Techmin's registry, so all gate phones share the entries. Without internet no pass can be
 * checked (the page says so); nothing is let in by guess.
 * The pass QR is checked on this phone with the centre's public key before it is sent, so an altered pass is refused.
 */
import { REGISTRY, esc } from './render.js';

const S = {
  en: { title: 'Event gate', code: 'Gate code', pin: 'Gate PIN (6 digits)', open: 'Open the gate', openNote: 'Only for the organiser’s gate staff. The centre gave you the gate link and the PIN.', search: 'Scan, or type a name or pass number', camera: 'Scan with the camera', stop: 'Stop camera', letIn: 'Let in', entered: 'entered', notYet: 'not yet', passes: 'passes', last: 'Last entries', none: 'No entries yet.', refresh: 'Updated', lock: 'Close on this phone', in: 'LET IN', already: 'ALREADY ENTERED', cancelled: 'CANCELLED PASS — do not let in', notFound: 'NO SUCH PASS', fake: 'FAKE OR ALTERED PASS', other: 'NOT A PASS OF THIS CENTRE', notToday: 'NOT FOR TODAY', otherEvent: 'PASS FOR ANOTHER EVENT', wrongPin: 'The PIN is not correct.', offline: 'No internet — this pass cannot be checked now. Try again when the phone is online.', enteredAt: 'Entered at', by: 'gate', undo: 'Undo this entry', undone: 'Entry undone.', scanned: 'Event pass', staffOnly: 'Gate staff: open your gate link first (from the centre), then scan again.', guestNote: 'This pass will be checked at the gate.', sessionEnd: 'The gate session ended. Type the PIN again.', search2: 'Type at least 2 letters', noMatch: 'No pass matches.', camNo: 'This phone’s browser cannot read QR codes here. Scan with the phone’s camera app, or search by name / number.', cameraApp: 'Tip: scan passes with the phone’s own camera app — each pass opens this page and is checked at once.' },
  ml: { title: 'ഇവന്റ് ഗേറ്റ്', code: 'ഗേറ്റ് കോഡ്', pin: 'ഗേറ്റ് PIN (6 അക്കം)', open: 'ഗേറ്റ് തുറക്കുക', openNote: 'സംഘാടകരുടെ ഗേറ്റ് ജീവനക്കാർക്ക് മാത്രം. ഗേറ്റ് ലിങ്കും PIN-ഉം കേന്ദ്രം നൽകിയിട്ടുണ്ട്.', search: 'സ്കാൻ ചെയ്യുക, അല്ലെങ്കിൽ പേരോ പാസ് നമ്പറോ ടൈപ്പ് ചെയ്യുക', camera: 'ക്യാമറ കൊണ്ട് സ്കാൻ ചെയ്യുക', stop: 'ക്യാമറ നിർത്തുക', letIn: 'കടത്തിവിടുക', entered: 'കയറിയവർ', notYet: 'ഇനിയും കയറാത്തവർ', passes: 'പാസുകൾ', last: 'അവസാന പ്രവേശനങ്ങൾ', none: 'ഇതുവരെ പ്രവേശനങ്ങളില്ല.', refresh: 'പുതുക്കിയത്', lock: 'ഈ ഫോണിൽ അടയ്ക്കുക', in: 'കടത്തിവിടുക', already: 'ഇതിനകം കയറി', cancelled: 'റദ്ദാക്കിയ പാസ് — കടത്തിവിടരുത്', notFound: 'ഈ നമ്പറിൽ പാസ് ഇല്ല', fake: 'വ്യാജമോ മാറ്റം വരുത്തിയതോ ആയ പാസ്', other: 'ഈ കേന്ദ്രത്തിന്റെ പാസ് അല്ല', notToday: 'ഇന്നത്തേക്കുള്ളതല്ല', otherEvent: 'മറ്റൊരു ഇവന്റിന്റെ പാസ്', wrongPin: 'PIN ശരിയല്ല.', offline: 'ഇന്റർനെറ്റ് ഇല്ല — ഈ പാസ് ഇപ്പോൾ പരിശോധിക്കാനാവില്ല. ഫോൺ ഓൺലൈനാകുമ്പോൾ വീണ്ടും ശ്രമിക്കുക.', enteredAt: 'കയറിയ സമയം', by: 'ഗേറ്റ്', undo: 'ഈ പ്രവേശനം പിൻവലിക്കുക', undone: 'പ്രവേശനം പിൻവലിച്ചു.', scanned: 'ഇവന്റ് പാസ്', staffOnly: 'ഗേറ്റ് ജീവനക്കാർ: ആദ്യം കേന്ദ്രം നൽകിയ ഗേറ്റ് ലിങ്ക് തുറക്കുക, പിന്നെ വീണ്ടും സ്കാൻ ചെയ്യുക.', guestNote: 'ഈ പാസ് ഗേറ്റിൽ പരിശോധിക്കും.', sessionEnd: 'ഗേറ്റ് സെഷൻ അവസാനിച്ചു. PIN വീണ്ടും നൽകുക.', search2: 'കുറഞ്ഞത് 2 അക്ഷരങ്ങൾ ടൈപ്പ് ചെയ്യുക', noMatch: 'പൊരുത്തമുള്ള പാസ് ഇല്ല.', camNo: 'ഈ ഫോണിലെ ബ്രൗസറിന് ഇവിടെ QR കോഡ് വായിക്കാനാവില്ല. ഫോണിന്റെ ക്യാമറ ആപ്പ് ഉപയോഗിച്ച് സ്കാൻ ചെയ്യുക, അല്ലെങ്കിൽ പേര് / നമ്പർ തിരയുക.', cameraApp: 'സൂചന: ഫോണിന്റെ സ്വന്തം ക്യാമറ ആപ്പ് ഉപയോഗിച്ച് പാസുകൾ സ്കാൻ ചെയ്യുക — ഓരോ പാസും ഈ പേജ് തുറന്ന് ഉടനെ പരിശോധിക്കും.' },
  hi: { title: 'इवेंट गेट', code: 'गेट कोड', pin: 'गेट PIN (6 अंक)', open: 'गेट खोलें', openNote: 'केवल आयोजक के गेट कर्मचारियों के लिए। गेट लिंक और PIN केंद्र ने दिया है।', search: 'स्कैन करें, या नाम या पास नंबर लिखें', camera: 'कैमरे से स्कैन करें', stop: 'कैमरा बंद करें', letIn: 'अंदर जाने दें', entered: 'अंदर गए', notYet: 'अभी नहीं', passes: 'पास', last: 'हाल के प्रवेश', none: 'अभी कोई प्रवेश नहीं।', refresh: 'अपडेट', lock: 'इस फ़ोन पर बंद करें', in: 'अंदर जाने दें', already: 'पहले ही अंदर जा चुका', cancelled: 'रद्द पास — अंदर न जाने दें', notFound: 'ऐसा कोई पास नहीं', fake: 'नकली या बदला हुआ पास', other: 'इस केंद्र का पास नहीं', notToday: 'आज के लिए नहीं', otherEvent: 'दूसरे इवेंट का पास', wrongPin: 'PIN सही नहीं है।', offline: 'इंटरनेट नहीं — यह पास अभी जाँचा नहीं जा सकता। फ़ोन ऑनलाइन होने पर फिर कोशिश करें।', enteredAt: 'अंदर जाने का समय', by: 'गेट', undo: 'यह प्रवेश वापस लें', undone: 'प्रवेश वापस लिया गया।', scanned: 'इवेंट पास', staffOnly: 'गेट कर्मचारी: पहले केंद्र से मिला गेट लिंक खोलें, फिर दोबारा स्कैन करें।', guestNote: 'यह पास गेट पर जाँचा जाएगा।', sessionEnd: 'गेट सत्र समाप्त हुआ। PIN फिर से लिखें।', search2: 'कम से कम 2 अक्षर लिखें', noMatch: 'कोई पास नहीं मिला।', camNo: 'इस फ़ोन का ब्राउज़र यहाँ QR कोड नहीं पढ़ सकता। फ़ोन के कैमरा ऐप से स्कैन करें, या नाम / नंबर खोजें।', cameraApp: 'सुझाव: फ़ोन के अपने कैमरा ऐप से पास स्कैन करें — हर पास यह पेज खोलता है और तुरंत जाँचा जाता है।' }
};

const root = document.getElementById('vle-gate');
const slug = root?.dataset.slug || '';
const T = S[root?.dataset.lang] || S.en;
const STORE = 'vle360-gate';
const enc = new TextEncoder();

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORE) || '{}') || {};
  } catch (_) {
    return {};
  }
}
function save(all) {
  try {
    localStorage.setItem(STORE, JSON.stringify(all));
  } catch (_) {}
}
function device() {
  let d = '';
  try {
    d = localStorage.getItem('vle360-gate-device') || '';
    if (!d) {
      d = 'PH-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      localStorage.setItem('vle360-gate-device', d);
    }
  } catch (_) {
    d = 'PH-TEMP';
  }
  return d;
}
async function registry(action, payload) {
  const r = await fetch(REGISTRY, { method: 'POST', body: JSON.stringify({ action, slug, ...payload }), redirect: 'follow' });
  const j = await r.json();
  if (!j.ok) {
    const e = new Error(j.error?.message || 'Please try again.');
    e.code = j.error?.code;
    throw e;
  }
  return j.data;
}

// ---------------------------------------------------------------- pass codes (same format as VLE360's idcode.js)
function b64u(s) {
  const t = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(t + '='.repeat((4 - (t.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
export function passFrom(text) {
  let t = String(text || '').trim();
  const h = t.indexOf('#p=');
  if (h >= 0) {
    try {
      t = decodeURIComponent(t.slice(h + 3));
    } catch (_) {
      return null;
    }
  }
  const p = t.split('|');
  if (p.length !== 11 || p[0] !== 'EP1') return null;
  const [, kid, passNo, name, event, date, endDate, venue, passType, , sig] = p;
  return { kid, passNo, name, event, date, endDate, venue, passType, sig, body: p.slice(0, 10).join('|') };
}
async function verify(d, keys) {
  const k = (keys || []).find((x) => x.kid === d.kid);
  if (!k) return 'UNKNOWN_KEY';
  try {
    const pub = await crypto.subtle.importKey('raw', b64u(k.pub), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    return (await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, b64u(d.sig), enc.encode(d.body))) ? 'OK' : 'BAD';
  } catch (_) {
    return 'BAD';
  }
}

// ---------------------------------------------------------------- state
let all = load();
let gid = '';
let sess = null;
let verdict = '';
let timer = 0;
let cam = null;
const dmy = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('-') : '');
const hhmm = (at) => String(at || '').slice(11, 16);
const clock = (ms) => {
  const d = new Date(ms || Date.now());
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const live = () => sess && sess.token && sess.exp > Date.now();
function keep() {
  if (sess) all[gid] = sess;
  save(all);
}

function readHash() {
  const h = location.hash.slice(1);
  if (!h) return {};
  history.replaceState(null, '', location.pathname);
  if (h.startsWith('g=')) return { g: h.slice(2).toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 12) };
  if (h.startsWith('p=')) return { p: location.href.split('#')[0] + '#' + h };
  return {};
}

// ---------------------------------------------------------------- screens
function pinForm(code = '', note = '') {
  stopCam();
  root.innerHTML = `<section class="gate-card"><h1>${esc(T.title)}</h1><p class="note">${esc(T.openNote)}</p>
    ${note ? `<p class="gate-msg bad" role="alert">${esc(note)}</p>` : ''}
    <form id="g-form" novalidate><label>${esc(T.code)}<input id="g-code" name="code" maxlength="12" autocomplete="off" autocapitalize="characters" value="${esc(code)}" required></label>
    <label>${esc(T.pin)}<input id="g-pin" name="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" required></label>
    <button class="btn" type="submit">${esc(T.open)}</button><div class="out" role="status" aria-live="polite"></div></form></section>`;
  const f = root.querySelector('#g-form');
  root.querySelector(code ? '#g-pin' : '#g-code').focus();
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const code2 = f.code.value.toUpperCase().replace(/[^0-9A-Z]/g, '');
    const pin = f.pin.value.trim();
    const out = f.querySelector('.out');
    out.textContent = '…';
    try {
      const d = await registry('vle.pub_gate_open', { gate_id: code2, pin });
      gid = d.gate.gate_id;
      sess = { token: d.token, exp: Date.now() + (d.expires_in - 120) * 1000, gate: d.gate, passes: d.passes, entries: d.entries, updated: '', at: Date.now() };
      keep();
      paint();
      if (pendingPass) {
        const p = pendingPass;
        pendingPass = null;
        checkQr(p);
      }
    } catch (er) {
      out.textContent = er.code === 'PIN' ? T.wrongPin : er.message === 'Failed to fetch' ? T.offline : er.message;
    }
  });
}

function counts() {
  const inNos = new Set((sess.entries || []).map((x) => x.no));
  const active = (sess.passes || []).filter((p) => !p.cancelled);
  const ent = active.filter((p) => inNos.has(p.no)).length;
  return { ent, not: active.length - ent, total: active.length, inNos };
}

function paint() {
  const g = sess.gate;
  const c = counts();
  root.innerHTML = `<section class="gate-card">
    <div class="gate-head"><div><h1>${esc(g.event)}</h1><p class="note">${esc([dmy(g.date) + (g.end_date ? ' – ' + dmy(g.end_date) : ''), g.time, g.venue].filter(Boolean).join(' · '))}</p></div>
    <button class="btn ghost sm" id="g-lock" type="button">${esc(T.lock)}</button></div>
    <div class="gate-stats"><div><b id="g-in">${c.ent}</b><span>${esc(T.entered)}</span></div><div><b>${c.not}</b><span>${esc(T.notYet)}</span></div><div><b>${c.total}</b><span>${esc(T.passes)}</span></div></div>
    <div id="g-verdict" aria-live="assertive">${verdict}</div>
    <label class="gate-q">${esc(T.search)}<input id="g-q" autocomplete="off" spellcheck="false" enterkeyhint="go"></label>
    <div class="gate-actions">${'BarcodeDetector' in window ? `<button class="btn" id="g-cam" type="button">${esc(T.camera)}</button>` : ''}</div>
    <video id="g-video" playsinline muted hidden></video>
    <ul id="g-results" class="gate-results"></ul>
    <p class="note">${esc('BarcodeDetector' in window ? T.cameraApp : T.camNo)}</p>
    <h2>${esc(T.last)}</h2><ul class="gate-last">${(sess.entries || []).slice(-10).reverse().map((x) => `<li><b>${esc(hhmm(x.at))}</b> ${esc(x.name)} <code>${esc(x.no)}</code>${x.type ? ` · ${esc(x.type)}` : ''}</li>`).join('') || `<li>${esc(T.none)}</li>`}</ul>
    <p class="note">${esc(T.refresh)} ${esc(clock(sess.at))}</p></section>`;
  const q = root.querySelector('#g-q');
  q.addEventListener('input', () => results(q.value));
  q.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const v = q.value.trim();
    q.value = '';
    results('');
    if (v.includes('|') || v.includes('#p=')) return checkQr(v);
    const no = v.toUpperCase().replace(/\s+/g, '');
    if (/^[A-Z0-9]{1,8}-\d{4,6}$/.test(no)) return checkIn(no, 'TYPED');
    results(v);
  });
  root.querySelector('#g-lock').addEventListener('click', () => {
    delete all[gid];
    save(all);
    sess = null;
    verdict = '';
    pinForm(gid);
  });
  root.querySelector('#g-cam')?.addEventListener('click', startCam);
  root.querySelector('#g-undo')?.addEventListener('click', undo);
  clearTimeout(timer);
  timer = setTimeout(refresh, 20000);
}

function results(v) {
  const box = root.querySelector('#g-results');
  const t = String(v || '').trim().toLowerCase();
  if (!t) return (box.innerHTML = '');
  if (t.length < 2) return (box.innerHTML = `<li class="note">${esc(T.search2)}</li>`);
  const inNos = counts().inNos;
  const hits = (sess.passes || []).filter((p) => p.name.toLowerCase().includes(t) || p.no.toLowerCase().includes(t) || (p.lines || []).some((l) => l.toLowerCase().includes(t))).slice(0, 20);
  box.innerHTML =
    hits.map((p) => `<li><div><b>${esc(p.name)}</b> <code>${esc(p.no)}</code>${p.type ? ` · ${esc(p.type)}` : ''}${(p.lines || []).length ? `<br><small>${esc(p.lines.join(' · '))}</small>` : ''}</div>${p.cancelled ? `<span class="tag bad">${esc(T.cancelled)}</span>` : inNos.has(p.no) && sess.gate.entry !== 'MANY' ? `<span class="tag">${esc(T.already)}</span>` : `<button class="btn sm" type="button" data-no="${esc(p.no)}">${esc(T.letIn)}</button>`}</li>`).join('') || `<li class="note">${esc(T.noMatch)}</li>`;
  box.querySelectorAll('[data-no]').forEach((b) => b.addEventListener('click', () => checkIn(b.dataset.no, 'SEARCH')));
}

function show(kind, head, p, extra = '', undoId = '') {
  verdict = `<div class="gate-verdict ${kind}" role="alert"><strong>${esc(head)}</strong>${p ? `<div class="gv-name">${esc(p.name || '')}</div><div class="gv-meta">${esc([p.no || p.passNo, p.type || p.passType].filter(Boolean).join(' · '))}${(p.lines || []).length ? `<br>${esc(p.lines.join(' · '))}` : ''}</div>` : ''}${extra ? `<p>${extra}</p>` : ''}${undoId ? `<button class="btn ghost sm" id="g-undo" data-id="${esc(undoId)}" type="button">${esc(T.undo)}</button>` : ''}</div>`;
  beep(kind === 'good');
  if (sess) paint();
  else root.insertAdjacentHTML('afterbegin', verdict);
}
function beep(ok) {
  try {
    const a = new (window.AudioContext || window.webkitAudioContext)();
    const o = a.createOscillator();
    const g = a.createGain();
    o.frequency.value = ok ? 880 : 220;
    g.gain.value = 0.08;
    o.connect(g).connect(a.destination);
    o.start();
    o.stop(a.currentTime + (ok ? 0.15 : 0.45));
    if (navigator.vibrate) navigator.vibrate(ok ? 80 : [120, 80, 120]);
  } catch (_) {}
}

async function checkQr(text) {
  const d = passFrom(text);
  if (!d) return show('bad', T.notFound, null);
  const v = await verify(d, sess.gate.keys);
  if (v === 'UNKNOWN_KEY') return show('bad', T.other, { name: d.name, no: d.passNo, type: d.passType });
  if (v !== 'OK') return show('bad', T.fake, { name: d.name, no: d.passNo, type: d.passType });
  if (d.date !== sess.gate.date) return show('bad', T.otherEvent, { name: d.name, no: d.passNo, type: d.passType }, esc(`${d.event} · ${dmy(d.date)}`));
  return checkIn(d.passNo, 'QR', d.name);
}

async function checkIn(no, method, qrName) {
  try {
    const r = await registry('vle.pub_gate_in', { gate_id: gid, token: sess.token, pass_no: no, device: device(), method, ...(qrName != null ? { qr_name: qrName } : {}) });
    if (r.entry) sess.entries = [...(sess.entries || []), r.entry];
    sess.at = Date.now();
    keep();
    const p = r.pass || { no };
    if (r.verdict === 'IN') return show('good', T.in, p, r.previous?.length ? esc(`${T.enteredAt}: ${r.previous.map((x) => hhmm(x.at)).join(', ')}`) : '', r.entry.id);
    if (r.verdict === 'ALREADY') return show('bad', T.already, p, esc(`${T.enteredAt} ${hhmm(r.previous[0].at)} (${dmy(r.previous[0].day)}) · ${T.by} ${r.previous[0].device || ''}`));
    if (r.verdict === 'CANCELLED') return show('bad', T.cancelled, p);
    if (r.verdict === 'FAKE') return show('bad', T.fake, p);
    if (r.verdict === 'NOT_TODAY') return show('bad', T.notToday, p, esc(`${dmy(r.date)}${r.end_date ? ' – ' + dmy(r.end_date) : ''}`));
    return show('bad', T.notFound, { no });
  } catch (er) {
    if (er.code === 'AUTH' || er.code === 'NOT_FOUND') {
      delete all[gid];
      save(all);
      sess = null;
      return pinForm(gid, T.sessionEnd);
    }
    return show('warn', er.message === 'Failed to fetch' ? T.offline : er.message, { no });
  }
}

async function undo(e) {
  try {
    await registry('vle.pub_gate_undo', { gate_id: gid, token: sess.token, entry_id: e.target.dataset.id, device: device() });
    sess.entries = (sess.entries || []).filter((x) => x.id !== e.target.dataset.id);
    keep();
    verdict = `<div class="gate-verdict warn"><strong>${esc(T.undone)}</strong></div>`;
    paint();
  } catch (er) {
    show('warn', er.message, null);
  }
}

async function refresh() {
  if (!live()) return;
  try {
    const last = (sess.entries || []).reduce((m, x) => (x.at > m ? x.at : m), '');
    const r = await registry('vle.pub_gate_state', { gate_id: gid, token: sess.token, since: last, updated: sess.updated });
    const have = new Set((sess.entries || []).map((x) => x.id));
    sess.entries = [...(sess.entries || []), ...r.entries.filter((x) => !have.has(x.id))];
    if (r.passes) sess.passes = r.passes;
    if (r.gate) sess.gate = r.gate;
    sess.updated = r.updated;
    sess.at = Date.now();
    keep();
    if (!document.activeElement || document.activeElement.id !== 'g-q' || !document.activeElement.value) paint();
    else timer = setTimeout(refresh, 20000);
  } catch (er) {
    if (er.code === 'AUTH' || er.code === 'NOT_FOUND') return pinForm(gid, T.sessionEnd);
    timer = setTimeout(refresh, 20000);
  }
}

async function startCam() {
  const v = root.querySelector('#g-video');
  const btn = root.querySelector('#g-cam');
  if (cam) return stopCam();
  try {
    const det = new window.BarcodeDetector({ formats: ['qr_code'] });
    cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    v.hidden = false;
    v.srcObject = cam;
    await v.play().catch(() => {});
    btn.textContent = T.stop;
    let lastText = '';
    const tick = async () => {
      if (!cam || !v.isConnected) return;
      const f = await det.detect(v).catch(() => []);
      const txt = f[0]?.rawValue || '';
      if (txt && txt !== lastText) {
        lastText = txt;
        await checkQr(txt);
        setTimeout(() => (lastText = ''), 2500);
        return startCamAgain();
      }
      setTimeout(tick, 200);
    };
    tick();
  } catch (_) {
    stopCam();
    show('warn', T.camNo, null);
  }
}
function startCamAgain() {
  // the page was redrawn with the verdict: start the camera again on the new video element
  const s = cam;
  cam = null;
  s?.getTracks().forEach((t) => t.stop());
  setTimeout(startCam, 300);
}
function stopCam() {
  cam?.getTracks().forEach((t) => t.stop());
  cam = null;
}

// ---------------------------------------------------------------- start
let pendingPass = null;
function start() {
  if (!root) return;
  const h = readHash();
  if (h.g) gid = h.g;
  else {
    const mine = Object.entries(all).filter(([, s]) => s && s.exp > Date.now() && s.gate);
    mine.sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
    if (mine[0]) gid = mine[0][0];
  }
  // drop ended sessions
  for (const [k, s] of Object.entries(all)) if (!s || s.exp <= Date.now()) delete all[k];
  save(all);
  sess = gid ? all[gid] || null : null;
  if (h.p) {
    const d = passFrom(h.p);
    if (!sess) {
      pendingPass = h.p;
      root.innerHTML = `<section class="gate-card"><h1>${esc(T.scanned)}</h1>${d ? `<div class="gate-verdict info"><div class="gv-name">${esc(d.name)}</div><div class="gv-meta">${esc([d.passNo, d.passType].filter(Boolean).join(' · '))}<br>${esc([d.event, dmy(d.date), d.venue].filter(Boolean).join(' · '))}</div></div>` : ''}<p>${esc(T.guestNote)}</p><p class="note">${esc(T.staffOnly)}</p></section><div id="g-pinbox"></div>`;
      return;
    }
    paint();
    return checkQr(h.p);
  }
  if (sess) return paint();
  pinForm(gid);
}
window.addEventListener('hashchange', () => {
  const h = readHash();
  if (h.p && sess) checkQr(h.p);
  else if (h.g) {
    gid = h.g;
    sess = all[gid] || null;
    sess ? paint() : pinForm(gid);
  }
});
start();
