// GET /files/covers/<name> → cover images from storage (only the covers/ folder is public)
export async function onRequestGet({ env, params }) {
  const key = (params.path || []).join('/');
  if (!key.startsWith('covers/') || key.includes('..')) return new Response('Not found', { status: 404 });
  const obj = await env.FILES.get(key);
  if (!obj) return new Response('Not found', { status: 404 });
  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set('etag', obj.httpEtag);
  if (!headers.has('cache-control')) headers.set('cache-control', 'public, max-age=86400');
  return new Response(obj.body, { headers });
}
