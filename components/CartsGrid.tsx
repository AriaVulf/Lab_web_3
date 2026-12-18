'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import { can, type Role } from '@/lib/permissions';
import type { Cart } from '@/lib/types';
import CartCard from './CartCard';
import { useCartsStore } from './StoreProvider';

interface Props { carts: Cart[]; showLocal: boolean; filtered: boolean; role: Role | null }

export default function CartsGrid({ carts, showLocal, filtered, role }: Props) {
  const overrides = useCartsStore((s) => s.overrides);
  const created = useCartsStore((s) => s.created);
  const deleted = useCartsStore((s) => s.deleted);
  const pending = useCartsStore((s) => s.pending);

  const items = useMemo(() => {
    const base = carts.map((c) => overrides[c.id] ?? c);
    return (showLocal ? [...created, ...base] : base).filter((c) => !deleted.includes(c.id));
  }, [carts, overrides, created, deleted, showLocal]);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm opacity-70" aria-live="polite">{pending ? 'Обновляем список…' : ' '}</span>
        {can(role, 'create')
          ? <Link href="/carts/new" className="btn btn-primary btn-sm">Новая корзина</Link>
          : <Link href="/login" className="link text-sm">Войдите, чтобы создавать и изменять корзины</Link>}
      </div>
      {items.length === 0 ? (
        <div className="card bg-base-100"><div className="card-body items-center text-center">
          <p>{filtered ? 'У этого пользователя нет корзин.' : 'Корзин здесь нет.'}</p>
        </div></div>
      ) : (
        <div className={`grid gap-3 transition-opacity sm:grid-cols-2 ${pending ? 'opacity-50' : ''}`} aria-busy={pending}>
          {items.map((c) => <CartCard key={c.id} cart={c} local={c.id >= 1000} role={role} />)}
        </div>
      )}
    </section>
  );
}
