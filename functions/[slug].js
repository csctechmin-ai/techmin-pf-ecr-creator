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
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'x-vle360-site': 'function'
};

export async function onRequestGet(ctx) {
  const slug = String(ctx.params.slug || '').toLowerCase();
  if (!isSlug(slug) || slug !== ctx.params.slug) return ctx.next();
  const cache = caches.default;
  const key = new Request(new URL(`/__vle_site/${slug}`, ctx.request.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  let data;
  try {
    const r = await fetch(REGISTRY, { method: 'POST', body: JSON.stringify({ action: 'vle.pub_site', slug }), redirect: 'follow' });
    data = await r.json();
  } catch (_) {
    return ctx.next(); // registry not reachable: the 404 page tries again from the visitor's browser
  }
  if (!data?.ok) return ctx.next();
  const res = new Response(fullPage(data.data), { status: 200, headers: { ...HEADERS, 'cache-control': 'public, max-age=300' } });
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
