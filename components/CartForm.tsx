'use client';
import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition, type FormEvent } from 'react';
import { saveCartAction } from '@/app/actions';
import { issuesToMap, toIssues } from '@/lib/result';
import { cartCreateSchema, cartUpdateSchema } from '@/lib/schemas';
import { MAX_USER_ID } from '@/lib/schemas';
import type { Cart, ProductOption } from '@/lib/types';
import { useCartsStore } from './StoreProvider';

interface Props { cart: Cart | null; products: ProductOption[]; defaultUserId: number }
interface Row { rid: number; id: number; quantity: string }

export default function CartForm({ cart, products, defaultUserId }: Props) {
  const router = useRouter();
  const upsert = useCartsStore((s) => s.upsert);
  const rid = useRef(0);
  const [userId, setUserId] = useState(String(cart?.userId ?? defaultUserId));
  const [rows, setRows] = useState<Row[]>(() =>
    (cart ? cart.products.map((p) => ({ id: p.id, quantity: p.quantity })) : [{ id: products[0]?.id ?? 0, quantity: 1 }])
      .map((p) => ({ rid: rid.current++, id: p.id, quantity: String(p.quantity) })));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isPending, start] = useTransition();

  // в списке есть и товары корзины, даже если их нет среди первых 30 товаров каталога
  const options = [...products];
  cart?.products.forEach((p) => { if (!options.some((o) => o.id === p.id)) options.push({ id: p.id, title: p.title, price: p.price }); });

  const patch = (r: number, p: Partial<Row>) => setRows((prev) => prev.map((x) => (x.rid === r ? { ...x, ...p } : x)));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const input = {
      ...(cart ? { id: cart.id } : {}),
      userId: Number(userId),
      lines: rows.map((r) => ({ id: r.id, quantity: Number(r.quantity) })),
    };
    // клиентская проверка — только для удобства; сервер проверит те же данные заново
    const parsed = (cart ? cartUpdateSchema : cartCreateSchema).safeParse(input);
    if (!parsed.success) return setErrors(issuesToMap(toIssues(parsed.error)));
    setErrors({});
    start(async () => {
      const res = await saveCartAction(parsed.data);
      if (res.ok) { upsert(res.data, !cart); router.push('/'); }
      else setErrors(res.issues ? issuesToMap(res.issues) : { _form: res.error });
    });
  };

  const Err = ({ k }: { k: string }) => (errors[k] ? <p role="alert" className="text-error text-sm">{errors[k]}</p> : null);

  return (
    <form onSubmit={submit} noValidate className="card mx-auto max-w-xl bg-base-100"><div className="card-body gap-3">
      <h1 className="card-title">{cart ? `Изменение корзины #${cart.id}` : 'Новая корзина'}</h1>
      <div>
        <label htmlFor="userId" className="label-text mb-1 block">ID пользователя</label>
        <input id="userId" type="number" min={1} max={MAX_USER_ID} className="input input-bordered w-full" value={userId} disabled={!!cart}
          onChange={(e) => setUserId(e.target.value)} />
        <p className="text-xs opacity-60">От 1 до {MAX_USER_ID} (столько пользователей в DummyJSON)</p>
        <Err k="userId" />
      </div>
      {rows.map((r, i) => (
        <div key={r.rid}>
          <div className="flex gap-2">
            <select aria-label={`Товар ${i + 1}`} className="select select-bordered flex-1" value={r.id}
              onChange={(e) => patch(r.rid, { id: Number(e.target.value) })}>
              {options.map((o) => <option key={o.id} value={o.id}>{o.title} — ${o.price}</option>)}
            </select>
            <input aria-label={`Количество ${i + 1}`} type="number" className="input input-bordered w-24" value={r.quantity}
              onChange={(e) => patch(r.rid, { quantity: e.target.value })} />
            <button type="button" className="btn btn-square btn-ghost" aria-label={`Убрать товар ${i + 1}`}
              onClick={() => setRows((prev) => prev.filter((x) => x.rid !== r.rid))}>✕</button>
          </div>
          <Err k={`lines.${i}.id`} /><Err k={`lines.${i}.quantity`} />
        </div>
      ))}
      <Err k="lines" />
      <button type="button" className="btn btn-sm self-start" disabled={options.length === 0}
        onClick={() => setRows((prev) => [...prev, { rid: rid.current++, id: options[0].id, quantity: '1' }])}>Добавить товар</button>
      <Err k="_form" />
      <div className="card-actions justify-end">
        <button type="button" className="btn" onClick={() => router.push('/')}>Отмена</button>
        <button type="submit" className="btn btn-primary" disabled={isPending}>
          {isPending ? 'Сохраняем…' : cart ? 'Сохранить' : 'Создать'}
        </button>
      </div>
    </div></form>
  );
}
