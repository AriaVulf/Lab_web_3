'use server';
import { AuthError } from 'next-auth';
import { signIn, signOut } from '@/lib/auth';
import type { LoginState } from '@/lib/result';
import { callbackUrlSchema, loginSchema } from '@/lib/schemas';

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({ username: formData.get('username'), password: formData.get('password') });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors };
  }
  try {
    await signIn('credentials', { ...parsed.data, redirectTo: callbackUrlSchema.parse(formData.get('callbackUrl') ?? '/') });
  } catch (e) {
    if (e instanceof AuthError) return { error: 'Неверный логин или пароль' };
    throw e; // NEXT_REDIRECT после успешного входа должен пройти дальше
  }
  return {};
}

export async function logoutAction() {
  await signOut({ redirectTo: '/' });
}
