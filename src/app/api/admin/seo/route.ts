import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { deletePageSeo, isDbConfigured, listPageSeoPaginated, upsertPageSeo } from '@/lib/db';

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
    const result = await listPageSeoPaginated({
      page: Number(searchParams.get('page') || 1),
      limit: Number(searchParams.get('limit') || 10),
      search: searchParams.get('search') || '',
    });
    return NextResponse.json({ success: true, pages: result.items, ...result });
  } catch (err) {
    console.error('Admin list SEO error:', err);
    return NextResponse.json({ success: false, error: 'Failed to load SEO records.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  return PUT(req);
}

export async function PUT(req: Request) {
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
    let pagePath = String(body.pagePath || '').trim();
    if (!pagePath) {
      return NextResponse.json(
        { success: false, error: 'Page path is required.' },
        { status: 400 }
      );
    }
    if (!pagePath.startsWith('/')) pagePath = `/${pagePath}`;
    if (pagePath.length > 1 && pagePath.endsWith('/')) {
      pagePath = pagePath.slice(0, -1);
    }

    const jsonLd = String(body.jsonLd || '').trim();
    if (jsonLd) {
      try {
        JSON.parse(jsonLd);
      } catch {
        return NextResponse.json(
          { success: false, error: 'Custom JSON-LD must be valid JSON.' },
          { status: 400 }
        );
      }
    }

    await upsertPageSeo({
      pagePath,
      pageLabel: String(body.pageLabel || pagePath).trim(),
      seoTitle: String(body.seoTitle || '').trim(),
      seoDescription: String(body.seoDescription || '').trim(),
      keywords: String(body.keywords || '').trim(),
      robots: String(body.robots || 'index, follow').trim(),
      canonicalUrl: String(body.canonicalUrl || '').trim(),
      ogTitle: String(body.ogTitle || '').trim(),
      ogDescription: String(body.ogDescription || '').trim(),
      ogImage: String(body.ogImage || '').trim(),
      twitterTitle: String(body.twitterTitle || '').trim(),
      twitterDescription: String(body.twitterDescription || '').trim(),
      twitterImage: String(body.twitterImage || '').trim(),
      jsonLd,
    });

    revalidatePath(pagePath);
    return NextResponse.json({ success: true, pagePath });
  } catch (err) {
    console.error('Admin update SEO error:', err);
    return NextResponse.json({ success: false, error: 'Failed to save SEO data.' }, { status: 500 });
  }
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
      return NextResponse.json({ success: false, error: 'Missing SEO record id.' }, { status: 400 });
    }
    await deletePageSeo(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Admin delete SEO error:', err);
    return NextResponse.json({ success: false, error: 'Failed to delete SEO record.' }, { status: 500 });
  }
}
