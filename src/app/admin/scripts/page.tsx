import { GlobalScriptsManager } from '@/components/admin/GlobalScriptsManager';

export default function AdminScriptsPage() {
  return (
    <>
      <div className="admin-topbar">
        <h1 className="admin-page-title">Global Header &amp; Footer Scripts</h1>
      </div>
      <GlobalScriptsManager />
    </>
  );
}
