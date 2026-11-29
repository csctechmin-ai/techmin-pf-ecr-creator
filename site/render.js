/**
 * VLE360 4.0.0 — public centre page (https://tools.complypro.co.in/<slug>), shared by the Cloudflare Pages function
 * (functions/[slug].js, which renders it on the server with link-preview tags) and the browser fallback (site.js on
 * the 404 page). Everything typed by the centre is escaped. Only the approved, published copy reaches this code.
 */
export const REGISTRY = 'https://script.google.com/macros/s/AKfycbxLt8l01NtC3f4CvYQz9vNnfNLXAf0rOIJuHeVq6cvk1AjaaWVfNSB3fILENEsUQJQ/exec';
export const BASE = 'https://tools.complypro.co.in/';
export const THEMES = { teal: '#087E8B', navy: '#12345A', maroon: '#8A1C3B', green: '#1E7B45', purple: '#5B3A8C', orange: '#B5530F' };
export const RESERVED = ['404', 'about', 'admin', 'api', 'app', 'assets', 'c', 'ca-office-manager', 'cma-report-maker', 'complypro', 'contact', 'epfo-member-generator', 'esic-mc-creator', 'free-tools', 'fs-studio', 'functions', 'govt-tax-calculator', 'gst-refund', 'gstr2b-reco', 'gstr7-utility', 'help', 'home', 'index', 'lib', 'login', 'msme-tools', 'partnership-deed-maker', 'payroll-manager', 'payroll-planner', 'pf-ecr-creator', 'privacy', 'project-report', 'robots', 'site', 'sitemap', 'static', 'techmin', 'terms', 'tools', 'vle', 'vle360', 'vlebook', 'www'];
export const isSlug = (s) => /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(s) && !s.includes('--') && !RESERVED.includes(s);

