import { BookingsManager } from '@/components/admin/BookingsContactsManager';

export default function AdminBookingsPage() {
  return (
    <>
      <div className="admin-topbar">
        <h1 className="admin-page-title">Bookings</h1>
      </div>
      <BookingsManager />
    </>
  );
}
