'use client';
import { useActionState } from 'react';
import { loginAction } from '@/app/auth-actions';
import type { LoginState } from '@/lib/result';

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <form action={action} className="card mx-auto max-w-sm bg-base-100"><div className="card-body gap-3">
      <h1 className="card-title">Вход</h1>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <label className="block">
        <span className="label-text mb-1 block">Логин</span>
        <input name="username" className="input input-bordered w-full" autoComplete="username" />
        {state.fieldErrors?.username && <p role="alert" className="text-error text-sm">{state.fieldErrors.username}</p>}
      </label>
      <label className="block">
        <span className="label-text mb-1 block">Пароль</span>
        <input name="password" type="password" className="input input-bordered w-full" autoComplete="current-password" />
        {state.fieldErrors?.password && <p role="alert" className="text-error text-sm">{state.fieldErrors.password}</p>}
      </label>
      {state.error && <p role="alert" className="text-error text-sm">{state.error}</p>}
      <button className="btn btn-primary" type="submit" disabled={pending}>{pending ? 'Входим…' : 'Войти'}</button>
    </div></form>
  );
}
