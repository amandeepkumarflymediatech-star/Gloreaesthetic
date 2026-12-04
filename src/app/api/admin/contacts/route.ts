import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import {
  adminDeleteContact,
  adminUpdateContact,
  isDbConfigured,
  listAdminContactsPaginated,
  saveContactMessage,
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
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const message = String(body.message || '').trim();
    const source = String(body.source || 'admin').trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, error: 'Name, email, and message are required.' },
        { status: 400 }
      );
    }

    const id = await saveContactMessage({ name, email, phone, message, source });
    return NextResponse.json({ success: true, id });
  } catch (err) {
    console.error('Admin create contact error:', err);
    return NextResponse.json({ success: false, error: 'Failed to create contact.' }, { status: 500 });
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
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const message = String(body.message || '').trim();
    const source = String(body.source || 'contact-page').trim();

    if (!id || !name || !email || !message) {
      return NextResponse.json(
        { success: false, error: 'ID, name, email, and message are required.' },
        { status: 400 }
      );
    }

    await adminUpdateContact({ id, name, email, phone, message, source });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Admin update contact error:', err);
    return NextResponse.json({ success: false, error: 'Failed to update contact.' }, { status: 500 });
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
      return NextResponse.json({ success: false, error: 'Missing contact id.' }, { status: 400 });
    }
    await adminDeleteContact(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Admin delete contact error:', err);
    return NextResponse.json({ success: false, error: 'Failed to delete contact.' }, { status: 500 });
  }
}
