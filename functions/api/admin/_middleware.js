import { bad, isAdmin } from '../../../lib/api.js';

// Every /api/admin/* call needs:  Authorization: Bearer <ADMIN_PASSWORD>
export async function onRequest({ request, env, next }) {
  if (!isAdmin(request, env)) return bad('Wrong password', 401);
  return next();
}
