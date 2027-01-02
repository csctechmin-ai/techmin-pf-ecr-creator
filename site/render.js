/**
 * VLE360 4.0.0 (design 4.0.1) — public centre page (https://tools.complypro.co.in/<slug>), shared by the Cloudflare Pages function
 * (functions/[slug].js, which renders it on the server with link-preview tags) and the browser fallback (site.js on
 * the 404 page). Everything typed by the centre is escaped. Only the approved, published copy reaches this code.
 */
export const REGISTRY = 'https://script.google.com/macros/s/AKfycbxLt8l01NtC3f4CvYQz9vNnfNLXAf0rOIJuHeVq6cvk1AjaaWVfNSB3fILENEsUQJQ/exec';
export const BASE = 'https://tools.complypro.co.in/';
export const THEMES = { teal: '#087E8B', navy: '#12345A', maroon: '#8A1C3B', green: '#1E7B45', purple: '#5B3A8C', orange: '#B5530F' };
export const RESERVED = ['404', 'about', 'admin', 'api', 'app', 'assets', 'c', 'ca-office-manager', 'cma-report-maker', 'complypro', 'contact', 'epfo-member-generator', 'esic-mc-creator', 'free-tools', 'fs-studio', 'functions', 'govt-tax-calculator', 'gst-refund', 'gstr2b-reco', 'gstr7-utility', 'help', 'home', 'index', 'lib', 'login', 'msme-tools', 'partnership-deed-maker', 'payroll-manager', 'payroll-planner', 'pf-ecr-creator', 'privacy', 'project-report', 'robots', 'site', 'sitemap', 'static', 'techmin', 'terms', 'tools', 'vle', 'vle360', 'vlebook', 'www'];
export const isSlug = (s) => /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(s) && !s.includes('--') && !RESERVED.includes(s);

