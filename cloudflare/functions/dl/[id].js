// GET /dl/<game-id> → downloads the game's APK (and counts it)
export async function onRequestGet({ env, params, waitUntil }) {
  const g = await env.DB.prepare("SELECT id, title, version, apk_key FROM games WHERE id = ? AND status = 'ready'").bind(params.id).first();
  if (!g || !g.apk_key) return new Response('Not found', { status: 404 });
  const obj = await env.FILES.get(g.apk_key);
  if (!obj) return new Response('File missing', { status: 404 });
  waitUntil(env.DB.prepare('UPDATE games SET downloads = downloads + 1 WHERE id = ?').bind(g.id).run());
  const name = `${g.title.replace(/[^A-Za-z0-9]+/g, '')}${g.version ? '-' + g.version.replace(/[^0-9A-Za-z.]+/g, '') : ''}.apk`;
  return new Response(obj.body, {
    headers: {
      'content-type': 'application/vnd.android.package-archive',
      'content-length': String(obj.size),
      'content-disposition': `attachment; filename="${name}"`,
      'cache-control': 'no-store',
    },
  });
}
