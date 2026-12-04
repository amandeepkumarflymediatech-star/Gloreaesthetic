import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { isDbConfigured, listAdminContacts } from '@/lib/db';

export async function GET() {
  const unauth = await requireAdminApi();
  if (unauth) return unauth;

  if (!isDbConfigured()) {
    return NextResponse.json(
      { success: false, error: 'MySQL is not configured in .env.local.' },
      { status: 500 }
    );
  }

  try {
    const contacts = await listAdminContacts();
    return NextResponse.json({ success: true, contacts });
  } catch (err) {
    console.error('Admin contacts error:', err);
    return NextResponse.json({ success: false, error: 'Failed to load contacts.' }, { status: 500 });
  }
}