export const L = {
  en: { call: 'Call', whatsapp: 'WhatsApp', email: 'Email', map: 'Map', about: 'About the centre', hours: 'Working hours', address: 'Address', services: 'Services', search: 'Search services', appt: 'Request an appointment', enq: 'Send an enquiry', track: 'Check complaint status', name: 'Your name', mobile: 'Mobile number', service: 'Service', date: 'Date', time: 'Time', message: 'Message', question: 'Your question', send: 'Send', check: 'Check', cno: 'Complaint number', consent: 'I agree that my name, mobile number and message are sent to this centre. They pass through Techmin\'s server and are deleted there when the centre collects them (at most 30 days).', apptNote: 'This is a request. The centre will call or WhatsApp you to confirm the time.', sent: 'Sent. Reference', notSent: 'Not sent', sending: 'Sending…', status: 'Status', updated: 'last updated', footer: 'This page is published by the centre using VLE360 (Techmin Wealth Partners). It is not a Government website. Charges shown are set by the centre.', notFound: 'There is no published centre website at this address.', any: 'Any / not sure', charge: 'Charge' },
  ml: { call: 'വിളിക്കുക', whatsapp: 'വാട്ട്സ്ആപ്പ്', email: 'ഇമെയിൽ', map: 'മാപ്പ്', about: 'കേന്ദ്രത്തെക്കുറിച്ച്', hours: 'പ്രവർത്തന സമയം', address: 'വിലാസം', services: 'സേവനങ്ങൾ', search: 'സേവനം തിരയുക', appt: 'അപ്പോയിന്റ്മെന്റ് അഭ്യർത്ഥിക്കുക', enq: 'അന്വേഷണം അയയ്ക്കുക', track: 'പരാതിയുടെ സ്ഥിതി അറിയുക', name: 'നിങ്ങളുടെ പേര്', mobile: 'മൊബൈൽ നമ്പർ', service: 'സേവനം', date: 'തീയതി', time: 'സമയം', message: 'സന്ദേശം', question: 'നിങ്ങളുടെ ചോദ്യം', send: 'അയയ്ക്കുക', check: 'പരിശോധിക്കുക', cno: 'പരാതി നമ്പർ', consent: 'എന്റെ പേര്, മൊബൈൽ നമ്പർ, സന്ദേശം ഈ കേന്ദ്രത്തിലേക്ക് അയയ്ക്കുന്നതിന് ഞാൻ സമ്മതിക്കുന്നു. ഇവ Techmin-ന്റെ സെർവറിലൂടെ കടന്നുപോകുന്നു; കേന്ദ്രം സ്വീകരിക്കുമ്പോൾ (പരമാവധി 30 ദിവസം) അവിടെ നിന്ന് നീക്കം ചെയ്യും.', apptNote: 'ഇത് ഒരു അഭ്യർത്ഥനയാണ്. സമയം ഉറപ്പിക്കാൻ കേന്ദ്രം നിങ്ങളെ വിളിക്കുകയോ വാട്ട്സ്ആപ്പ് ചെയ്യുകയോ ചെയ്യും.', sent: 'അയച്ചു. റഫറൻസ്', notSent: 'അയച്ചില്ല', sending: 'അയയ്ക്കുന്നു…', status: 'സ്ഥിതി', updated: 'അവസാനം പുതുക്കിയത്', footer: 'ഈ പേജ് കേന്ദ്രം VLE360 (Techmin Wealth Partners) ഉപയോഗിച്ച് പ്രസിദ്ധീകരിച്ചതാണ്. ഇത് സർക്കാർ വെബ്സൈറ്റ് അല്ല. കാണിക്കുന്ന നിരക്കുകൾ കേന്ദ്രം നിശ്ചയിച്ചതാണ്.', notFound: 'ഈ വിലാസത്തിൽ പ്രസിദ്ധീകരിച്ച കേന്ദ്ര വെബ്സൈറ്റ് ഇല്ല.', any: 'ഏതെങ്കിലും / ഉറപ്പില്ല', charge: 'നിരക്ക്' },
  hi: { call: 'कॉल करें', whatsapp: 'व्हाट्सऐप', email: 'ईमेल', map: 'नक्शा', about: 'केंद्र के बारे में', hours: 'कार्य समय', address: 'पता', services: 'सेवाएँ', search: 'सेवा खोजें', appt: 'अपॉइंटमेंट का अनुरोध', enq: 'पूछताछ भेजें', track: 'शिकायत की स्थिति देखें', name: 'आपका नाम', mobile: 'मोबाइल नंबर', service: 'सेवा', date: 'तारीख', time: 'समय', message: 'संदेश', question: 'आपका प्रश्न', send: 'भेजें', check: 'देखें', cno: 'शिकायत संख्या', consent: 'मैं सहमत हूँ कि मेरा नाम, मोबाइल नंबर और संदेश इस केंद्र को भेजा जाए। ये Techmin के सर्वर से होकर जाते हैं और केंद्र द्वारा प्राप्त करने पर (अधिकतम 30 दिन) वहाँ से हटा दिए जाते हैं।', apptNote: 'यह एक अनुरोध है। समय पक्का करने के लिए केंद्र आपको कॉल या व्हाट्सऐप करेगा।', sent: 'भेज दिया। संदर्भ', notSent: 'नहीं भेजा गया', sending: 'भेजा जा रहा है…', status: 'स्थिति', updated: 'अंतिम अपडेट', footer: 'यह पेज केंद्र ने VLE360 (Techmin Wealth Partners) से प्रकाशित किया है। यह सरकारी वेबसाइट नहीं है। दिखाए गए शुल्क केंद्र द्वारा तय हैं।', notFound: 'इस पते पर कोई प्रकाशित केंद्र वेबसाइट नहीं है।', any: 'कोई भी / पक्का नहीं', charge: 'शुल्क' }
};

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
const safeImg = (s) => (/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(String(s || '')) ? s : '');
const safeMap = (s) => (/^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps|g\.page|(www\.)?openstreetmap\.org)(\/|\?|$)/i.test(String(s || '')) ? s : '');
const digits = (s) => String(s || '').replace(/\D/g, '').slice(-10);

