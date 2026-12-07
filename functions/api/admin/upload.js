import { json, bad } from '../../../lib/api.js';

const COVER_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };

// PUT /api/admin/upload?game=<id>&kind=apk|cover   body = the raw file
export async function onRequestPut({ request, env }) {
  const u = new URL(request.url);
  const id = u.searchParams.get('game');
  const kind = u.searchParams.get('kind');
  const g = id && await env.DB.prepare('SELECT * FROM games WHERE id = ?').bind(id).first();
  if (!g) return bad('Save the game first, then upload files', 404);
  const type = (request.headers.get('content-type') || '').split(';')[0].trim();
  const stamp = Date.now().toString(36);

  let key, httpMetadata;
  if (kind === 'apk') {
    key = `apks/${id}/${id}-${stamp}.apk`;
    httpMetadata = { contentType: 'application/vnd.android.package-archive' };
  } else if (kind === 'cover') {
    if (!COVER_TYPES[type]) return bad('Cover must be JPG, PNG, WebP or GIF');
    key = `covers/${id}-${stamp}.${COVER_TYPES[type]}`;
    httpMetadata = { contentType: type, cacheControl: 'public, max-age=31536000, immutable' };
  } else return bad('kind must be apk or cover');

  const obj = await env.FILES.put(key, request.body, { httpMetadata });
  if (!obj) return bad('Upload failed', 500);

  const old = kind === 'apk' ? g.apk_key : g.cover_key;
  if (kind === 'apk')
    await env.DB.prepare("UPDATE games SET apk_key = ?, apk_size = ?, updated_at = datetime('now') WHERE id = ?").bind(key, obj.size, id).run();
  else
    await env.DB.prepare("UPDATE games SET cover_key = ?, updated_at = datetime('now') WHERE id = ?").bind(key, id).run();
  if (old && old !== key) await env.FILES.delete(old);
  return json({ ok: true, key, size: obj.size });
}
