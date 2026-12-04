import type { Metadata } from 'next';
import { unstable_noStore as noStore } from 'next/cache';
import { buildPageMetadata, BUSINESS_INFO, SITE_URL } from '@/data/site';
import { getPageSeoByPath, isDbConfigured } from './db';

export async function getDynamicPageMetadata(
  pathname: string,
  fallback: {
    title: string;
    description: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
    type?: 'website' | 'article';
  }
): Promise<Metadata> {
  noStore();
  const base = buildPageMetadata({
    ...fallback,
    pathname,
  });

  if (!isDbConfigured()) return base;

  try {
    const row = await getPageSeoByPath(pathname);
    if (!row) return base;

    const canonicalUrl =
      row.canonicalUrl || `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
    const title = row.seoTitle || fallback.title;
    const description = row.seoDescription || fallback.description;
    const ogTitle = row.ogTitle || title;
    const ogDescription = row.ogDescription || description;
    const ogImage = row.ogImage || fallback.ogImage || BUSINESS_INFO.defaultOgImage;
    const twitterTitle = row.twitterTitle || ogTitle;
    const twitterDescription = row.twitterDescription || ogDescription;
    const twitterImage = row.twitterImage || ogImage;
    const robotsLower = (row.robots || 'index, follow').toLowerCase();

    return {
      title,
      description,
      keywords: row.keywords ? row.keywords.split(',').map((k) => k.trim()).filter(Boolean) : undefined,
      robots: {
        index: !robotsLower.includes('noindex'),
        follow: !robotsLower.includes('nofollow'),
      },
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        type: fallback.type || 'website',
        siteName: BUSINESS_INFO.name,
        title: ogTitle,
        description: ogDescription,
        url: canonicalUrl,
        images: [{ url: ogImage }],
      },
      twitter: {
        card: 'summary_large_image',
        title: twitterTitle,
        description: twitterDescription,
        images: [twitterImage],
      },
    };
  } catch {
    return base;
  }
}

export async function getDynamicCustomJsonLd(pathname: string): Promise<unknown | null> {
  noStore();
  if (!isDbConfigured()) return null;
  try {
    const row = await getPageSeoByPath(pathname);
    if (!row?.jsonLd?.trim()) return null;
    return JSON.parse(row.jsonLd);
  } catch {
    return null;
  }
}
