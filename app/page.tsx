import CartsGrid from '@/components/CartsGrid';
import Filters from '@/components/Filters';
import Pagination from '@/components/Pagination';
import { getSessionUser } from '@/lib/access';
import { getCarts } from '@/lib/carts';
import { listParamsSchema } from '@/lib/schemas';
import { PAGE_SIZE } from '@/lib/types';

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { page, user } = listParamsSchema.parse(await searchParams); // параметры URL проверяет Zod
  const session = await getSessionUser();
  const data = await getCarts(PAGE_SIZE, (page - 1) * PAGE_SIZE, user);
  const pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));

  return (
    <main className="space-y-4">
      <Filters user={user} />
      <CartsGrid carts={data.carts} showLocal={page === 1 && !user} filtered={!!user} role={session?.role ?? null} />
      <Pagination page={page} pages={pages} total={data.total} user={user} />
    </main>
  );
}