export const L = {
  en: { call: 'Call', whatsapp: 'WhatsApp', email: 'Email', map: 'Map', about: 'About the centre', hours: 'Working hours', address: 'Address', services: 'Services', search: 'Search services', appt: 'Request an appointment', enq: 'Send an enquiry', track: 'Check complaint status', apps: 'My applications', review: 'Review us on Google', reviewAsk: 'Happy with our service?', appsNote: 'Type your mobile number to see your applications and the services done for you at this centre. Only service names, status and dates are shown.', name: 'Your name', mobile: 'Mobile number', service: 'Service', date: 'Date', time: 'Time', message: 'Message', question: 'Your question', send: 'Send', check: 'Check', cno: 'Complaint number', consent: 'I agree that my name, mobile number and message are sent to this centre. They pass through Techmin\'s server and are deleted there when the centre collects them (at most 30 days).', apptNote: 'This is a request. The centre will call or WhatsApp you to confirm the time.', sent: 'Sent. Reference', notSent: 'Not sent', sending: 'Sending…', status: 'Status', updated: 'last updated', footer: 'This page is published by the centre using VLE360 (Techmin Wealth Partners). It is not a Government website. Charges shown are set by the centre.', notFound: 'There is no published centre website at this address.', any: 'Any / not sure', charge: 'Charge', getInTouch: 'Get in touch', all: 'All', contact: 'Contact', book: 'Book a visit', ask: 'Ask a question', menu: 'Menu', visit: 'Visit us', reach: 'Call or message', open: 'Open', inTown: 'in', bookThis: 'Book this service', askWa: 'Ask on WhatsApp', waHello: 'Hello', waAbout: 'I want to know about', otherSvc: 'Other services at this centre', back: 'All services', priceNote: 'Charge set by the centre; Government fees, if any, as applicable.', builtBy: 'Built by a working CSC VLE in Kerala' },
  ml: { call: 'വിളിക്കുക', whatsapp: 'വാട്ട്സ്ആപ്പ്', email: 'ഇമെയിൽ', map: 'മാപ്പ്', about: 'കേന്ദ്രത്തെക്കുറിച്ച്', hours: 'പ്രവർത്തന സമയം', address: 'വിലാസം', services: 'സേവനങ്ങൾ', search: 'സേവനം തിരയുക', appt: 'അപ്പോയിന്റ്മെന്റ് അഭ്യർത്ഥിക്കുക', enq: 'അന്വേഷണം അയയ്ക്കുക', track: 'പരാതിയുടെ സ്ഥിതി അറിയുക', apps: 'എന്റെ അപേക്ഷകൾ', review: 'ഗൂഗിളിൽ അഭിപ്രായം എഴുതുക', reviewAsk: 'ഞങ്ങളുടെ സേവനം ഇഷ്ടപ്പെട്ടോ?', appsNote: 'നിങ്ങളുടെ അപേക്ഷകളും ഈ കേന്ദ്രത്തിൽ നിങ്ങൾക്കായി ചെയ്ത സേവനങ്ങളും കാണാൻ മൊബൈൽ നമ്പർ നൽകുക. സേവനത്തിന്റെ പേര്, സ്ഥിതി, തീയതി എന്നിവ മാത്രമേ കാണിക്കൂ.', name: 'നിങ്ങളുടെ പേര്', mobile: 'മൊബൈൽ നമ്പർ', service: 'സേവനം', date: 'തീയതി', time: 'സമയം', message: 'സന്ദേശം', question: 'നിങ്ങളുടെ ചോദ്യം', send: 'അയയ്ക്കുക', check: 'പരിശോധിക്കുക', cno: 'പരാതി നമ്പർ', consent: 'എന്റെ പേര്, മൊബൈൽ നമ്പർ, സന്ദേശം ഈ കേന്ദ്രത്തിലേക്ക് അയയ്ക്കുന്നതിന് ഞാൻ സമ്മതിക്കുന്നു. ഇവ Techmin-ന്റെ സെർവറിലൂടെ കടന്നുപോകുന്നു; കേന്ദ്രം സ്വീകരിക്കുമ്പോൾ (പരമാവധി 30 ദിവസം) അവിടെ നിന്ന് നീക്കം ചെയ്യും.', apptNote: 'ഇത് ഒരു അഭ്യർത്ഥനയാണ്. സമയം ഉറപ്പിക്കാൻ കേന്ദ്രം നിങ്ങളെ വിളിക്കുകയോ വാട്ട്സ്ആപ്പ് ചെയ്യുകയോ ചെയ്യും.', sent: 'അയച്ചു. റഫറൻസ്', notSent: 'അയച്ചില്ല', sending: 'അയയ്ക്കുന്നു…', status: 'സ്ഥിതി', updated: 'അവസാനം പുതുക്കിയത്', footer: 'ഈ പേജ് കേന്ദ്രം VLE360 (Techmin Wealth Partners) ഉപയോഗിച്ച് പ്രസിദ്ധീകരിച്ചതാണ്. ഇത് സർക്കാർ വെബ്സൈറ്റ് അല്ല. കാണിക്കുന്ന നിരക്കുകൾ കേന്ദ്രം നിശ്ചയിച്ചതാണ്.', notFound: 'ഈ വിലാസത്തിൽ പ്രസിദ്ധീകരിച്ച കേന്ദ്ര വെബ്സൈറ്റ് ഇല്ല.', any: 'ഏതെങ്കിലും / ഉറപ്പില്ല', charge: 'നിരക്ക്', getInTouch: 'ബന്ധപ്പെടുക', all: 'എല്ലാം', contact: 'ബന്ധപ്പെടുക', book: 'സന്ദർശനം ബുക്ക് ചെയ്യുക', ask: 'ചോദ്യം ചോദിക്കുക', menu: 'മെനു', visit: 'ഞങ്ങളെ സന്ദർശിക്കുക', reach: 'വിളിക്കുക അല്ലെങ്കിൽ സന്ദേശം അയയ്ക്കുക', open: 'തുറക്കുക', inTown: '-ൽ', bookThis: 'ഈ സേവനം ബുക്ക് ചെയ്യുക', askWa: 'വാട്ട്സ്ആപ്പിൽ ചോദിക്കുക', waHello: 'നമസ്കാരം', waAbout: 'ഇതിനെക്കുറിച്ച് അറിയണം:', otherSvc: 'ഈ കേന്ദ്രത്തിലെ മറ്റ് സേവനങ്ങൾ', back: 'എല്ലാ സേവനങ്ങളും', priceNote: 'നിരക്ക് കേന്ദ്രം നിശ്ചയിച്ചത്; സർക്കാർ ഫീസ് ഉണ്ടെങ്കിൽ ബാധകമായ പ്രകാരം.', builtBy: 'കേരളത്തിൽ പ്രവർത്തിക്കുന്ന ഒരു CSC VLE നിർമ്മിച്ചത്' },
  hi: { call: 'कॉल करें', whatsapp: 'व्हाट्सऐप', email: 'ईमेल', map: 'नक्शा', about: 'केंद्र के बारे में', hours: 'कार्य समय', address: 'पता', services: 'सेवाएँ', search: 'सेवा खोजें', appt: 'अपॉइंटमेंट का अनुरोध', enq: 'पूछताछ भेजें', track: 'शिकायत की स्थिति देखें', apps: 'मेरे आवेदन', review: 'गूगल पर समीक्षा दें', reviewAsk: 'हमारी सेवा पसंद आई?', appsNote: 'अपने आवेदन और इस केंद्र पर आपके लिए की गई सेवाएँ देखने के लिए अपना मोबाइल नंबर लिखें। केवल सेवा का नाम, स्थिति और तारीख दिखाई जाती है।', name: 'आपका नाम', mobile: 'मोबाइल नंबर', service: 'सेवा', date: 'तारीख', time: 'समय', message: 'संदेश', question: 'आपका प्रश्न', send: 'भेजें', check: 'देखें', cno: 'शिकायत संख्या', consent: 'मैं सहमत हूँ कि मेरा नाम, मोबाइल नंबर और संदेश इस केंद्र को भेजा जाए। ये Techmin के सर्वर से होकर जाते हैं और केंद्र द्वारा प्राप्त करने पर (अधिकतम 30 दिन) वहाँ से हटा दिए जाते हैं।', apptNote: 'यह एक अनुरोध है। समय पक्का करने के लिए केंद्र आपको कॉल या व्हाट्सऐप करेगा।', sent: 'भेज दिया। संदर्भ', notSent: 'नहीं भेजा गया', sending: 'भेजा जा रहा है…', status: 'स्थिति', updated: 'अंतिम अपडेट', footer: 'यह पेज केंद्र ने VLE360 (Techmin Wealth Partners) से प्रकाशित किया है। यह सरकारी वेबसाइट नहीं है। दिखाए गए शुल्क केंद्र द्वारा तय हैं।', notFound: 'इस पते पर कोई प्रकाशित केंद्र वेबसाइट नहीं है।', any: 'कोई भी / पक्का नहीं', charge: 'शुल्क', getInTouch: 'संपर्क करें', all: 'सभी', contact: 'संपर्क', book: 'विज़िट बुक करें', ask: 'प्रश्न पूछें', menu: 'मेनू', visit: 'हमसे मिलें', reach: 'कॉल या संदेश करें', open: 'खोलें', inTown: 'में', bookThis: 'यह सेवा बुक करें', askWa: 'व्हाट्सऐप पर पूछें', waHello: 'नमस्ते', waAbout: 'मुझे इसके बारे में जानना है:', otherSvc: 'इस केंद्र की अन्य सेवाएँ', back: 'सभी सेवाएँ', priceNote: 'शुल्क केंद्र द्वारा तय; सरकारी शुल्क, यदि कोई हो, लागू अनुसार।', builtBy: 'केरल के एक कार्यरत CSC VLE द्वारा बनाया गया' }
};

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
const safeImg = (s) => (/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(String(s || '')) ? s : '');
// 4.2.0: Google review link (same hosts VLE360 accepts for the receipt QR)
const safeReview = (s) => (/^https:\/\/(g\.page|maps\.app\.goo\.gl|search\.google\.com|(www\.)?google\.com|maps\.google\.com|www\.google\.co\.in|g\.co)\//i.test(String(s || '')) ? s : '');
const safeMap = (s) => (/^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps|g\.page|(www\.)?openstreetmap\.org)(\/|\?|$)/i.test(String(s || '')) ? s : '');
const digits = (s) => String(s || '').replace(/\D/g, '').slice(-10);

