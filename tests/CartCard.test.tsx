import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CartCard from '@/components/CartCard';
import { cart, renderWithStore } from './helpers';

const deleteCartAction = vi.hoisted(() => vi.fn());
vi.mock('@/app/actions', () => ({ deleteCartAction, saveCartAction: vi.fn() }));

describe('CartCard', () => {
  beforeEach(() => { deleteCartAction.mockReset(); vi.spyOn(window, 'confirm').mockReturnValue(true); });

  it('показывает данные корзины', () => {
    renderWithStore(<CartCard cart={cart} local={false} role="user" />);
    expect(screen.getByRole('link', { name: 'Корзина #5' })).toBeInTheDocument();
    expect(screen.getByText('Essence Mascara × 2')).toBeInTheDocument();
    expect(screen.getByText('пользователь 3')).toBeInTheDocument();
  });

  it('обычный пользователь не видит кнопку удаления, но видит «Изменить»', () => {
    renderWithStore(<CartCard cart={cart} local={false} role="user" />);
    expect(screen.queryByRole('button', { name: 'Удалить' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Изменить' })).toBeInTheDocument();
  });

  it('аноним не видит ни изменения, ни удаления', () => {
    renderWithStore(<CartCard cart={cart} local={false} role={null} />);
    expect(screen.queryByRole('link', { name: 'Изменить' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Удалить' })).not.toBeInTheDocument();
  });

  it('администратор видит удаление и может его вызвать', async () => {
    deleteCartAction.mockResolvedValue({ ok: true, data: { id: 5 } });
    renderWithStore(<CartCard cart={cart} local={false} role="admin" />);
    await userEvent.click(screen.getByRole('button', { name: 'Удалить' }));
    await waitFor(() => expect(deleteCartAction).toHaveBeenCalledWith(5));
  });

  it('показывает ошибку доступа, если сервер ответил отказом', async () => {
    deleteCartAction.mockResolvedValue({ ok: false, status: 403, error: 'Недостаточно прав для этого действия' });
    renderWithStore(<CartCard cart={cart} local={false} role="admin" />);
    await userEvent.click(screen.getByRole('button', { name: 'Удалить' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Недостаточно прав');
  });
});
