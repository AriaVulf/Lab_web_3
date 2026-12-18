'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useTransition } from 'react';
import { useCartsStore } from './StoreProvider';

/** Навигация в transition: старые данные остаются на экране, а флаг pending уходит в store. */
export function useNavigate() {
  const router = useRouter();
  const [isPending, start] = useTransition();
  const setPending = useCartsStore((s) => s.setPending);
  useEffect(() => { setPending(isPending); }, [isPending, setPending]);
  return (href: string) => start(() => router.push(href));
}
