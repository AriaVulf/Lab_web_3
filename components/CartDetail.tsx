'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { deleteCartAction } from '@/app/actions';
import { can, type Role } from '@/lib/permissions';
import { usd, type Cart } from '@/lib/types';
import { useCartsStore } from './StoreProvider';

export default function CartDetail({ cart: serverCart, role }: { cart: Cart; role: Role | null }) {
  const router = useRouter();
  const cart = useCartsStore((s) => s.overrides[serverCart.id]) ?? serverCart;
  const markDeleted = useCartsStore((s) => s.markDeleted);
  const deleted = useCartsStore((s) => s.deleted.includes(serverCart.id));
  const [error, setError] = useState('');
  const [isPending, start] = useTransition();

  const onDelete = () => {
    if (!window.confirm(`Удалить корзину #${cart.id}?`)) return;
    start(async () => {
      const r = await deleteCartAction(cart.id);
      if (r.ok) { markDeleted(cart.id); router.push('/'); } else setError(r.error);
    });
  };

  if (deleted) return <p className="p-6 text-center">Корзина удалена. <Link href="/" className="link">К списку</Link></p>;

  return (
    <article className="card bg-base-100"><div className="card-body">
      <Link href="/" className="link text-sm">← К списку</Link>
      <h1 className="card-title">Корзина #{cart.id} · пользователь {cart.userId}</h1>
      <div className="overflow-x-auto">
        <table className="table">
          <thead><tr><th>Товар</th><th>Цена</th><th>Кол-во</th><th>Скидка</th><th>Итого</th></tr></thead>
          <tbody>
            {cart.products.map((p, i) => (
              <tr key={`${p.id}-${i}`}><td>{p.title}</td><td>{usd(p.price)}</td><td>{p.quantity}</td><td>{p.discountPercentage}%</td><td>{usd(p.discountedTotal)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>Позиций: {cart.totalProducts}, единиц: {cart.totalQuantity}. Без скидки {usd(cart.total)}, <b>со скидкой {usd(cart.discountedTotal)}</b>.</p>
      {error && <p role="alert" className="text-error text-sm">{error}</p>}
      <div className="card-actions">
        {can(role, 'update') && <Link href={`/carts/${cart.id}/edit`} className="btn btn-sm">Изменить</Link>}
        {can(role, 'delete') && <button className="btn btn-sm btn-error btn-outline" disabled={isPending} onClick={onDelete}>{isPending ? 'Удаляем…' : 'Удалить'}</button>}
      </div>
    </div></article>
  );
}
