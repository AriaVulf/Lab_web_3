import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import CartsGrid from '@/components/CartsGrid';
import { cart, renderWithStore } from './helpers';

vi.mock('@/app/actions', () => ({ deleteCartAction: vi.fn(), saveCartAction: vi.fn() }));

describe('CartsGrid', () => {
  it('аноним видит предложение войти вместо кнопки создания', () => {
    renderWithStore(<CartsGrid carts={[cart]} showLocal filtered={false} role={null} />);
    expect(screen.getByRole('link', { name: /Войдите/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Новая корзина' })).not.toBeInTheDocument();
  });

  it('пользователь видит кнопку создания', () => {
    renderWithStore(<CartsGrid carts={[cart]} showLocal filtered={false} role="user" />);
    expect(screen.getByRole('link', { name: 'Новая корзина' })).toHaveAttribute('href', '/carts/new');
  });

  it('пустой список показывается как обычное сообщение, а не ошибка', () => {
    renderWithStore(<CartsGrid carts={[]} showLocal={false} filtered role="user" />);
    expect(screen.getByText('У этого пользователя нет корзин.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
