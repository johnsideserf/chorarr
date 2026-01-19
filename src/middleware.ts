import NextAuth from 'next-auth';
import { authConfig } from './auth.config';

// Use auth config without providers (no db import for Edge runtime)
const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  matcher: [
    // Match all paths except static files and api routes (auth handled separately)
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.svg$).*)',
  ],
};
