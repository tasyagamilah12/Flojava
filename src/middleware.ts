import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const roleCookie = request.cookies.get('flojava_role')?.value;

  // Proteksi rute Admin
  if (pathname.startsWith('/admin') && roleCookie !== 'admin') {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    loginUrl.searchParams.set('requiredRole', 'admin');
    return NextResponse.redirect(loginUrl);
  }

  // Proteksi rute Seller
  if (pathname.startsWith('/seller') && roleCookie !== 'seller') {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    loginUrl.searchParams.set('requiredRole', 'seller');
    return NextResponse.redirect(loginUrl);
  }

  // Proteksi rute RFQ, Keranjang, Checkout & Akun (wajib login)
  if (
    pathname.startsWith('/rfq') ||
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/cart') ||
    pathname.startsWith('/user')
  ) {
    if (!roleCookie) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/seller/:path*',
    '/rfq/:path*',
    '/checkout/:path*',
    '/cart/:path*',
    '/user/:path*',
  ],
};
