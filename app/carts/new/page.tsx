import CartForm from '@/components/CartForm';
import Forbidden from '@/components/Forbidden';
import { requireUser } from '@/lib/access';
import { getProducts } from '@/lib/carts';
import { can } from '@/lib/permissions';

export default async function NewCartPage() {
  const user = await requireUser('/carts/new'); // анонимный → редирект на /login
  if (!can(user.role, 'create')) return <Forbidden />;
  return <CartForm cart={null} products={await getProducts()} defaultUserId={Number(user.id) || 1} />;
}
