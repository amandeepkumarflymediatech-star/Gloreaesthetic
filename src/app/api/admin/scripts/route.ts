import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin-auth';
import { getSiteGlobalScripts, isDbConfigured, saveSiteGlobalScripts } from '@/lib/db';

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
    const scripts = await getSiteGlobalScripts();
    return NextResponse.json({ success: true, ...scripts });
  } catch (err) {
    console.error('Admin get scripts error:', err);
    return NextResponse.json({ success: false, error: 'Failed to load scripts.' }, { status: 500 });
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
    await saveSiteGlobalScripts({
      headerScripts: String(body.headerScripts || ''),
      footerScripts: String(body.footerScripts || ''),
    });
    revalidatePath('/', 'layout');
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Admin save scripts error:', err);
    return NextResponse.json({ success: false, error: 'Failed to save scripts.' }, { status: 500 });
  }
}
