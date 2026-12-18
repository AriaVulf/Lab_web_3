'use client';
import { createContext, useContext, useRef, type ReactNode } from 'react';
import { useStore, type StoreApi } from 'zustand';
import { createCartsStore, type CartsState } from '@/lib/store';

const Ctx = createContext<StoreApi<CartsState> | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const ref = useRef<StoreApi<CartsState> | null>(null);
  if (!ref.current) ref.current = createCartsStore(); // свой store на каждого клиента, не глобальный синглтон
  return <Ctx.Provider value={ref.current}>{children}</Ctx.Provider>;
}

export function useCartsStore<T>(selector: (s: CartsState) => T): T {
  const store = useContext(Ctx);
  if (!store) throw new Error('useCartsStore вне StoreProvider');
  return useStore(store, selector);
}
