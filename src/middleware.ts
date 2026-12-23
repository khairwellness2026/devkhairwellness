import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { DEFAULT_LOCALE } from '@/lib/i18n/config';

const BARE_PUBLIC_PREFIXES = [
  '/about',
  '/departments',
  '/doctors',
  '/gallery',
  '/locations',
  '/contact',
  '/privacy-policy',
  '/terms-of-service',
];

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // 1. Redirect unlocalized public routes (e.g. /contact -> /en/contact) so bare links never 404
  const matchesBarePublic = BARE_PUBLIC_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (matchesBarePublic) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = `/${DEFAULT_LOCALE}${pathname}`;
    return NextResponse.redirect(redirectUrl, 307);
  }

  // 2. Enforce Supabase Auth session refresh & guard on /admin/*
  if (pathname.startsWith('/admin')) {
    let response = NextResponse.next({
      request: {
        headers: request.headers,
      },
    });

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

    if (!supabaseUrl || !supabaseAnonKey) {
      if (pathname !== '/admin/login') {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = '/admin/login';
        return NextResponse.redirect(loginUrl);
      }
      return response;
    }

    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const isLoginPage = pathname === '/admin/login';

    if (!user && !isLoginPage) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/admin/login';
      if (pathname !== '/admin') {
        loginUrl.searchParams.set('next', `${pathname}${search}`);
      }
      return NextResponse.redirect(loginUrl);
    }

    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/about/:path*',
    '/departments/:path*',
    '/doctors/:path*',
    '/gallery/:path*',
    '/locations/:path*',
    '/contact/:path*',
    '/privacy-policy/:path*',
    '/terms-of-service/:path*',
  ],
};
