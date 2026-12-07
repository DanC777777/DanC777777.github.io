import { json, publicGame } from '../../lib/api.js';

// GET /api/games  → public game list
export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(
    "SELECT * FROM games ORDER BY CASE status WHEN 'ready' THEN 0 ELSE 1 END, sort, title"
  ).all();
  return json({ games: results.map(publicGame) });
}