export const CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src https://script.google.com https://script.googleusercontent.com; form-action 'none'; base-uri 'none'; frame-ancestors 'none'";

/** <head> extras: title, description, canonical, link-preview tags and LocalBusiness data. */
export function headHtml(d) {
  const p = d.profile || {};
  const url = BASE + d.slug;
  const place = [p.town, p.district, p.state].filter(Boolean).join(', ');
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
    address: { '@type': 'PostalAddress', streetAddress: p.address || '', addressLocality: p.town || p.district || '', addressRegion: p.state || '', postalCode: p.pincode || '', addressCountry: 'IN' },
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
  const review = safeReview(p.reviewUrl);
  const wa = digits(p.whatsapp);
  const tel = digits(p.mobile);
  const cats = new Map();
  (p.services || []).forEach((s) => {
    const k = s.category || '';
    if (!cats.has(k)) cats.set(k, []);
    cats.get(k).push(s);
  });
  const initials = String(p.centreName || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const mark = logo ? `<img class="logo" src="${logo}" alt="${esc(p.centreName)} logo" width="44" height="44">` : `<span class="mono" aria-hidden="true">${esc(initials)}</span>`;
  const place = [p.town, p.district, p.state].filter(Boolean).join(', ');
  const svcOpts = (p.services || []).map((s) => `<option value="${esc(s.name)}">${esc(s.name)}</option>`).join('');
  const consent = `<label class="cb"><input type="checkbox" name="consent" required> <span>${esc(t.consent)}</span></label><input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">`;
  const who = `<div class="row"><label>${esc(t.name)}<input name="name" maxlength="80" required autocomplete="name"></label><label>${esc(t.mobile)}<input name="mobile" type="tel" inputmode="numeric" maxlength="14" required autocomplete="tel"></label></div>`;
  const forms = [
    p.allowAppointments ? ['appt', t.book, `<form data-kind="APPOINTMENT" novalidate><p class="note">${esc(t.apptNote)}</p>${who}
<label>${esc(t.service)}<select name="service"><option value="">${esc(t.any)}</option>${svcOpts}</select></label><div class="row"><label>${esc(t.date)}<input name="date" type="date" required></label><label>${esc(t.time)}<input name="time" type="time" step="900" required></label></div>
<label>${esc(t.message)}<textarea name="message" maxlength="800" rows="2"></textarea></label>${consent}<button type="submit" class="btn">${esc(t.send)}</button><div class="out" role="status" aria-live="polite"></div></form>`] : null,
    p.allowEnquiries ? ['enq', t.ask, `<form data-kind="ENQUIRY" novalidate>${who}
<label>${esc(t.service)}<select name="service"><option value="">${esc(t.any)}</option>${svcOpts}</select></label><label>${esc(t.question)}<textarea name="message" maxlength="800" rows="3" required></textarea></label>${consent}<button type="submit" class="btn">${esc(t.send)}</button><div class="out" role="status" aria-live="polite"></div></form>`] : null,
    p.allowTrack ? ['trk', t.track, `<form data-kind="TRACK" novalidate><div class="row"><label>${esc(t.cno)}<input name="complaint_no" maxlength="40" required placeholder="CMP-202611-00001"></label><label>${esc(t.mobile)}<input name="mobile" type="tel" inputmode="numeric" maxlength="14" required></label></div><button type="submit" class="btn">${esc(t.check)}</button><div class="out" role="status" aria-live="polite"></div></form>`] : null,
    p.allowAppStatus ? ['apps', t.apps, `<form data-kind="APPS" novalidate><p class="note">${esc(t.appsNote)}</p><label>${esc(t.mobile)}<input name="mobile" type="tel" inputmode="numeric" maxlength="14" required></label><button type="submit" class="btn">${esc(t.check)}</button><div class="out" role="status" aria-live="polite"></div></form>`] : null
  ].filter(Boolean);
  const icon = {
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.4-4A8 8 0 1 1 8 19.4z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>'
  };
  return `<div id="vle-site" data-slug="${esc(d.slug)}" style="--c:${c}">
<a class="skip" href="#main">${esc(t.services)}</a>
<header class="top"><div class="wrap bar"><a class="brand" href="#top">${mark}<span>${esc(p.centreName)}</span></a>
<nav class="links" aria-label="${esc(t.menu)}">${(p.services || []).length ? `<a href="#services">${esc(t.services)}</a>` : ''}<a href="#visit">${esc(t.contact)}</a>${forms.length ? `<a href="#contact">${esc(t.getInTouch)}</a>` : ''}${p.gate ? `<a href="/${esc(d.slug)}/gate" rel="nofollow">${esc(GATE_LINK[p.lang] || GATE_LINK.en)}</a>` : ''}</nav>
${tel ? `<a class="btn sm" href="tel:+91${tel}">${icon.phone}<span>${esc(t.call)}</span></a>` : ''}</div></header>
<section class="hero" id="top"><div class="wrap hero-in"><div class="hero-text">
${place ? `<p class="eyebrow">${icon.pin}${esc(place)}</p>` : ''}<h1>${esc(p.centreName)}</h1>${p.tagline ? `<p class="lead">${esc(p.tagline)}</p>` : ''}
<div class="cta">${forms.length ? `<a class="btn light" href="#contact">${esc(forms[0][1])}</a>` : ''}${wa ? `<a class="btn ghost" href="${waLink(wa, `${t.waHello} ${p.centreName}, `)}" target="_blank" rel="noopener">${icon.chat}${esc(t.whatsapp)}</a>` : ''}${tel ? `<a class="btn ghost" href="tel:+91${tel}">${icon.phone}${esc(t.call)}</a>` : ''}</div></div>
${photo ? `<figure class="hero-photo"><img src="${photo}" alt="${esc(p.vleName || p.centreName)}" width="220" height="220">${p.vleName ? `<figcaption>${esc(p.vleName)}</figcaption>` : ''}</figure>` : ''}</div></section>
<main id="main">
<section class="wrap facts" id="visit">
<div class="fact">${icon.pin}<div><h3>${esc(t.address)}</h3><p class="pre">${esc(p.address)}${[p.district, p.state, p.pincode].filter(Boolean).length ? `\n${esc([p.district, p.state, p.pincode].filter(Boolean).join(', '))}` : ''}</p>${map ? `<a href="${esc(map)}" target="_blank" rel="noopener">${esc(t.map)} →</a>` : ''}</div></div>
${p.hours ? `<div class="fact">${icon.clock}<div><h3>${esc(t.hours)}</h3><p class="pre">${esc(p.hours)}</p></div></div>` : ''}
<div class="fact">${icon.phone}<div><h3>${esc(t.reach)}</h3><p>${tel ? `<a href="tel:+91${tel}">+91 ${esc(tel.slice(0, 5))} ${esc(tel.slice(5))}</a><br>` : ''}${wa ? `<a href="https://wa.me/91${wa}" target="_blank" rel="noopener">${esc(t.whatsapp)}</a><br>` : ''}${p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : ''}</p></div></div>
</section>
${review ? `<section class="wrap block review"><p>${esc(t.reviewAsk)} <a class="btn sm" href="${esc(review)}" target="_blank" rel="noopener">${esc(t.review)}</a></p></section>` : ''}
${p.about || p.vleName ? `<section class="wrap block"><div class="about"><h2>${esc(t.about)}</h2>${p.about ? `<p class="pre">${esc(p.about)}</p>` : ''}${p.vleName && !photo ? `<p class="sig">— ${esc(p.vleName)}</p>` : ''}</div></section>` : ''}
${(p.services || []).length ? `<section class="wrap block" id="services"><div class="head"><h2>${esc(t.services)}</h2><input type="search" id="svc-q" placeholder="${esc(t.search)}" aria-label="${esc(t.search)}"></div>
${cats.size > 1 ? `<div class="chips" role="group" aria-label="${esc(t.services)}"><button type="button" class="chip on" data-cat="">${esc(t.all)}</button>${[...cats.keys()].filter(Boolean).map((k) => `<button type="button" class="chip" data-cat="${esc(k)}">${esc(k)}</button>`).join('')}</div>` : ''}
${[...cats.entries()].map(([k, list]) => `<div class="cat" data-cat="${esc(k)}">${k ? `<h3>${esc(k)}</h3>` : ''}<ul class="svc">${list.map((s) => `<li data-n="${esc(String(s.name).toLowerCase())}"><b><a href="/${esc(d.slug)}/${esc(svcKey(p.services, s))}">${esc(s.name)}</a></b>${s.description ? `<small>${esc(s.description)}</small>` : ''}${s.charge ? `<span class="chg">${esc(s.charge)}</span>` : ''}</li>`).join('')}</ul></div>`).join('')}</section>` : ''}
${forms.length ? `<section class="wrap block" id="contact"><h2>${esc(t.getInTouch)}</h2><div class="tabs">
${forms.map(([id, label], i) => `<input type="radio" name="vle-tab" id="tab-${id}" ${i === 0 ? 'checked' : ''}><label for="tab-${id}" class="tab">${esc(label)}</label>`).join('')}
${forms.map(([id, , html]) => `<div class="panel" data-for="tab-${id}">${html}</div>`).join('')}</div></section>` : ''}
</main>
<footer class="foot"><div class="wrap"><p class="fname">${esc(p.centreName)}</p>${place ? `<p>${esc(place)}</p>` : ''}<p class="small">${esc(t.footer)}</p><p class="small">VLE360 · ${esc(t.builtBy)}</p>${p.updated ? `<p class="small">${esc(t.updated)}: ${esc(String(p.updated).split('-').reverse().join('-'))}</p>` : ''}</div></footer>
${wa ? `<a class="fab" href="${waLink(wa, `${t.waHello} ${p.centreName}, `)}" target="_blank" rel="noopener" aria-label="${esc(t.whatsapp)}">${icon.chat}</a>` : ''}
<script type="application/json" id="vle-site-lang">${JSON.stringify({ sent: t.sent, notSent: t.notSent, sending: t.sending, status: t.status, updated: t.updated }).replace(/</g, '\\u003c')}</script></div>`;
}

/* ---------------- 4.7.0 growth pack: one page per service, with the town name ---------------- */
/** URL part for a service: lowercase letters/digits; names in other scripts get "service-<n>". Unique within the centre. */
export function svcKey(list, svc) {
  const all = list || [];
  const base = (x, i) => String(x.name || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || `service-${i + 1}`;
  const keys = [];
  const seen = new Map();
  all.forEach((x, i) => {
    let k = base(x, i);
    if (seen.has(k) || k === 'gate') k = `${k}-${i + 1}`; // 4.12.0: /<slug>/gate is the event gate page
    seen.set(k, true);
    keys.push(k);
  });
  const i = all.indexOf(svc);
  return i >= 0 ? keys[i] : base(svc, 0) === 'gate' ? 'gate-1' : base(svc, 0);
}
export const isSvcKey = (k) => /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/.test(String(k || ''));
export const waLink = (wa, text) => `https://wa.me/91${wa}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
export const townOf = (p) => p.town || p.district || '';

/** The service page, or null when the centre has no such service. */
export function servicePageParts(d, key) {
  const p = d.profile || {};
  const list = p.services || [];
  const svc = list.find((s) => svcKey(list, s) === key);
  if (!svc) return null;
  const t = L[p.lang] || L.en;
  const c = THEMES[p.theme] || THEMES.teal;
  const town = townOf(p);
  const wa = digits(p.whatsapp);
  const tel = digits(p.mobile);
  const url = `${BASE}${d.slug}/${key}`;
  const where = town ? (p.lang === 'ml' ? `${town}${t.inTown}` : `${t.inTown} ${town}`) : '';
  const title = `${svc.name}${where ? ` ${where}` : ''} | ${p.centreName}`;
  const desc = `${svc.name}${where ? ` ${where}` : ''} — ${p.centreName}${svc.description ? `. ${svc.description}` : ''}`.slice(0, 180);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: svc.name,
    serviceType: svc.category || svc.name,
    url,
    ...(svc.description ? { description: svc.description } : {}),
    ...(town ? { areaServed: town } : {}),
    provider: { '@type': 'LocalBusiness', name: p.centreName, url: BASE + d.slug, ...(tel ? { telephone: '+91' + tel } : {}), address: { '@type': 'PostalAddress', streetAddress: p.address || '', addressLocality: town, addressRegion: p.state || '', postalCode: p.pincode || '', addressCountry: 'IN' } }
  };
  const head = `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${BASE}og-home.png"><meta name="twitter:card" content="summary">
<meta name="theme-color" content="${c}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
  const waText = `${t.waHello} ${p.centreName}, ${t.waAbout} ${svc.name}`;
  const others = list.filter((s) => s !== svc).slice(0, 12);
  const book = p.allowAppointments ? `/${d.slug}?service=${encodeURIComponent(svc.name)}#contact` : p.allowEnquiries ? `/${d.slug}?service=${encodeURIComponent(svc.name)}#contact` : '';
  const body = `<div id="vle-site" class="svc-page" data-slug="${esc(d.slug)}" style="--c:${c}">
<header class="top"><div class="wrap bar"><a class="brand" href="/${esc(d.slug)}"><span>${esc(p.centreName)}</span></a>
${tel ? `<a class="btn sm" href="tel:+91${tel}"><span>${esc(t.call)}</span></a>` : ''}</div></header>
<section class="hero"><div class="wrap hero-in"><div class="hero-text">
${town ? `<p class="eyebrow">${esc([town, p.state].filter(Boolean).join(', '))}</p>` : ''}<h1>${esc(svc.name)}${where ? ` <span class="where">${esc(where)}</span>` : ''}</h1>
${svc.description ? `<p class="lead">${esc(svc.description)}</p>` : ''}
${svc.charge ? `<p class="lead"><b>${esc(t.charge)}:</b> ${esc(svc.charge)}</p><p class="small">${esc(t.priceNote)}</p>` : ''}
<div class="cta">${book ? `<a class="btn light" href="${esc(book)}">${esc(p.allowAppointments ? t.bookThis : t.ask)}</a>` : ''}${wa ? `<a class="btn ghost" href="${waLink(wa, waText)}" target="_blank" rel="noopener">${esc(t.askWa)}</a>` : ''}${tel ? `<a class="btn ghost" href="tel:+91${tel}">${esc(t.call)}</a>` : ''}</div></div></div></section>
<main id="main"><section class="wrap facts"><div class="fact"><div><h3>${esc(t.address)}</h3><p class="pre">${esc(p.address)}${[p.district, p.state, p.pincode].filter(Boolean).length ? `\n${esc([p.district, p.state, p.pincode].filter(Boolean).join(', '))}` : ''}</p></div></div>
${p.hours ? `<div class="fact"><div><h3>${esc(t.hours)}</h3><p class="pre">${esc(p.hours)}</p></div></div>` : ''}</section>
${others.length ? `<section class="wrap block"><h2>${esc(t.otherSvc)}</h2><ul class="svc">${others.map((s) => `<li><b><a href="/${esc(d.slug)}/${esc(svcKey(list, s))}">${esc(s.name)}</a></b>${s.charge ? `<span class="chg">${esc(s.charge)}</span>` : ''}</li>`).join('')}</ul><p><a href="/${esc(d.slug)}#services">${esc(t.back)} →</a></p></section>` : ''}
</main>
<footer class="foot"><div class="wrap"><p class="fname">${esc(p.centreName)}</p><p class="small">${esc(t.footer)}</p><p class="small">VLE360 · ${esc(t.builtBy)}</p></div></footer>
${wa ? `<a class="fab" href="${waLink(wa, waText)}" target="_blank" rel="noopener" aria-label="${esc(t.whatsapp)}">💬</a>` : ''}
<script type="application/json" id="vle-site-lang">${JSON.stringify({ sent: t.sent, notSent: t.notSent, sending: t.sending, status: t.status, updated: t.updated }).replace(/</g, '\\u003c')}</script></div>`;
  return { head, body, lang: p.lang || 'en' };
}
export function serviceFullPage(d, key) {
  const x = servicePageParts(d, key);
  if (!x) return null;
  return `<!DOCTYPE html><html lang="${esc(x.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin-when-cross-origin">
${x.head}<link rel="icon" href="/vlebook/icons/favicon-32.png"><link rel="stylesheet" href="/site/site.css"></head><body>${x.body}<script type="module" src="/site/site.js"></script></body></html>`;
}

/* ---------------- 4.12.0 Event Passes: the organiser's gate page /<slug>/gate ---------------- */
export const GATE_LINK = { en: 'Event gate', ml: 'ഇവന്റ് ഗേറ്റ്', hi: 'इवेंट गेट' };
export function gateFullPage(d) {
  const p = d.profile || {};
  const lang = L[p.lang] ? p.lang : 'en';
  const c = THEMES[p.theme] || THEMES.teal;
  return `<!DOCTYPE html><html lang="${esc(lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,nofollow">
<title>${esc(GATE_LINK[lang])} — ${esc(p.centreName || '')}</title><meta name="theme-color" content="${c}"><link rel="icon" href="/vlebook/icons/favicon-32.png"><link rel="stylesheet" href="/site/site.css"></head>
<body><div class="gate-page" style="--c:${c}"><header class="top"><div class="wrap bar"><a class="brand" href="/${esc(d.slug)}"><span>${esc(p.centreName || '')}</span></a></div></header>
<main class="wrap"><div id="vle-gate" data-slug="${esc(d.slug)}" data-lang="${esc(lang)}"><p class="note">…</p></div></main>
<footer class="foot"><div class="wrap"><p class="small">VLE360 · ${esc((L[lang] || L.en).builtBy)}</p></div></footer></div><script type="module" src="/site/gate.js"></script></body></html>`;
}

export function notFoundBody(lang = 'en') {
  const t = L[lang] || L.en;
  return `<div class="wrap" style="padding:60px 16px;text-align:center"><h1>${esc(t.notFound)}</h1><p><a href="${BASE}">tools.complypro.co.in</a></p></div>`;
}

export function fullPage(d) {
  return `<!DOCTYPE html><html lang="${esc(d.profile?.lang || 'en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin-when-cross-origin">
${headHtml(d)}<link rel="icon" href="/vlebook/icons/favicon-32.png"><link rel="stylesheet" href="/site/site.css"></head><body>${bodyHtml(d)}<script type="module" src="/site/site.js"></script></body></html>`;
}
