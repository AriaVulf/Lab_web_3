import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

// Только удобный редирект. Настоящая проверка прав выполняется на сервере (lib/access.ts).
export const proxy = auth((req) => {
  if (!req.auth) {
    const url = new URL('/login', req.nextUrl.origin);
    url.searchParams.set('callbackUrl', req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
});

export const config = { matcher: ['/carts/new', '/carts/:id/edit'] };
