import { getProducts } from '@/lib/carts';

// Прокси к DummyJSON: форма загружает варианты товаров отсюда по HTTP
export async function GET() {
  try {
    return Response.json(await getProducts());
  } catch {
    return Response.json({ error: 'Не удалось получить товары' }, { status: 502 });
  }
}
