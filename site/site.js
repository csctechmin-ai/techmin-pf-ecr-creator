/**
 * VLE360 4.0.0 — public centre page script: service search, appointment / enquiry forms, complaint status check.
 * Also the fallback renderer when the page is served by the 404 page (if the server function is not running):
 * it asks the registry for the published copy and draws the same page.
 * A form shows "Sent" only when Techmin's registry answers that the request was saved.
 */
import { REGISTRY, isSlug, isSvcKey, headHtml, bodyHtml, notFoundBody, servicePageParts, gateFullPage, esc } from './render.js';

async function registry(action, payload) {
  const r = await fetch(REGISTRY, { method: 'POST', body: JSON.stringify({ action, ...payload }), redirect: 'follow' });
  const j = await r.json();
  if (!j.ok) throw new Error(j.error?.message || 'Please try again.');
  return j.data;
}

async function sha256(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const digits = (s) => String(s || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');

function wire() {
  const root = document.getElementById('vle-site');
  if (!root) return;
  const slug = root.dataset.slug;
  const T = JSON.parse(document.getElementById('vle-site-lang')?.textContent || '{}');
  const q = document.getElementById('svc-q');
  // 4.0.1: search and category chips work together; empty groups are hidden
  let cat = '';
  const filter = () => {
    const v = (q?.value || '').trim().toLowerCase();
    root.querySelectorAll('.cat').forEach((g) => {
      let shown = 0;
      g.querySelectorAll('.svc li').forEach((li) => {
        li.hidden = (Boolean(v) && !li.dataset.n.includes(v)) || (Boolean(cat) && g.dataset.cat !== cat);
        if (!li.hidden) shown++;
      });
      g.hidden = shown === 0;
    });
  };
  q?.addEventListener('input', filter);
  root.querySelectorAll('.chip').forEach((b) =>
    b.addEventListener('click', () => {
      cat = b.dataset.cat;
      root.querySelectorAll('.chip').forEach((x) => x.classList.toggle('on', x === b));
      filter();
    })
  );
  // 4.7.0: coming from a service page ("Book this service") — choose that service in the forms
  const want = new URLSearchParams(location.search).get('service');
  if (want) root.querySelectorAll('select[name=service]').forEach((sel) => {
    const o = [...sel.options].find((x) => x.value === want);
    if (o) sel.value = want;
  });
  const today = new Date();
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  root.querySelectorAll('input[type=date]').forEach((i) => {
    i.min = iso(today);
    i.max = iso(new Date(today.getTime() + 90 * 864e5));
  });
  root.querySelectorAll('form[data-kind]').forEach((f) =>
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const out = f.querySelector('.out');
      const btn = f.querySelector('button[type=submit]');
      const d = Object.fromEntries(new FormData(f).entries());
      out.className = 'out';
      out.textContent = T.sending || 'Sending…';
      btn.disabled = true;
      try {
        if (f.dataset.kind === 'APPS') {
          // 4.2.0: the mobile number never leaves this page — only its code is sent
          const mob = digits(d.mobile).slice(-10);
          if (mob.length !== 10) throw new Error('Enter your 10-digit mobile number.');
          const r = await registry('vle.pub_apps', { slug, code: await sha256(`APP|${String(slug).toLowerCase()}|${mob}`) });
          out.className = 'out ok';
          const fmt = (x) => (x ? x.split('-').reverse().join('-') : '');
          out.innerHTML = `<ul class="apps">${(r.items || []).map((x) => `<li><b>${esc(x.service)}</b> — ${esc(x.status)}${x.date ? ` <span class="muted">(${fmt(x.date)})</span>` : ''}</li>`).join('')}</ul>`;
        } else if (f.dataset.kind === 'TRACK') {
          const no = String(d.complaint_no || '').trim().toUpperCase();
          const mob = digits(d.mobile);
          if (!no || mob.length !== 10) throw new Error('Enter the complaint number and the 10-digit mobile number.');
          const r = await registry('vle.pub_track', { slug, complaint_no: no, code: await sha256(`${no}|${mob}`) });
          out.className = 'out ok';
          out.textContent = `${r.complaint_no}: ${T.status || 'Status'} — ${r.status}${r.updated ? ` (${T.updated || 'updated'} ${r.updated.split('-').reverse().join('-')})` : ''}`;
        } else {
          if (!f.querySelector('[name=consent]').checked) throw new Error('Please tick the consent box.');
          const r = await registry('vle.pub_request', { slug, kind: f.dataset.kind, name: d.name, mobile: d.mobile, service: d.service, date: d.date, time: d.time, message: d.message, consent: true, website: d.website || '' });
          out.className = 'out ok';
          out.textContent = `${T.sent || 'Sent. Reference'} ${r.ref}`;
          f.reset();
        }
      } catch (er) {
        out.className = 'out err';
        out.textContent = `${T.notSent || 'Not sent'}: ${er.message === 'Failed to fetch' ? 'No connection. Please try again.' : er.message}`;
      } finally {
        btn.disabled = false;
      }
    })
  );
}

/** On the 404 page: draw the centre page if this address is a centre website. */
async function fallback() {
  const parts = location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase().split('/');
  const slug = parts[0];
  const key = parts[1] || '';
  if (!isSlug(slug) || parts.length > 2 || (key && !isSvcKey(key))) return;
  const main = document.body;
  try {
    const d = await registry('vle.pub_site', { slug });
    if (key === 'gate') {
      // 4.12.0: event gate page (normally served by the function; this is the fallback)
      const doc = new DOMParser().parseFromString(gateFullPage(d), 'text/html');
      document.title = doc.title;
      document.body.innerHTML = doc.body.innerHTML.replace(/<script[\s\S]*?<\/script>/g, '');
      if (!document.querySelector('link[href="/site/site.css"]')) document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="/site/site.css">');
      await import('./gate.js');
      return;
    }
    const svc = key ? servicePageParts(d, key) : null;
    if (key && !svc) return;
    const head = document.createElement('template');
    head.innerHTML = (svc ? svc.head : headHtml(d)).replace(/<script[\s\S]*?<\/script>/g, '');
    document.head.querySelectorAll('title,meta[name=description],meta[name=robots],style').forEach((n) => n.remove());
    document.head.append(...head.content.childNodes);
    if (!document.querySelector('link[href="/site/site.css"]')) document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="/site/site.css">');
    document.documentElement.lang = d.profile?.lang || 'en';
    main.innerHTML = svc ? svc.body : bodyHtml(d);
    wire();
  } catch (e) {
    if (/no published/i.test(e.message)) main.insertAdjacentHTML('afterbegin', notFoundBody());
  }
}

if (document.getElementById('vle-site')) wire();
else fallback();
