import { auth } from '@/auth';
import { NextResponse } from 'next/server';

// Routes that don't require authentication
const publicRoutes = ['/login', '/register'];

export default auth((req) => {
  const isAuthenticated = !!req.auth;
  const isPublicRoute = publicRoutes.some(route =>
    req.nextUrl.pathname === route || req.nextUrl.pathname.startsWith(route + '/')
  );

  // Allow access to public routes
  if (isPublicRoute) {
    // If authenticated and trying to access login/register, redirect to home
    if (isAuthenticated) {
      return NextResponse.redirect(new URL('/', req.nextUrl));
    }
    return NextResponse.next();
  }

  // Redirect unauthenticated users to login
  if (!isAuthenticated) {
    const loginUrl = new URL('/login', req.nextUrl);
    loginUrl.searchParams.set('callbackUrl', req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Match all paths except static files and api routes (auth handled separately)
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.svg$).*)',
  ],
};
