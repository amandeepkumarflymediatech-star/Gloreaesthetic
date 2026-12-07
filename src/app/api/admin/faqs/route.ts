import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import {
  deleteDbFaq,
  isDbConfigured,
  listAdminFaqsPaginated,
  upsertDbFaq,
  type FaqPlacement,
} from '@/lib/db';

function parsePlacement(raw: unknown): FaqPlacement {
  const value = String(raw || '').trim();
  if (value === 'about-us' || value === 'both') return value;
  return 'home';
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
    const result = await listAdminFaqsPaginated({
      page: Number(searchParams.get('page') || 1),
      limit: Number(searchParams.get('limit') || 10),
      search: searchParams.get('search') || '',
      placement: searchParams.get('placement') || 'all',
      status: searchParams.get('status') || 'all',
    });
    return NextResponse.json({ success: true, faqs: result.items, ...result });
  } catch (err) {
    console.error('Admin list faqs error:', err);
    return NextResponse.json({ success: false, error: 'Failed to load FAQs.' }, { status: 500 });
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
    const question = String(body.question || '').trim();
    const answer = String(body.answer || '').trim();

    if (question.length < 3 || answer.length < 3) {
      return NextResponse.json(
        { success: false, error: 'Both question and answer are required.' },
        { status: 400 }
      );
    }

    const parsedOrder = Number(body.sortOrder);
    const sortOrder = Number.isFinite(parsedOrder) ? Math.trunc(parsedOrder) : 0;

    const id = await upsertDbFaq({
      id: body.id ? Number(body.id) : undefined,
      question,
      answer,
      pagePlacement: parsePlacement(body.pagePlacement),
      sortOrder,
      status: body.status === 'draft' ? 'draft' : 'published',
    });

    revalidatePath('/');
    revalidatePath('/about-us');

    return NextResponse.json({ success: true, id });
  } catch (err) {
    console.error('Admin save faq error:', err);
    return NextResponse.json({ success: false, error: 'Failed to save FAQ.' }, { status: 500 });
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
      return NextResponse.json({ success: false, error: 'Missing FAQ id.' }, { status: 400 });
    }

    await deleteDbFaq(id);
    revalidatePath('/');
    revalidatePath('/about-us');
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Admin delete faq error:', err);
    return NextResponse.json({ success: false, error: 'Failed to delete FAQ.' }, { status: 500 });
  }
}
