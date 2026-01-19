import type { NextAuthConfig } from 'next-auth';

// Auth configuration that doesn't import db (safe for Edge runtime)
export const authConfig: NextAuthConfig = {
  providers: [], // Providers are configured in auth.ts (Node.js runtime only)
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isPublicRoute = ['/login', '/register'].some(route =>
        nextUrl.pathname === route || nextUrl.pathname.startsWith(route + '/')
      );

      if (isPublicRoute) {
        // Redirect authenticated users away from login/register
        if (isLoggedIn) {
          return Response.redirect(new URL('/', nextUrl));
        }
        return true;
      }

      // Protected routes require authentication
      if (!isLoggedIn) {
        return false; // Will redirect to signIn page
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
};
