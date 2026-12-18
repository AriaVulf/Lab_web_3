'use client';
import { useState, type FormEvent } from 'react';
import { buildQuery } from '@/lib/types';
import { useNavigate } from './useNavigate';

export default function Filters({ user }: { user?: number }) {
  const [value, setValue] = useState(user ? String(user) : '');
  const go = useNavigate();
  const submit = (e: FormEvent) => { e.preventDefault(); go(buildQuery({ user: Number(value) || undefined })); };
  return (
    <form onSubmit={submit} className="flex gap-2">
      <input type="number" min={1} className="input input-bordered flex-1" value={value}
        placeholder="Фильтр: ID пользователя" onChange={(e) => setValue(e.target.value)} />
      <button className="btn btn-primary" type="submit">Найти</button>
      {user && <button className="btn" type="button" onClick={() => { setValue(''); go('/'); }}>Сбросить</button>}
    </form>
  );
}
