const VALID_PATH_REGEX = /^\/[A-Za-z0-9/._-]*$/;
const VALID_HASH_REGEX = /^#[A-Za-z0-9_-]+$/;
const DISALLOWED_PUBLIC_QUERY_CHARS = /[<>{}|\\^`~$@#*;!]/;

/**
 * Returns true when a URL pathname contains consecutive slashes (e.g. //, ///)
 * or unexpected special/encoded characters outside [A-Za-z0-9/._-].
 */
export function hasInvalidPathname(pathname: string): boolean {
  if (pathname === '/404' || pathname.startsWith('/_next/')) {
    return false;
  }
  return /\/\/+/.test(pathname) || !VALID_PATH_REGEX.test(pathname);
}

/**
 * Returns true when a public query string has malformed percent-encoding
 * or disallowed special characters.
 */
export function hasInvalidPublicQuery(pathname: string, search: string): boolean {
  if (!search || pathname.startsWith('/admin')) {
    return false;
  }
  try {
    const decoded = decodeURIComponent(search);
    return DISALLOWED_PUBLIC_QUERY_CHARS.test(decoded);
  } catch {
    return true;
  }
}

/**
 * Returns true when the browser hash fragment is empty (e.g. trailing "#")
 * or contains special characters (e.g. "##", "#@!").
 */
export function hasInvalidHash(href: string, hash: string): boolean {
  const hashIndex = href.indexOf('#');
  if (hashIndex === -1) {
    return false;
  }
  return !hash || !VALID_HASH_REGEX.test(hash);
}
