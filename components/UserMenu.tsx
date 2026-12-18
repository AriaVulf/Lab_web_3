import Link from 'next/link';
import { logoutAction } from '@/app/auth-actions';
import { getSessionUser } from '@/lib/access';

export default async function UserMenu() {
  const user = await getSessionUser();
  if (!user) return <Link href="/login" className="btn btn-sm btn-primary">Войти</Link>;
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm">{user.name} <span className="badge badge-sm">{user.role}</span></span>
      <form action={logoutAction}><button className="btn btn-sm" type="submit">Выйти</button></form>
    </div>
  );
}
