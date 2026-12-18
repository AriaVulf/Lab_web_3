import { notFound } from 'next/navigation';
import CartDetail from '@/components/CartDetail';
import { getSessionUser } from '@/lib/access';
import { getCart } from '@/lib/carts';
import { idSchema } from '@/lib/schemas';

export default async function CartPage({ params }: { params: Promise<{ id: string }> }) {
  const parsed = idSchema.safeParse((await params).id);
  if (!parsed.success) notFound();
  const cart = await getCart(parsed.data);
  if (!cart) notFound();
  const user = await getSessionUser();
  return <CartDetail cart={cart} role={user?.role ?? null} />;
}
