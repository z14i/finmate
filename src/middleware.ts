import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextRequest, NextResponse } from 'next/server';


const intlMiddleware = createMiddleware(routing);

function isProtectedRoute(pathname: string): boolean {
  const segments = pathname.split('/').filter(Boolean);
  const pathWithoutLocale = segments.length > 1 && ['en', 'ar'].includes(segments[0]) 
    ? '/' + segments.slice(1).join('/')
    : pathname;
  
  const protectedRoutes = ['/dashboard'];
  const protectedPatterns = ['^/dashboard/'];
  
  if (protectedRoutes.some(route => pathWithoutLocale === route)) {
    return true;
  }
  
  return protectedPatterns.some(pattern => 
    new RegExp(pattern).test(pathWithoutLocale)
  );
}


function isAuthPage(pathname: string): boolean {
  return pathname.includes('/login') || pathname.includes('/register') || pathname.includes('/forgot-password');
}

function getLocaleFromPath(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  return segments.length > 0 && ['en', 'ar'].includes(segments[0]) ? segments[0] : 'en';
}

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith('/_next') || pathname.includes('.')) {
    return NextResponse.next();
  }
  
  if (pathname.startsWith('/api/')) {
    const response = NextResponse.next();
    const host = request.headers.get('host') || 'localhost:3000';
    response.headers.set('x-forwarded-host', host);
    response.headers.set('x-original-host', host);
    return response;
  }

  const accessToken = request.cookies.get('accessToken');
  const refreshToken = request.cookies.get('refreshToken');
  
  const isAuthenticated = !!accessToken || !!refreshToken;
  const locale = getLocaleFromPath(pathname);
  
 
  if (isProtectedRoute(pathname) && !isAuthenticated) {
    
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/login`;
    url.searchParams.set('callbackUrl', encodeURI(request.url));
    return NextResponse.redirect(url);
  }
  
  if (isAuthPage(pathname) && isAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/dashboard`;
    return NextResponse.redirect(url);
  }
  return intlMiddleware(request);
}

export const config = {
  // Match all pathnames except for
  // - … if they start with `/_next` or `/_vercel`
  // - … the ones containing a dot (e.g. `favicon.ico`)
  matcher: '/((?!_next|_vercel|.*\\..*).*)'
};