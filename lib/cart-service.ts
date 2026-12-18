import 'server-only';
import { authorize } from './access';
import { createCart, deleteCart, updateCart } from './carts';
import { ApiError } from './dummyjson';
import { toIssues, type Failure, type Result } from './result';
import { cartCreateSchema, cartUpdateSchema, idSchema, type Cart } from './schemas';

/** Превращает ошибку API в понятный отказ: текст сервера данных показываем пользователю. */
function failure(e: unknown): Failure {
  if (e instanceof ApiError) {
    return { ok: false, status: e.status === 404 ? 404 : e.status < 500 ? 400 : 502, error: `Сервер данных отклонил запрос: ${e.message}` };
  }
  return { ok: false, status: 502, error: 'Сервис данных недоступен. Попробуйте позже.' };
}

/** Общая бизнес-логика: её вызывают и Server Function, и Route Handler. Порядок: права → валидация → API. */
export async function saveCartService(input: unknown): Promise<Result<Cart>> {
  const isUpdate = typeof input === 'object' && input !== null && 'id' in input && input.id !== undefined;
  const access = await authorize(isUpdate ? 'update' : 'create');
  if (!access.ok) return access;

  try {
    if (isUpdate) {
      const parsed = cartUpdateSchema.safeParse(input);
      if (!parsed.success) return { ok: false, status: 400, error: 'Проверьте данные формы', issues: toIssues(parsed.error) };
      return { ok: true, data: await updateCart(parsed.data.id, parsed.data.lines) };
    }
    const parsed = cartCreateSchema.safeParse(input);
    if (!parsed.success) return { ok: false, status: 400, error: 'Проверьте данные формы', issues: toIssues(parsed.error) };
    return { ok: true, data: await createCart(parsed.data.userId, parsed.data.lines) };
  } catch (e) {
    return failure(e);
  }
}

export async function removeCartService(rawId: unknown): Promise<Result<{ id: number }>> {
  const access = await authorize('delete');
  if (!access.ok) return access;
  const id = idSchema.safeParse(rawId);
  if (!id.success) return { ok: false, status: 400, error: 'Некорректный ID', issues: toIssues(id.error) };
  try {
    await deleteCart(id.data);
    return { ok: true, data: { id: id.data } };
  } catch (e) {
    return failure(e);
  }
}
