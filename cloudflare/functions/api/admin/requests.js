import { json, bad } from '../../../lib/api.js';

const STATUSES = ['open', 'working', 'revived', 'rejected'];

// GET /api/admin/requests → all requests, any status
export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare('SELECT id, title, note, status, votes, created_at FROM requests ORDER BY votes DESC, id').all();
  return json({ requests: results });
}

// PATCH /api/admin/requests {id, status}
export async function onRequestPatch({ request, env }) {
  let b; try { b = await request.json(); } catch { return bad('Invalid JSON'); }
  if (!STATUSES.includes(b.status)) return bad('Bad status');
  const r = await env.DB.prepare('UPDATE requests SET status = ? WHERE id = ?').bind(b.status, Number(b.id)).run();
  return r.meta.changes ? json({ ok: true }) : bad('Not found', 404);
}

// DELETE /api/admin/requests?id=… → delete (spam)
export async function onRequestDelete({ request, env }) {
  const id = Number(new URL(request.url).searchParams.get('id'));
  await env.DB.prepare('DELETE FROM votes WHERE request_id = ?').bind(id).run();
  const r = await env.DB.prepare('DELETE FROM requests WHERE id = ?').bind(id).run();
  return r.meta.changes ? json({ ok: true }) : bad('Not found', 404);
}
