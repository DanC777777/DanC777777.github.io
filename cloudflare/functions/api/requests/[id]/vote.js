import { json, bad, visitorHash } from '../../../../lib/api.js';

async function target(params, env) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return null;
  return env.DB.prepare("SELECT id FROM requests WHERE id = ? AND status IN ('open','working')").bind(id).first();
}

// POST /api/requests/:id/vote   → add my vote
export async function onRequestPost({ request, env, params }) {
  const req = await target(params, env);
  if (!req) return bad('Request not found', 404);
  const me = await visitorHash(request, env);
  const r = await env.DB.prepare('INSERT OR IGNORE INTO votes (request_id, voter_hash) VALUES (?, ?)').bind(req.id, me).run();
  if (r.meta.changes) await env.DB.prepare('UPDATE requests SET votes = votes + 1 WHERE id = ?').bind(req.id).run();
  const { votes } = await env.DB.prepare('SELECT votes FROM requests WHERE id = ?').bind(req.id).first();
  return json({ ok: true, voted: true, votes });
}

// DELETE /api/requests/:id/vote → remove my vote
export async function onRequestDelete({ request, env, params }) {
  const req = await target(params, env);
  if (!req) return bad('Request not found', 404);
  const me = await visitorHash(request, env);
  const r = await env.DB.prepare('DELETE FROM votes WHERE request_id = ? AND voter_hash = ?').bind(req.id, me).run();
  if (r.meta.changes) await env.DB.prepare('UPDATE requests SET votes = MAX(votes - 1, 0) WHERE id = ?').bind(req.id).run();
  const { votes } = await env.DB.prepare('SELECT votes FROM requests WHERE id = ?').bind(req.id).first();
  return json({ ok: true, voted: false, votes });
}
