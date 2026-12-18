import { z } from 'zod';
import { assertAuthEnv, getEnv } from './env';
import type { LoginInput } from './schemas';

const loginResponse = z.object({ id: z.number().int(), firstName: z.string(), lastName: z.string() });
const roleResponse = z.object({ role: z.string() });

/** Проверяет логин и пароль в DummyJSON. accessToken сервиса НЕ сохраняем: сессии он не нужен. */
export async function verifyCredentials({ username, password }: LoginInput) {
  assertAuthEnv();
  const base = getEnv().DUMMYJSON_URL;
  const res = await fetch(`${base}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, expiresInMins: 30 }), cache: 'no-store',
  });
  if (res.status === 400 || res.status === 401) return null;
  if (!res.ok) throw new Error(`Вход: DummyJSON ответил ${res.status}`);
  const user = loginResponse.parse(await res.json());

  // роль лежит в профиле пользователя: admin остаётся admin, moderator и user → user
  const profile = await fetch(`${base}/users/${user.id}?select=role`, { cache: 'no-store' });
  const role = profile.ok ? roleResponse.parse(await profile.json()).role : 'user';
  return { id: String(user.id), name: `${user.firstName} ${user.lastName}`, role: role === 'admin' ? ('admin' as const) : ('user' as const) };
}
