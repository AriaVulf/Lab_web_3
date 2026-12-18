import 'server-only';
import type { z } from 'zod';
import { getEnv } from './env';

// Для скриншотов состояний загрузки: DEMO_DELAY_MS=2000 в .env.local замедляет каждый запрос к API
const pause = () => (Number(process.env.DEMO_DELAY_MS) > 0 ? new Promise((r) => setTimeout(r, Number(process.env.DEMO_DELAY_MS))) : undefined);

/** Запрос + проверка ответа схемой. null — «не найдено», исключение — ошибка сети или неверный формат. */
export async function api<S extends z.ZodType>(path: string, schema: S, init?: RequestInit): Promise<z.infer<S> | null> {
  await pause();
  const res = await fetch(getEnv().DUMMYJSON_URL + path, init);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`DummyJSON ответил ${res.status}`);
  return schema.parse(await res.json());
}

export const json = (method: string, body: unknown): RequestInit => ({
  method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** Для мутаций: любой неуспешный ответ становится ApiError с текстом, который прислал DummyJSON. */
export async function mutate<S extends z.ZodType>(path: string, schema: S, init: RequestInit): Promise<z.infer<S>> {
  await pause();
  const res = await fetch(getEnv().DUMMYJSON_URL + path, init);
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, typeof body?.message === 'string' ? body.message : `HTTP ${res.status}`);
  }
  return schema.parse(await res.json());
}
