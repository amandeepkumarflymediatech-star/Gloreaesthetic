import type { MetadataRoute } from 'next';
import { SERVICES } from '@/data/services';
import { SITE_URL } from '@/data/site';
import { getPublishedBlogs } from '@/lib/content';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: {
    path: string;
    changeFrequency: 'weekly' | 'monthly' | 'yearly' | 'daily';
    priority: number;
  }[] = [
    { path: '/', changeFrequency: 'weekly', priority: 1.0 },
    { path: '/about-us', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/skin-treatments', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/brow-services', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/waxing-services', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/gallery', changeFrequency: 'monthly', priority: 0.6 },
    { path: '/contact-us', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/book-appointment', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/privacy-policy', changeFrequency: 'yearly', priority: 0.3 },
    { path: '/terms-conditions', changeFrequency: 'yearly', priority: 0.3 },
    { path: '/blog', changeFrequency: 'daily', priority: 0.8 },
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: new Date('2026-11-29'),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const serviceEntries: MetadataRoute.Sitemap = SERVICES.map((service) => ({
    url: `${SITE_URL}/service/${service.slug}`,
    lastModified: new Date('2026-10-02'),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const posts = await getPublishedBlogs();
  const blogEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: new Date('2026-11-29'),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticEntries, ...serviceEntries, ...blogEntries];
}
