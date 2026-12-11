'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { hasInvalidHash, hasInvalidPathname } from '@/lib/url-validation';

export function UrlGuard() {
  const pathname = usePathname();

  useEffect(() => {
    const check = () => {
      const { pathname: currentPath, hash, href } = window.location;
      if (currentPath === '/404') return;

      if (hasInvalidPathname(currentPath) || hasInvalidHash(href, hash)) {
        window.location.replace('/404');
      }
    };

    check();
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, [pathname]);

  return null;
}