export const CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src https://script.google.com https://script.googleusercontent.com; form-action 'none'; base-uri 'none'; frame-ancestors 'none'";

/** <head> extras: title, description, canonical, link-preview tags and LocalBusiness data. */
export function headHtml(d) {
  const p = d.profile || {};
  const url = BASE + d.slug;
  const place = [p.district, p.state].filter(Boolean).join(', ');
  const title = `${p.centreName}${place ? ` — ${place}` : ''}`;
  const desc = (p.tagline || p.about || `Services at ${p.centreName}`).slice(0, 180) + (place ? ` · ${place}` : '');
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: p.centreName,
    url,
    description: p.tagline || '',
    ...(p.mobile ? { telephone: '+91' + digits(p.mobile) } : {}),
    ...(p.email ? { email: p.email } : {}),
    address: { '@type': 'PostalAddress', streetAddress: p.address || '', addressLocality: p.district || '', addressRegion: p.state || '', postalCode: p.pincode || '', addressCountry: 'IN' },
    ...(p.hours ? { openingHours: p.hours } : {}),
    ...(p.services?.length ? { makesOffer: p.services.slice(0, 30).map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name } })) } : {})
  };
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${BASE}og-home.png"><meta name="twitter:card" content="summary">
<meta name="theme-color" content="${THEMES[p.theme] || THEMES.teal}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
}

