import { unstable_noStore as noStore } from 'next/cache';
import { BLOG_CATEGORIES, BLOG_POSTS, getBlogPostBySlug, type BlogPost } from '@/data/blog';
import { getDbBlogBySlug, isDbConfigured, listDbBlogs, type DbBlogRecord } from './db';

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
