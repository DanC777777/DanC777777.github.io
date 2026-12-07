import { json, bad, clean, slugify } from '../../../lib/api.js';

// GET /api/admin/games → everything, including file keys
export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare('SELECT * FROM games ORDER BY sort, title').all();
  return json({ games: results });
}

// POST /api/admin/games  {id?, title, year, genre, blurb, status, version, min_android, color, sort} → create or update
export async function onRequestPost({ request, env }) {
  let b; try { b = await request.json(); } catch { return bad('Invalid JSON'); }
  const title = clean(b.title, 80);
  if (!title) return bad('Title is required');
  const id = slugify(b.id || title);
  if (!id) return bad('Bad id');
  const status = b.status === 'ready' ? 'ready' : 'working';
  const color = /^#[0-9a-fA-F]{6}$/.test(b.color || '') ? b.color : '#ff3b5c';
  const year = Number.isInteger(+b.year) && +b.year > 1970 && +b.year < 2100 ? +b.year : null;
  await env.DB.prepare(`
    INSERT INTO games (id, title, year, genre, blurb, status, version, min_android, color, sort)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
    ON CONFLICT(id) DO UPDATE SET title=?2, year=?3, genre=?4, blurb=?5, status=?6, version=?7,
      min_android=?8, color=?9, sort=?10, updated_at=datetime('now')`)
    .bind(id, title, year, clean(b.genre, 60) || null, clean(b.blurb, 600) || null, status,
          clean(b.version, 20) || null, clean(b.min_android, 30) || null, color, Number(b.sort) || 0)
    .run();
  const game = await env.DB.prepare('SELECT * FROM games WHERE id = ?').bind(id).first();
  return json({ ok: true, game });
}

// DELETE /api/admin/games?id=… → remove game and its files
export async function onRequestDelete({ request, env }) {
  const id = new URL(request.url).searchParams.get('id');
  const g = id && await env.DB.prepare('SELECT * FROM games WHERE id = ?').bind(id).first();
  if (!g) return bad('Not found', 404);
  const keys = [g.apk_key, g.cover_key].filter(Boolean);
  if (keys.length) await env.FILES.delete(keys);
  await env.DB.prepare('DELETE FROM games WHERE id = ?').bind(id).run();
  return json({ ok: true });
}
