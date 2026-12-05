import { EmailSettingsManager } from '@/components/admin/EmailSettingsManager';

export default function AdminEmailSettingsPage() {
  return (
    <>
      <div className="admin-topbar">
        <h1 className="admin-page-title">Email Notification Recipients</h1>
      </div>
      <EmailSettingsManager />
    </>
  );
}
