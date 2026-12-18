import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { StoreProvider } from '@/components/StoreProvider';
import type { Cart } from '@/lib/types';

export const renderWithStore = (ui: ReactElement) => render(<StoreProvider>{ui}</StoreProvider>);

export const cart: Cart = {
  id: 5, userId: 3, total: 100, discountedTotal: 90, totalProducts: 1, totalQuantity: 2,
  products: [{ id: 1, title: 'Essence Mascara', price: 50, quantity: 2, total: 100, discountPercentage: 10, discountedTotal: 90 }],
};
export const products = [{ id: 1, title: 'Essence Mascara', price: 50 }, { id: 2, title: 'Red Lipstick', price: 13 }];
