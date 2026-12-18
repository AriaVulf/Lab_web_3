import { notFound } from 'next/navigation';
import CartForm from '@/components/CartForm';
import Forbidden from '@/components/Forbidden';
import { requireUser } from '@/lib/access';
import { getCart, getProducts } from '@/lib/carts';
import { can } from '@/lib/permissions';
import { idSchema } from '@/lib/schemas';

export default async function EditCartPage({ params }: { params: Promise<{ id: string }> }) {
  const parsed = idSchema.safeParse((await params).id);
  if (!parsed.success) notFound();
  const user = await requireUser(`/carts/${parsed.data}/edit`);
  if (!can(user.role, 'update')) return <Forbidden />;
  const cart = await getCart(parsed.data);
  if (!cart) notFound();
  return <CartForm cart={cart} products={await getProducts()} defaultUserId={cart.userId} />;
}
