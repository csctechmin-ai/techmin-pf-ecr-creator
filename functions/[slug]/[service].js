/**
 * VLE360 4.7.0 — Cloudflare Pages Function: https://tools.complypro.co.in/<slug>/<service> → one page per service of a
 * published centre website, with the town name in the title (for search engines and link previews).
 * Same published copy and cache rules as the centre page; anything else passes on to the static site.
 */
import { REGISTRY, isSlug, isSvcKey, serviceFullPage, gateFullPage, CSP } from '../../site/render.js';

const HEADERS = {
  'content-type': 'text/html; charset=utf-8',
  'content-security-policy': CSP,
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'strict-transport-security': 'max-age=31536000; includeSubDomains; preload',
  'cross-origin-opener-policy': 'same-origin',
  'cross-origin-resource-policy': 'same-site',
  'x-permitted-cross-domain-policies': 'none',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), interest-cohort=()',
  'x-vle360-site': 'service'
};

async function passOn(ctx) {
  const r = await ctx.next();
  const h = new Headers(r.headers);
  h.set('x-vle360-site', 'pass');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}

export async function onRequestGet(ctx) {
  const slug = String(ctx.params.slug || '').toLowerCase();
  const key = String(ctx.params.service || '').toLowerCase();
  if (!isSlug(slug) || slug !== ctx.params.slug || !isSvcKey(key) || key !== ctx.params.service) return passOn(ctx);
  if (key === 'gate') return gatePage(ctx, slug);
  const cache = caches.default;
  const ck = new Request(new URL(`/__vle_site/${slug}/${key}`, ctx.request.url).toString());
  const hit = await cache.match(ck);
  if (hit) return hit;
  let data;
  try {
    const r = await fetch(REGISTRY, { method: 'POST', body: JSON.stringify({ action: 'vle.pub_site', slug }), redirect: 'follow' });
    data = await r.json();
  } catch (_) {
    return passOn(ctx);
  }
  if (!data?.ok) return passOn(ctx);
  const html = serviceFullPage(data.data, key);
  if (!html) return passOn(ctx);
  const res = new Response(html, { status: 200, headers: { ...HEADERS, 'cache-control': 'public, max-age=300' } });
  ctx.waitUntil(cache.put(ck, res.clone()));
  return res;
}

/** 4.12.0: the Event Passes gate page for the organiser's gate staff (never cached by search engines; camera allowed
 * for this page only, for browsers that can read QR codes). The guest list is loaded by the page after the PIN. */
async function gatePage(ctx, slug) {
  let data;
  try {
    const r = await fetch(REGISTRY, { method: 'POST', body: JSON.stringify({ action: 'vle.pub_site', slug }), redirect: 'follow' });
    data = await r.json();
  } catch (_) {
    return passOn(ctx);
  }
  if (!data?.ok) return passOn(ctx);
  return new Response(gateFullPage(data.data), {
    status: 200,
    headers: { ...HEADERS, 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer', 'permissions-policy': 'camera=(self), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), interest-cohort=()', 'x-vle360-site': 'gate' }
  });
}
