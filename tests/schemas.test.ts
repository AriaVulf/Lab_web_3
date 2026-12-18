import { describe, expect, it } from 'vitest';
import { can } from '@/lib/permissions';
import { callbackUrlSchema, cartCreateSchema, cartMutationSchema, listParamsSchema, loginSchema } from '@/lib/schemas';

describe('Zod-схемы', () => {
  it('принимает корректную корзину', () => {
    expect(cartCreateSchema.safeParse({ userId: 1, lines: [{ id: 2, quantity: 3 }] }).success).toBe(true);
  });
  it('отклоняет пустую корзину и дробное количество', () => {
    expect(cartCreateSchema.safeParse({ userId: 1, lines: [] }).success).toBe(false);
    expect(cartCreateSchema.safeParse({ userId: 1, lines: [{ id: 2, quantity: 1.5 }] }).success).toBe(false);
  });
  it('отклоняет несуществующего пользователя (в DummyJSON их 208)', () => {
    expect(cartCreateSchema.safeParse({ userId: 209, lines: [{ id: 1, quantity: 1 }] }).success).toBe(false);
  });
  it('неполный ответ API на создание достраивается: итоги считаются по позициям', () => {
    const cart = cartMutationSchema.parse({ id: 51, userId: 3, products: [{ id: 7, price: 10, quantity: 3, discountPercentage: 10 }] });
    expect(cart).toMatchObject({ total: 30, discountedTotal: 27, totalProducts: 1, totalQuantity: 3 });
    expect(cart.products[0].title).toBe('Товар #7');
  });
  it('проверяет логин', () => {
    expect(loginSchema.safeParse({ username: 'ab', password: 'xxxx' }).success).toBe(false);
  });
  it('параметры URL получают значения по умолчанию', () => {
    expect(listParamsSchema.parse({ page: 'abc', user: '-4' })).toEqual({ page: 1, user: undefined });
  });
  it('callbackUrl не допускает внешние адреса', () => {
    expect(callbackUrlSchema.parse('//evil.com')).toBe('/');
    expect(callbackUrlSchema.parse('/carts/5/edit')).toBe('/carts/5/edit');
  });
});

describe('права', () => {
  it('удалять может только администратор', () => {
    expect(can('admin', 'delete')).toBe(true);
    expect(can('user', 'delete')).toBe(false);
    expect(can(null, 'create')).toBe(false);
    expect(can('user', 'update')).toBe(true);
  });
});
