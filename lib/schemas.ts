import { z } from 'zod';

// ===== Граница 1: ответы DummyJSON (внешние данные) =====
export const cartProductSchema = z.object({
  id: z.number(), title: z.string(), price: z.number(), quantity: z.number(),
  total: z.number(), discountPercentage: z.number(), discountedTotal: z.number(),
});
export const cartSchema = z.object({
  id: z.number(), products: z.array(cartProductSchema), total: z.number(), discountedTotal: z.number(),
  userId: z.number(), totalProducts: z.number(), totalQuantity: z.number(),
});
export const cartsPageSchema = z.object({ carts: z.array(cartSchema), total: z.number(), skip: z.number(), limit: z.number() });
export const productOptionSchema = z.object({ id: z.number(), title: z.string(), price: z.number() });
export const productsResponseSchema = z.object({ products: z.array(productOptionSchema) });
export const cartTotalSchema = z.object({ id: z.number(), discountedTotal: z.number() });
export const cartTotalsResponseSchema = z.object({ carts: z.array(cartTotalSchema) });
export const deleteResultSchema = z.object({ id: z.number() });

// Ответы на создание и изменение приходят неполными (например, без discountedTotal у товара),
// поэтому недостающее достраиваем сами, а итоги считаем по позициям.
const r2 = (n: number) => Math.round(n * 100) / 100;
const lenientProduct = z.object({
  id: z.number(), title: z.string().optional(), price: z.number().default(0), quantity: z.number(),
  total: z.number().optional(), discountPercentage: z.number().default(0), discountedTotal: z.number().optional(),
}).transform((p) => {
  const total = p.total ?? r2(p.price * p.quantity);
  return {
    id: p.id, title: p.title || `Товар #${p.id}`, price: p.price, quantity: p.quantity, total,
    discountPercentage: p.discountPercentage, discountedTotal: p.discountedTotal ?? r2(total * (1 - p.discountPercentage / 100)),
  };
});
export const cartMutationSchema = z.object({ id: z.number(), userId: z.number(), products: z.array(lenientProduct) }).transform((c) => ({
  id: c.id, userId: c.userId, products: c.products,
  total: r2(c.products.reduce((a, p) => a + p.total, 0)),
  discountedTotal: r2(c.products.reduce((a, p) => a + p.discountedTotal, 0)),
  totalProducts: c.products.length,
  totalQuantity: c.products.reduce((a, p) => a + p.quantity, 0),
}));

// ===== Форма и мутации =====
export const MAX_LINES = 30;
export const MAX_USER_ID = 208; // столько пользователей в DummyJSON
export const MAX_UNITS = 100; // правило предметной области: не более 100 единиц товара в одной корзине

export const cartLineSchema = z.object({
  id: z.number({ error: 'Выберите товар' }).int('Выберите товар').min(1, 'Выберите товар'),
  quantity: z.number({ error: 'Введите количество' }).int('Количество — целое число').min(1, 'Количество — от 1').max(99, 'Количество — не больше 99'),
});

const cartBase = z.object({
  userId: z.number({ error: 'Введите ID пользователя' }).int('ID — целое число').min(1, 'ID пользователя — от 1').max(MAX_USER_ID, `ID пользователя — не больше ${MAX_USER_ID}`),
  lines: z.array(cartLineSchema).min(1, 'Добавьте хотя бы один товар').max(MAX_LINES, `Не больше ${MAX_LINES} позиций`),
});

/** Правила, которые зависят от предметной области «корзина». */
function cartRules(value: { lines: { id: number; quantity: number }[] }, ctx: z.RefinementCtx) {
  const seen = new Set<number>();
  value.lines.forEach((line, index) => {
    if (seen.has(line.id)) ctx.addIssue({ code: 'custom', path: ['lines', index, 'id'], message: 'Этот товар уже есть в корзине' });
    seen.add(line.id);
  });
  const units = value.lines.reduce((sum, l) => sum + l.quantity, 0);
  if (units > MAX_UNITS) ctx.addIssue({ code: 'custom', path: ['lines'], message: `В корзине не может быть больше ${MAX_UNITS} единиц товара (сейчас ${units})` });
}

export const cartCreateSchema = cartBase.superRefine(cartRules);
export const cartUpdateSchema = cartBase.extend({ id: z.number().int().min(1) }).superRefine(cartRules);

export const loginSchema = z.object({
  username: z.string({ error: 'Введите логин' }).trim().min(3, 'Логин — не короче 3 символов'),
  password: z.string({ error: 'Введите пароль' }).min(4, 'Пароль — не короче 4 символов'),
});

// ===== Граница 2: параметры URL =====
export const listParamsSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  user: z.coerce.number().int().min(1).optional().catch(undefined),
});
export const idSchema = z.coerce.number().int().min(1);
export const callbackUrlSchema = z.string().regex(/^\/(?!\/)/).catch('/'); // только внутренние пути (защита от open redirect)

// ===== Типы выводятся из схем =====
export type Cart = z.infer<typeof cartSchema>;
export type CartProduct = z.infer<typeof cartProductSchema>;
export type CartsPage = z.infer<typeof cartsPageSchema>;
export type ProductOption = z.infer<typeof productOptionSchema>;
export type CartTotal = z.infer<typeof cartTotalSchema>;
export type CartLine = z.infer<typeof cartLineSchema>;
export type CartCreateInput = z.infer<typeof cartCreateSchema>;
export type CartUpdateInput = z.infer<typeof cartUpdateSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
