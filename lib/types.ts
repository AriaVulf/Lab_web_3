export type { Cart, CartProduct, CartsPage, ProductOption, CartTotal, CartLine } from './schemas';
export const PAGE_SIZE = 8;
export const usd = (n?: number) => (n == null ? '—' : n.toLocaleString('en-US', { style: 'currency', currency: 'USD' }));

/** Собирает адрес списка из параметров; пустые значения пропускает. */
export function buildQuery(params: Record<string, string | number | undefined>) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') q.set(k, String(v));
  const s = q.toString();
  return s ? `/?${s}` : '/';
}
