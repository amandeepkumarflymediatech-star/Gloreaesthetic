import type { Metadata } from 'next';
import { AdminShell } from '@/components/admin/AdminShell';
import { getAdminSession, isAdminConfigured } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Panel — Glore Aesthetic',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();

  return (
    <AdminShell
      initialUsername={session?.username ?? null}
      adminConfigured={isAdminConfigured()}
      dbConfigured={isDbConfigured()}
    >
      {children}
    </AdminShell>
  );
}
