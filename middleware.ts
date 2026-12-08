import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const secretKey = new TextEncoder().encode(process.env.JWT_SECRET!);

export async function middleware(req: NextRequest) {
  const token = req.cookies.get('katalog_session')?.value;
  const { pathname } = req.nextUrl;

  // Proteksi semua route di bawah /dashboard
  if (pathname.startsWith('/dashboard')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    try {
      await jwtVerify(token, secretKey);
      return NextResponse.next();
    } catch {
      // Token expired atau tidak valid
      const response = NextResponse.redirect(new URL('/login', req.url));
      response.cookies.delete('katalog_session');
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};