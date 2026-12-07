import { FaqsManager } from '@/components/admin/FaqsManager';

export default function AdminFaqsPage() {
  return (
    <>
      <div className="admin-topbar">
        <h1 className="admin-page-title">FAQs</h1>
      </div>
      <FaqsManager />
    </>
  );
}