/** The page body. data-slug is read by site.js for the forms. */
export function bodyHtml(d) {
  const p = d.profile || {};
  const t = L[p.lang] || L.en;
  const c = THEMES[p.theme] || THEMES.teal;
  const logo = safeImg(d.logo);
  const photo = safeImg(d.photo);
  const map = safeMap(p.mapUrl);
  const wa = digits(p.whatsapp);
  const tel = digits(p.mobile);
  const cats = new Map();
  (p.services || []).forEach((s) => {
    const k = s.category || '';
    if (!cats.has(k)) cats.set(k, []);
    cats.get(k).push(s);
  });
  const svcOpts = (p.services || []).map((s) => `<option>${esc(s.name)}</option>`).join('');
  const consent = `<label class="cb"><input type="checkbox" name="consent" required> ${esc(t.consent)}</label><input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">`;
  return `<div id="vle-site" data-slug="${esc(d.slug)}" style="--c:${c}">
<header class="hero"><div class="wrap">${logo ? `<img class="logo" src="${logo}" alt="${esc(p.centreName)} logo" width="72" height="72">` : ''}<div><h1>${esc(p.centreName)}</h1>${p.tagline ? `<p>${esc(p.tagline)}</p>` : ''}</div></div>
<nav class="wrap acts">${tel ? `<a class="btn" href="tel:+91${tel}">📞 ${esc(t.call)}</a>` : ''}${wa ? `<a class="btn" href="https://wa.me/91${wa}" target="_blank" rel="noopener">💬 ${esc(t.whatsapp)}</a>` : ''}${p.email ? `<a class="btn" href="mailto:${esc(p.email)}">✉ ${esc(t.email)}</a>` : ''}${map ? `<a class="btn" href="${esc(map)}" target="_blank" rel="noopener">📍 ${esc(t.map)}</a>` : ''}</nav></header>
<main class="wrap">
<section class="card about">${photo ? `<img class="photo" src="${photo}" alt="${esc(p.vleName || p.centreName)}" width="110" height="110">` : ''}
${p.about ? `<h2>${esc(t.about)}</h2><p class="pre">${esc(p.about)}</p>` : ''}${p.vleName ? `<p><b>${esc(p.vleName)}</b></p>` : ''}
<div class="grid"><div><h3>${esc(t.address)}</h3><p class="pre">${esc(p.address)}${[p.district, p.state, p.pincode].filter(Boolean).length ? `\n${esc([p.district, p.state, p.pincode].filter(Boolean).join(', '))}` : ''}</p></div>${p.hours ? `<div><h3>${esc(t.hours)}</h3><p class="pre">${esc(p.hours)}</p></div>` : ''}</div></section>
${(p.services || []).length ? `<section class="card"><h2>${esc(t.services)}</h2><input type="search" id="svc-q" placeholder="${esc(t.search)}" aria-label="${esc(t.search)}">
${[...cats.entries()].map(([k, list]) => `<div class="cat">${k ? `<h3>${esc(k)}</h3>` : ''}<ul class="svc">${list.map((s) => `<li data-n="${esc(String(s.name).toLowerCase())}"><b>${esc(s.name)}</b>${s.charge ? `<span class="chg">${esc(s.charge)}</span>` : ''}${s.description ? `<small>${esc(s.description)}</small>` : ''}</li>`).join('')}</ul></div>`).join('')}</section>` : ''}
${p.allowAppointments ? `<section class="card"><h2>${esc(t.appt)}</h2><p class="note">${esc(t.apptNote)}</p><form data-kind="APPOINTMENT" novalidate>
<label>${esc(t.name)}<input name="name" maxlength="80" required autocomplete="name"></label><label>${esc(t.mobile)}<input name="mobile" type="tel" inputmode="numeric" maxlength="14" required autocomplete="tel"></label>
<label>${esc(t.service)}<select name="service"><option value="">${esc(t.any)}</option>${svcOpts}</select></label><div class="row"><label>${esc(t.date)}<input name="date" type="date" required></label><label>${esc(t.time)}<input name="time" type="time" step="900" required></label></div>
<label>${esc(t.message)}<textarea name="message" maxlength="800" rows="2"></textarea></label>${consent}<button type="submit" class="btn">${esc(t.send)}</button><div class="out" role="status" aria-live="polite"></div></form></section>` : ''}
${p.allowEnquiries ? `<section class="card"><h2>${esc(t.enq)}</h2><form data-kind="ENQUIRY" novalidate>
<label>${esc(t.name)}<input name="name" maxlength="80" required autocomplete="name"></label><label>${esc(t.mobile)}<input name="mobile" type="tel" inputmode="numeric" maxlength="14" required autocomplete="tel"></label>
<label>${esc(t.service)}<select name="service"><option value="">${esc(t.any)}</option>${svcOpts}</select></label><label>${esc(t.question)}<textarea name="message" maxlength="800" rows="3" required></textarea></label>${consent}<button type="submit" class="btn">${esc(t.send)}</button><div class="out" role="status" aria-live="polite"></div></form></section>` : ''}
${p.allowTrack ? `<section class="card"><h2>${esc(t.track)}</h2><form data-kind="TRACK" novalidate><div class="row"><label>${esc(t.cno)}<input name="complaint_no" maxlength="40" required placeholder="CMP-202611-00001"></label><label>${esc(t.mobile)}<input name="mobile" type="tel" inputmode="numeric" maxlength="14" required></label></div><button type="submit" class="btn">${esc(t.check)}</button><div class="out" role="status" aria-live="polite"></div></form></section>` : ''}
</main><footer class="wrap"><p>${esc(t.footer)}</p>${p.updated ? `<p>${esc(t.updated)}: ${esc(String(p.updated).split('-').reverse().join('-'))}</p>` : ''}</footer>
<script type="application/json" id="vle-site-lang">${JSON.stringify({ sent: t.sent, notSent: t.notSent, sending: t.sending, status: t.status, updated: t.updated }).replace(/</g, '\\u003c')}</script></div>`;
}

export function notFoundBody(lang = 'en') {
  const t = L[lang] || L.en;
  return `<div class="wrap" style="padding:60px 16px;text-align:center"><h1>${esc(t.notFound)}</h1><p><a href="${BASE}">tools.complypro.co.in</a></p></div>`;
}

export function fullPage(d) {
  return `<!DOCTYPE html><html lang="${esc(d.profile?.lang || 'en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin-when-cross-origin">
${headHtml(d)}<link rel="icon" href="/vlebook/icons/favicon-32.png"><link rel="stylesheet" href="/site/site.css"></head><body>${bodyHtml(d)}<script type="module" src="/site/site.js"></script></body></html>`;
}
