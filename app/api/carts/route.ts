import { getCarts } from '@/lib/carts';
import { PAGE_SIZE } from '@/lib/types';

// GET /api/carts?limit=8&skip=0&user=5 — та же функция getCarts, что и в странице
export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  const limit = Math.min(50, Math.max(1, Number(p.get('limit')) || PAGE_SIZE));
  const skip = Math.max(0, Number(p.get('skip')) || 0);
  const user = Number(p.get('user')) || undefined;
  try {
    return Response.json(await getCarts(limit, skip, user));
  } catch {
    return Response.json({ error: 'Не удалось получить корзины' }, { status: 502 });
  }
}
