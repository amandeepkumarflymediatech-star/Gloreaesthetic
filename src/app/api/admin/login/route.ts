import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  isAdminConfigured,
  verifyAdminCredentials,
} from '@/lib/admin-auth';

export async function POST(req: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error: 'ADMIN_PASSWORD is not configured in .env.local.',
      },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();
    const username = String(body.username || '');
    const password = String(body.password || '');

    if (!verifyAdminCredentials(username, password)) {
      return NextResponse.json(
        { success: false, error: 'Invalid username or password.' },
        { status: 401 }
      );
    }

    const token = createSessionToken(username.trim() || 'admin');
    const res = NextResponse.json({ success: true, username: username.trim() || 'admin' });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid request.' }, { status: 400 });
  }
}
