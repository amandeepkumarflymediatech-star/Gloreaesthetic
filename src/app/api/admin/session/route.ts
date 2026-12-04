import { NextResponse } from 'next/server';
import { getAdminSession, isAdminConfigured } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({
    authenticated: Boolean(session),
    username: session?.username || null,
    adminConfigured: isAdminConfigured(),
    dbConfigured: isDbConfigured(),
  });
}
