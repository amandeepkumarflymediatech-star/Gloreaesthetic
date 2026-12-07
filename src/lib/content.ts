import { unstable_noStore as noStore } from 'next/cache';
import { ABOUT_DATA } from '@/data/about';
import { BLOG_CATEGORIES, BLOG_POSTS, getBlogPostBySlug, type BlogPost } from '@/data/blog';
import { HOME_DATA } from '@/data/home';
import {
  getDbBlogBySlug,
  isDbConfigured,
  listDbBlogs,
  listPublicFaqs,
  type DbBlogRecord,
} from './db';

export async function getPublishedBlogs(): Promise<(BlogPost | DbBlogRecord)[]> {
  noStore();
  if (!isDbConfigured()) {
    return BLOG_POSTS;
  }
  try {
    return await listDbBlogs({ includeDrafts: false });
  } catch {
    return BLOG_POSTS;
  }
}

export async function getPublishedBlogBySlug(
  slug: string
): Promise<(BlogPost | DbBlogRecord) | null> {
  noStore();
  if (!isDbConfigured()) {
    return getBlogPostBySlug(slug) ?? null;
  }
  try {
    return await getDbBlogBySlug(slug, { includeDrafts: false });
  } catch {
    return getBlogPostBySlug(slug) ?? null;
  }
}

export async function getPublishedBlogCategories(): Promise<string[]> {
  const posts = await getPublishedBlogs();
  const cats = Array.from(
    new Set(posts.map((p) => p.category.trim()).filter(Boolean))
  );
  return cats.length > 0 ? cats : BLOG_CATEGORIES;
}

export interface PublicFaqItem {
  id?: number;
  question: string;
  answer: string;
}

export async function getPublishedFaqs(
  placement: 'home' | 'about-us'
): Promise<PublicFaqItem[]> {
  noStore();
  const fallback = placement === 'about-us' ? ABOUT_DATA.faqs : HOME_DATA.faqs;
  if (!isDbConfigured()) {
    return fallback;
  }
  try {
    return await listPublicFaqs(placement);
  } catch {
    return fallback;
  }
}
