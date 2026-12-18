import Link from 'next/link';
import { Suspense, type ReactNode } from 'react';
import { StoreProvider } from '@/components/StoreProvider';
import UserMenu from '@/components/UserMenu';
import './globals.css';

export const metadata = { title: 'Корзины — Next.js', description: 'Лабораторная работа 3' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" data-theme="winter">
      <body className="min-h-screen bg-base-200">
        <header className="navbar bg-base-100 px-4">
          <Link href="/" className="flex-1 text-xl font-bold">Корзины</Link>
          <Suspense fallback={<div className="skeleton h-8 w-32" />}><UserMenu /></Suspense>
        </header>
        <StoreProvider>
          <div className="mx-auto max-w-6xl p-4">{children}</div>
        </StoreProvider>
      </body>
    </html>
  );
}
