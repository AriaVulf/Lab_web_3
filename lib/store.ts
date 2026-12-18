import { createStore } from 'zustand/vanilla';
import type { Cart } from './types';

/**
 * Клиентское состояние. DummyJSON не сохраняет изменения, поэтому store хранит
 * локальный «слой» поверх серверных данных: изменённые, созданные и удалённые корзины.
 */
export interface CartsState {
  overrides: Record<number, Cart>;
  created: Cart[];
  deleted: number[];
  pending: boolean;          // идёт перезагрузка уже показанных данных (stale state)
  nextLocalId: number;
  upsert: (cart: Cart, isNew: boolean) => void;
  markDeleted: (id: number) => void;
  restore: (id: number) => void;
  setPending: (v: boolean) => void;
}

export const createCartsStore = () =>
  createStore<CartsState>()((set) => ({
    overrides: {}, created: [], deleted: [], pending: false, nextLocalId: 1000,
    upsert: (cart, isNew) =>
      set((s) =>
        isNew
          ? { created: [{ ...cart, id: s.nextLocalId }, ...s.created], nextLocalId: s.nextLocalId + 1 } // API всегда отдаёт один и тот же id
          : { overrides: { ...s.overrides, [cart.id]: cart } },
      ),
    markDeleted: (id) => set((s) => ({ deleted: [...s.deleted, id] })),
    restore: (id) => set((s) => ({ deleted: s.deleted.filter((d) => d !== id) })),
    setPending: (pending) => set({ pending }),
  }));
