import { NextResponse, type NextRequest } from 'next/server';
import { hasInvalidPathname, hasInvalidPublicQuery } from '@/lib/url-validation';

function isInvalidRequestUrl(request: NextRequest): boolean {
  let rawPathname = request.nextUrl.pathname;
  try {
    rawPathname = new URL(request.url).pathname;
  } catch {
    return true;
  }

  return (
    hasInvalidPathname(rawPathname) ||
    hasInvalidPublicQuery(rawPathname, request.nextUrl.search)
  );
}

export function proxy(request: NextRequest) {
  if (isInvalidRequestUrl(request)) {
    return NextResponse.rewrite(new URL('/404', request.url), { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api/|_next/static/|_next/image/|assets/|external/|favicon\\.ico|robots\\.txt|sitemap\\.xml|llms\\.txt).*)',
  ],
};
