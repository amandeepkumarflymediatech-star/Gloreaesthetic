import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import {
  isDbConfigured,
  listAdminBookingsPaginated,
  updateBookingStatus,
} from '@/lib/db';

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
    const result = await listAdminBookingsPaginated({
      page: Number(searchParams.get('page') || 1),
      limit: Number(searchParams.get('limit') || 10),
      status: searchParams.get('status') || 'all',
      search: searchParams.get('search') || '',
    });
    return NextResponse.json({ success: true, bookings: result.items, ...result });
  } catch (err) {
    console.error('Admin bookings error:', err);
    return NextResponse.json({ success: false, error: 'Failed to load bookings.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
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
    const id = Number(body.id || 0);
    const status = String(body.status || '');
    if (!id || !['pending', 'confirmed', 'cancelled'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Invalid booking update.' }, { status: 400 });
    }
    await updateBookingStatus(id, status as 'pending' | 'confirmed' | 'cancelled');
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Admin update booking status error:', err);
    return NextResponse.json({ success: false, error: 'Failed to update status.' }, { status: 500 });
  }
}
