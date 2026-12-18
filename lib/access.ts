import 'server-only';
import { redirect } from 'next/navigation';
import { auth } from './auth';
import { can, type Action, type Role } from './permissions';
import type { Failure } from './result';

export interface SessionUser { id: string; name?: string | null; role: Role }

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  return session?.user ? { id: session.user.id, name: session.user.name, role: session.user.role } : null;
}

/** Серверная проверка для Server Functions и Route Handlers: 401 — не вошёл, 403 — нет прав. */
export async function authorize(action: Action): Promise<{ ok: true; user: SessionUser } | Failure> {
  const user = await getSessionUser();
  if (!user) return { ok: false, status: 401, error: 'Нужно войти в систему' };
  if (!can(user.role, action)) return { ok: false, status: 403, error: 'Недостаточно прав для этого действия' };
  return { ok: true, user };
}

/** Для страниц: анонимного отправляем на вход (redirect). */
export async function requireUser(callbackUrl: string): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  return user;
}
