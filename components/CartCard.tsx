'use client';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { deleteCartAction } from '@/app/actions';
import { can, type Role } from '@/lib/permissions';
import { usd, type Cart } from '@/lib/types';
import { useCartsStore } from './StoreProvider';

interface Props { cart: Cart; local: boolean; role: Role | null }

export default function CartCard({ cart, local, role }: Props) {
  const markDeleted = useCartsStore((s) => s.markDeleted);
  const restore = useCartsStore((s) => s.restore);
  const [isPending, start] = useTransition();
  const [error, setError] = useState('');

  const onDelete = () => {
    if (!window.confirm(`Удалить корзину #${cart.id}?`)) return;
    markDeleted(cart.id); // optimistic update
    if (local) return;
    start(async () => {
      const r = await deleteCartAction(cart.id);
      if (!r.ok) { restore(cart.id); setError(r.error); } // откат: сервер отказал (401/403/ошибка)
    });
  };

  return (
    <article className="card card-border bg-base-100">
      <div className="card-body gap-2 p-4">
        <div className="flex items-center justify-between">
          <h3 className="card-title text-base">
            {local ? 'Корзина (новая)' : <Link href={`/carts/${cart.id}`} className="link link-hover">Корзина #{cart.id}</Link>}
            {local && <span className="badge badge-warning badge-sm">локальная</span>}
          </h3>
          <span className="text-sm opacity-70">пользователь {cart.userId}</span>
        </div>
        <ul className="text-sm">
          {cart.products.map((p, i) => (
            <li key={`${p.id}-${i}`} className="flex justify-between gap-2"><span className="truncate">{p.title} × {p.quantity}</span><span>{usd(p.discountedTotal)}</span></li>
          ))}
        </ul>
        {error && <p role="alert" className="text-error text-sm">{error}</p>}
        <div className="flex items-center justify-between">
          <span className="font-semibold">{usd(cart.discountedTotal)}</span>
          <div className="card-actions">
            {!local && can(role, 'update') && <Link href={`/carts/${cart.id}/edit`} className="btn btn-xs">Изменить</Link>}
            {can(role, 'delete') && (
              <button className="btn btn-xs btn-error btn-outline" disabled={isPending} onClick={onDelete}>
                {isPending ? 'Удаляем…' : 'Удалить'}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
