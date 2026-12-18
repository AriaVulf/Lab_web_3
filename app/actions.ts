'use server';
import { updateTag } from 'next/cache';
import { removeCartService, saveCartService } from '@/lib/cart-service';
import type { Result } from '@/lib/result';
import type { Cart } from '@/lib/schemas';

export async function saveCartAction(input: unknown): Promise<Result<Cart>> {
  const result = await saveCartService(input);
  if (result.ok) updateTag('carts');
  return result;
}

export async function deleteCartAction(id: unknown): Promise<Result<{ id: number }>> {
  const result = await removeCartService(id);
  if (result.ok) updateTag('carts');
  return result;
}
