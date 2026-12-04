import { SeoManager } from '@/components/admin/SeoManager';

export default function AdminSeoPage() {
  return (
    <>
      <div className="admin-topbar">
        <h1 className="admin-page-title">Page SEO</h1>
      </div>
      <SeoManager />
    </>
  );
}
