import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import {
  deleteDbBlog,
  isDbConfigured,
  listDbBlogsPaginated,
  upsertDbBlog,
} from '@/lib/db';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function GET(req: Request) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  if (!isDbConfigured()) {
    return NextResponse.json(
      { success: false, error: 'MySQL is not configured in .env.local.' },
      { status: 500 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const result = await listDbBlogsPaginated({
      page: Number(searchParams.get('page') || 1),
      limit: Number(searchParams.get('limit') || 10),
      search: searchParams.get('search') || '',
      status: searchParams.get('status') || 'all',
    });
    return NextResponse.json({ success: true, posts: result.items, ...result });
  } catch (err) {
    console.error('Admin list blogs error:', err);
    return NextResponse.json({ success: false, error: 'Failed to load blogs.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  if (!isDbConfigured()) {
    return NextResponse.json(
      { success: false, error: 'MySQL is not configured in .env.local.' },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();
    const title = String(body.title || '').trim();
    const rawSlug = String(body.slug || '').trim();
    const slug = slugify(rawSlug || title);

    if (!title || !slug) {
      return NextResponse.json(
        { success: false, error: 'Title and valid slug are required.' },
        { status: 400 }
      );
    }

    const jsonLd = String(body.jsonLd || '').trim();
    if (jsonLd) {
      try {
        JSON.parse(jsonLd);
      } catch {
        return NextResponse.json(
          { success: false, error: 'JSON-LD schema must be valid JSON.' },
          { status: 400 }
        );
      }
    }

    const id = await upsertDbBlog({
      id: body.id ? Number(body.id) : undefined,
      slug,
      title,
      category: String(body.category || 'Skin Tips').trim(),
      excerpt: String(body.excerpt || '').trim(),
      contentHtml: String(body.contentHtml || '').trim(),
      featuredImage: String(body.image || '').trim(),
      author: String(body.author || 'Glore Aesthetic Clinic').trim(),
      readTime: String(body.readTime || '4 min read').trim(),
      publishedDate:
        String(body.dateLong || '').trim() ||
        new Date().toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        }),
      faqs: Array.isArray(body.faqs) ? body.faqs : [],
      seoTitle: String(body.seoTitle || title).trim(),
      seoDescription: String(body.seoDescription || body.excerpt || '').trim(),
      ogTitle: String(body.ogTitle || body.seoTitle || title).trim(),
      ogDescription: String(body.ogDescription || body.seoDescription || '').trim(),
      ogImage: String(body.ogImage || body.image || '').trim(),
      canonicalUrl: String(body.canonicalUrl || '').trim(),
      robots: String(body.robots || 'index, follow').trim(),
      jsonLd,
      status: body.status === 'draft' ? 'draft' : 'published',
    });

    revalidatePath('/blog');
    revalidatePath(`/blog/${slug}`);
    revalidatePath('/sitemap.xml');

    return NextResponse.json({ success: true, id, slug });
  } catch (err) {
    console.error('Admin save blog error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to save blog post. Ensure slug is unique.' },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  return POST(req);
}

export async function DELETE(req: Request) {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  if (!isDbConfigured()) {
    return NextResponse.json(
      { success: false, error: 'MySQL is not configured in .env.local.' },
      { status: 500 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id') || 0);
    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing blog id.' }, { status: 400 });
    }

    await deleteDbBlog(id);
    revalidatePath('/blog');
    revalidatePath('/sitemap.xml');
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Admin delete blog error:', err);
    return NextResponse.json({ success: false, error: 'Failed to delete blog.' }, { status: 500 });
  }
}
