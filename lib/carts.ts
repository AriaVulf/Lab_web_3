import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { api, json, mutate } from './dummyjson';
import {
  cartMutationSchema, cartSchema, cartsPageSchema, cartTotalsResponseSchema, deleteResultSchema, productsResponseSchema,
  type Cart, type CartLine, type CartsPage, type CartTotal, type ProductOption,
} from './schemas';

export async function getCarts(limit: number, skip: number, userId?: number): Promise<CartsPage> {
  'use cache';
  cacheLife('minutes');
  cacheTag('carts');
  if (userId) {
    const all = (await api(`/carts/user/${userId}`, cartsPageSchema))?.carts ?? [];
    return { carts: all.slice(skip, skip + limit), total: all.length, skip, limit };
  }
  return (await api(`/carts?limit=${limit}&skip=${skip}`, cartsPageSchema)) ?? { carts: [], total: 0, skip, limit };
}

export async function getCart(id: number): Promise<Cart | null> {
  'use cache';
  cacheLife('minutes');
  cacheTag('carts');
  return api(`/carts/${id}`, cartSchema);
}

export async function getTotals(): Promise<CartTotal[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('carts');
  return (await api('/carts?limit=0&select=discountedTotal', cartTotalsResponseSchema))?.carts ?? [];
}

export async function getProducts(): Promise<ProductOption[]> {
  'use cache';
  cacheLife('hours');
  return (await api('/products?limit=30&select=title,price', productsResponseSchema))?.products ?? [];
}

export const createCart = (userId: number, products: CartLine[]) => mutate('/carts/add', cartMutationSchema, json('POST', { userId, products }));
export const updateCart = (id: number, products: CartLine[]) => mutate(`/carts/${id}`, cartMutationSchema, json('PUT', { merge: false, products }));
export const deleteCart = (id: number) => mutate(`/carts/${id}`, deleteResultSchema, { method: 'DELETE' });
