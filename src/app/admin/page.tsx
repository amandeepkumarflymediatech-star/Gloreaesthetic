import type { Metadata } from 'next';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { getAdminSession, isAdminConfigured } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Panel — Glore Aesthetic',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();

  return (
    <AdminDashboard
      initialUsername={session?.username ?? null}
      adminConfigured={isAdminConfigured()}
      dbConfigured={isDbConfigured()}
    />
  );
}
