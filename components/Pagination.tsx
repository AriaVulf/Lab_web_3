'use client';
import { buildQuery } from '@/lib/types';
import { useNavigate } from './useNavigate';

interface Props { page: number; pages: number; total: number; user?: number }

export default function Pagination({ page, pages, total, user }: Props) {
  const go = useNavigate();
  const href = (p: number) => buildQuery({ page: p > 1 ? p : undefined, user });
  return (
    <nav className="flex items-center justify-between" aria-label="Пагинация">
      <button className="btn btn-sm" disabled={page <= 1} onClick={() => go(href(page - 1))}>← Назад</button>
      <span className="text-sm opacity-70">Страница {Math.min(page, pages)} из {pages} · всего корзин: {total}</span>
      <button className="btn btn-sm" disabled={page >= pages} onClick={() => go(href(page + 1))}>Вперёд →</button>
    </nav>
  );
}
