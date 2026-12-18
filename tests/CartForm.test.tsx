import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CartForm from '@/components/CartForm';
import { cart, products, renderWithStore } from './helpers';

const saveCartAction = vi.hoisted(() => vi.fn());
const push = vi.hoisted(() => vi.fn());
vi.mock('@/app/actions', () => ({ saveCartAction, deleteCartAction: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

describe('CartForm', () => {
  beforeEach(() => { saveCartAction.mockReset(); push.mockReset(); });

  it('в режиме изменения показывает данные корзины', () => {
    renderWithStore(<CartForm cart={cart} products={products} defaultUserId={3} />);
    expect(screen.getByRole('heading', { name: 'Изменение корзины #5' })).toBeInTheDocument();
    expect(screen.getByLabelText('Количество 1')).toHaveValue(2);
    expect(screen.getByLabelText('ID пользователя')).toBeDisabled();
  });

  it('показывает сообщение Zod рядом с полем при неверном количестве', async () => {
    renderWithStore(<CartForm cart={null} products={products} defaultUserId={3} />);
    const qty = screen.getByLabelText('Количество 1');
    await userEvent.clear(qty);
    await userEvent.type(qty, '0');
    await userEvent.click(screen.getByRole('button', { name: 'Создать' }));
    expect(await screen.findByText('Количество — от 1')).toBeInTheDocument();
    expect(saveCartAction).not.toHaveBeenCalled();
  });

  it('применяет правило предметной области: больше 100 единиц нельзя', async () => {
    renderWithStore(<CartForm cart={null} products={products} defaultUserId={3} />);
    await userEvent.click(screen.getByRole('button', { name: 'Добавить товар' }));
    await userEvent.selectOptions(screen.getByLabelText('Товар 2'), '2');
    for (const n of [1, 2]) { await userEvent.clear(screen.getByLabelText(`Количество ${n}`)); await userEvent.type(screen.getByLabelText(`Количество ${n}`), '60'); }
    await userEvent.click(screen.getByRole('button', { name: 'Создать' }));
    expect(await screen.findByText(/больше 100 единиц/)).toBeInTheDocument();
  });

  it('не позволяет добавить один товар дважды', async () => {
    renderWithStore(<CartForm cart={null} products={products} defaultUserId={3} />);
    await userEvent.click(screen.getByRole('button', { name: 'Добавить товар' }));
    await userEvent.click(screen.getByRole('button', { name: 'Создать' }));
    expect(await screen.findByText('Этот товар уже есть в корзине')).toBeInTheDocument();
  });

  it('при корректном вводе вызывает Server Function с проверенными данными', async () => {
    saveCartAction.mockResolvedValue({ ok: true, data: { ...cart, id: 51 } });
    renderWithStore(<CartForm cart={null} products={products} defaultUserId={3} />);
    const qty = screen.getByLabelText('Количество 1');
    await userEvent.clear(qty);
    await userEvent.type(qty, '4');
    await userEvent.click(screen.getByRole('button', { name: 'Создать' }));
    await waitFor(() => expect(saveCartAction).toHaveBeenCalledWith({ userId: 3, lines: [{ id: 1, quantity: 4 }] }));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/'));
  });

  it('показывает ошибку сервера, если доступ запрещён', async () => {
    saveCartAction.mockResolvedValue({ ok: false, status: 401, error: 'Нужно войти в систему' });
    renderWithStore(<CartForm cart={null} products={products} defaultUserId={3} />);
    await userEvent.click(screen.getByRole('button', { name: 'Создать' }));
    expect(await screen.findByText('Нужно войти в систему')).toBeInTheDocument();
  });
});
