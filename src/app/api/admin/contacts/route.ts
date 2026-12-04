import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { isDbConfigured, listAdminContactsPaginated } from '@/lib/db';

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
    const result = await listAdminContactsPaginated({
      page: Number(searchParams.get('page') || 1),
      limit: Number(searchParams.get('limit') || 10),
      search: searchParams.get('search') || '',
    });
    return NextResponse.json({ success: true, contacts: result.items, ...result });
  } catch (err) {
    console.error('Admin contacts error:', err);
    return NextResponse.json({ success: false, error: 'Failed to load contacts.' }, { status: 500 });
  }
}
