import { NextResponse } from 'next/server';
import { SERVICES } from '@/data/services';
import { requireAdminApi } from '@/lib/admin-auth';
import {
  adminDeleteBooking,
  adminUpdateBooking,
  createBookingRecord,
  isDbConfigured,
  listAdminBookingsPaginated,
  updateBookingStatus,
} from '@/lib/db';

function resolveServices(serviceIds: number[]) {
  const selected = serviceIds
    .map((id) => SERVICES.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  return {
    selected,
    totalPrice: selected.reduce((sum, s) => sum + s.price, 0),
    totalDuration: selected.reduce((sum, s) => sum + s.duration, 0),
    lines: selected.map((s) => ({
      serviceId: s.id,
      serviceName: s.name,
      price: s.price,
      durationMinutes: s.duration,
    })),
  };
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
    const customerName = String(body.customerName || '').trim();
    const customerEmail = String(body.customerEmail || '').trim();
    const customerPhone = String(body.customerPhone || '').trim();
    const appointmentDate = String(body.appointmentDate || '').trim();
    const appointmentTime = String(body.appointmentTime || '').trim();
    const notes = String(body.notes || '').trim();
    const serviceIds: number[] = Array.isArray(body.serviceIds)
      ? body.serviceIds.map(Number).filter(Boolean)
      : [];

    if (!customerName || !customerEmail || !appointmentDate || !appointmentTime || !serviceIds.length) {
      return NextResponse.json(
        { success: false, error: 'Name, email, date, time, and at least 1 service are required.' },
        { status: 400 }
      );
    }

    const { totalPrice, totalDuration, lines } = resolveServices(serviceIds);
    const referenceCode = `GLR-${Date.now().toString().slice(-6)}`;
    const { bookingId, conflict } = await createBookingRecord({
      referenceCode,
      customerName,
      customerEmail,
      customerPhone,
      appointmentDate,
      appointmentTime,
      totalPrice,
      totalDuration,
      notes,
      source: 'page',
      services: lines,
    });

    if (conflict) {
      return NextResponse.json(
        { success: false, error: `Time slot ${appointmentTime} on ${appointmentDate} is already booked.` },
        { status: 409 }
      );
    }

    const status = String(body.status || 'confirmed');
    if (status === 'confirmed' || status === 'cancelled') {
      await updateBookingStatus(bookingId, status);
    }

    return NextResponse.json({ success: true, id: bookingId, referenceCode });
  } catch (err) {
    console.error('Admin create booking error:', err);
    return NextResponse.json({ success: false, error: 'Failed to create booking.' }, { status: 500 });
  }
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
    const id = Number(body.id || 0);
    const customerName = String(body.customerName || '').trim();
    const customerEmail = String(body.customerEmail || '').trim();
    const customerPhone = String(body.customerPhone || '').trim();
    const appointmentDate = String(body.appointmentDate || '').trim();
    const appointmentTime = String(body.appointmentTime || '').trim();
    const notes = String(body.notes || '').trim();
    const status = String(body.status || 'pending');
    const serviceIds: number[] = Array.isArray(body.serviceIds)
      ? body.serviceIds.map(Number).filter(Boolean)
      : [];

    if (
      !id ||
      !customerName ||
      !customerEmail ||
      !appointmentDate ||
      !appointmentTime ||
      !serviceIds.length ||
      !['pending', 'confirmed', 'cancelled'].includes(status)
    ) {
      return NextResponse.json({ success: false, error: 'Invalid booking fields.' }, { status: 400 });
    }

    const { totalPrice, totalDuration, lines } = resolveServices(serviceIds);
    await adminUpdateBooking({
      id,
      customerName,
      customerEmail,
      customerPhone,
      appointmentDate,
      appointmentTime,
      totalPrice,
      totalDuration,
      notes,
      status: status as 'pending' | 'confirmed' | 'cancelled',
      services: lines,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Admin update booking error:', err);
    return NextResponse.json({ success: false, error: 'Failed to update booking.' }, { status: 500 });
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
      return NextResponse.json({ success: false, error: 'Missing booking id.' }, { status: 400 });
    }
    await adminDeleteBooking(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Admin delete booking error:', err);
    return NextResponse.json({ success: false, error: 'Failed to delete booking.' }, { status: 500 });
  }
}
