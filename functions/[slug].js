/**
 * VLE360 4.0.0 — Cloudflare Pages Function: https://tools.complypro.co.in/<slug> → the centre's published page.
 * Renders on the server so search engines and link previews (WhatsApp, Facebook) see the centre's name and services.
 * Anything that is not a centre address (files, tool folders, reserved names) passes straight to the static site.
 * The published copy is cached for 5 minutes at Cloudflare; an unknown address shows the site's normal 404 page.
 */
import { REGISTRY, isSlug, fullPage, CSP } from '../site/render.js';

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
  'x-vle360-site': 'function'
};

// Pass the request on to the static site (404 page), marked so a live check can see the function ran.
async function passOn(ctx) {
  const r = await ctx.next();
  const h = new Headers(r.headers);
  h.set('x-vle360-site', 'pass');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}

export async function onRequestGet(ctx) {
  const slug = String(ctx.params.slug || '').toLowerCase();
  if (!isSlug(slug) || slug !== ctx.params.slug) return passOn(ctx);
  const cache = caches.default;
  const key = new Request(new URL(`/__vle_site/${slug}`, ctx.request.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  let data;
  try {
    const r = await fetch(REGISTRY, { method: 'POST', body: JSON.stringify({ action: 'vle.pub_site', slug }), redirect: 'follow' });
    data = await r.json();
  } catch (_) {
    return passOn(ctx); // registry not reachable: the 404 page tries again from the visitor's browser
  }
  if (!data?.ok) return passOn(ctx);
  const res = new Response(fullPage(data.data), { status: 200, headers: { ...HEADERS, 'cache-control': 'public, max-age=300' } });
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
