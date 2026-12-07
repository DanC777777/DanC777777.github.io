import { json, bad, visitorHash, normTitle, clean } from '../../../lib/api.js';

// GET /api/requests  → open requests by votes, with which ones this visitor voted for
export async function onRequestGet({ request, env }) {
  const me = await visitorHash(request, env);
  const [list, mine, totals] = await env.DB.batch([
    env.DB.prepare("SELECT id, title, note, status, votes, created_at FROM requests WHERE status IN ('open','working') ORDER BY CASE status WHEN 'working' THEN 0 ELSE 1 END, votes DESC, id ASC LIMIT 200"),
    env.DB.prepare('SELECT request_id FROM votes WHERE voter_hash = ?').bind(me),
    env.DB.prepare('SELECT COUNT(*) AS requests, COALESCE(SUM(votes),0) AS votes FROM requests'),
  ]);
  const voted = new Set(mine.results.map(r => r.request_id));
  return json({
    requests: list.results.map(r => ({ ...r, voted: voted.has(r.id) })),
    totals: totals.results[0],
  });
}

// POST /api/requests  {title, note, website(honeypot)}  → create (or vote for an existing duplicate)
export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch { return bad('Invalid request'); }
  if (body.website) return json({ ok: true }); // honeypot: bots fill hidden fields
  const title = clean(body.title, 80);
  const note = clean(body.note, 300);
  if (title.length < 2) return bad('Please enter the game name.');
  const key = normTitle(title);
  if (!key) return bad('Please enter the game name.');
  const me = await visitorHash(request, env);

  const existing = await env.DB.prepare('SELECT id, title, status FROM requests WHERE title_key = ?').bind(key).first();
  if (existing) {
    const r = await env.DB.prepare('INSERT OR IGNORE INTO votes (request_id, voter_hash) VALUES (?, ?)').bind(existing.id, me).run();
    if (r.meta.changes) await env.DB.prepare('UPDATE requests SET votes = votes + 1 WHERE id = ?').bind(existing.id).run();
    return json({ ok: true, duplicate: true, id: existing.id, title: existing.title, status: existing.status });
  }

  const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM requests WHERE ip_hash = ? AND created_at > datetime('now','-1 day')").bind(me).first();
  if (recent.n >= 5) return bad('You have made a lot of requests today. Try again tomorrow, or vote for existing ones.', 429);

  const ins = await env.DB.prepare('INSERT INTO requests (title, title_key, note, votes, ip_hash) VALUES (?, ?, ?, 1, ?)').bind(title, key, note || null, me).run();
  const id = ins.meta.last_row_id;
  await env.DB.prepare('INSERT OR IGNORE INTO votes (request_id, voter_hash) VALUES (?, ?)').bind(id, me).run();
  return json({ ok: true, id, title }, 201);
}
