// Shared helpers for the Extra Life API (Cloudflare Pages Functions)

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });

export const bad = (msg, status = 400) => json({ error: msg }, status);

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// Anonymous visitor id: salted hash of IP + user agent. The raw IP is never stored.
export async function visitorHash(request, env) {
  const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || '0.0.0.0';
  const ua = request.headers.get('user-agent') || '';
  return (await sha256(`${env.HASH_SALT || 'extralife'}|${ip}|${ua}`)).slice(0, 32);
}

export const normTitle = t => t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '');

export const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

export const slugify = s => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

// Constant-time-ish string compare for the admin password
function same(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export function isAdmin(request, env) {
  const auth = request.headers.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  return !!env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.length >= 10 && same(token, env.ADMIN_PASSWORD);
}

export function publicGame(g) {
  return {
    id: g.id, title: g.title, year: g.year, genre: g.genre, blurb: g.blurb,
    status: g.status, version: g.version, minAndroid: g.min_android, color: g.color,
    size: g.apk_size || null, downloads: g.downloads,
    apk: g.status === 'ready' && g.apk_key ? `/dl/${g.id}` : null,
    cover: g.cover_key ? `/files/${encodeURI(g.cover_key)}` : null,
  };
}
