import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  sanitizeNextPath,
  verifySessionToken,
} from '@/lib/auth-server';

const PROTECTED_ROUTES = ['/checkout', '/book-class'];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = verifySessionToken(token);

  const isProtected = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isProtected && !user) {
    const intendedUrl = `${pathname}${search}`;
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', intendedUrl);
    return NextResponse.redirect(loginUrl);
  }

  // Skip login step if already authenticated with a complete profile and a ?next= target is set
  if (pathname === '/login' && user && user.profileCompleted !== false) {
    const nextParam = request.nextUrl.searchParams.get('next');
    if (nextParam) {
      const target = sanitizeNextPath(nextParam);
      return NextResponse.redirect(new URL(target, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/checkout/:path*', '/book-class/:path*', '/login'],
};
