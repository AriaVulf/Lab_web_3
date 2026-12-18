import { revalidateTag } from 'next/cache';
import { removeCartService } from '@/lib/cart-service';

// DELETE /api/carts/:id — только администратор: 401 без входа, 403 для роли user
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const result = await removeCartService((await params).id);
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  revalidateTag('carts', 'max');
  return Response.json(result.data);
}
