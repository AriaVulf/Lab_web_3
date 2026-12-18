import { redirect } from 'next/navigation';
import LoginForm from '@/components/LoginForm';
import { getSessionUser } from '@/lib/access';
import { callbackUrlSchema } from '@/lib/schemas';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const callbackUrl = callbackUrlSchema.parse((await searchParams).callbackUrl ?? '/');
  if (await getSessionUser()) redirect(callbackUrl);
  return <LoginForm callbackUrl={callbackUrl} />;
}
