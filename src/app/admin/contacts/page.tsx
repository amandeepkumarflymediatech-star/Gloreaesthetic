import { ContactsManager } from '@/components/admin/BookingsContactsManager';

export default function AdminContactsPage() {
  return (
    <>
      <div className="admin-topbar">
        <h1 className="admin-page-title">Contact Inquiries</h1>
      </div>
      <ContactsManager />
    </>
  );
}
