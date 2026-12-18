import NextAuth, { type DefaultSession } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import type { Role } from './permissions';
import { loginSchema } from './schemas';
import { verifyCredentials } from './users';

declare module 'next-auth' {
  interface User { role: Role }
  interface Session { user: { id: string; role: Role } & DefaultSession['user'] }
}
declare module '@auth/core/jwt' {
  interface JWT { role: Role; uid: string }
}

// Сессия — JWT в httpOnly-cookie (sameSite=lax, secure на https). В localStorage ничего не хранится.
export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: 'jwt', maxAge: 60 * 60 * 8 },
  pages: { signIn: '/login' },
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      authorize: async (raw) => {
        const parsed = loginSchema.safeParse(raw);
        return parsed.success ? verifyCredentials(parsed.data) : null;
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) { token.role = user.role; token.uid = user.id ?? ''; }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.uid;
      session.user.role = token.role;
      return session;
    },
  },
});
