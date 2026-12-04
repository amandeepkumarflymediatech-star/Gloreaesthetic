'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { SERVICES } from '@/data/services';
import type { AdminBookingRow, AdminContactRow } from '@/lib/db';
import { Pagination } from './Pagination';

const TIME_SLOTS = [
  '9:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
  '6:00 PM',
  '7:00 PM',
];

interface BookingFormState {
  id?: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  appointmentDate: string;
  appointmentTime: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  notes: string;
  serviceIds: number[];
}

const EMPTY_BOOKING: BookingFormState = {
  customerName: '',
  customerEmail: '',
  customerPhone: '',
  appointmentDate: '',
  appointmentTime: '10:00 AM',
  status: 'confirmed',
  notes: '',
  serviceIds: [1],
};

export function BookingsManager() {
  const [bookings, setBookings] = useState<AdminBookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [editing, setEditing] = useState<BookingFormState | null>(null);
  const [viewing, setViewing] = useState<AdminBookingRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  async function loadBookings(
    nextPage = page,
    nextLimit = limit,
    nextSearch = search,
    nextStatus = statusFilter
  ) {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(nextPage),
        limit: String(nextLimit),
        search: nextSearch,
        status: nextStatus,
      });
      const res = await fetch(`/api/admin/bookings?${qs.toString()}`);
      const data = await res.json();
      if (data.success) {
        setBookings(data.bookings || []);
        setTotal(Number(data.total || 0));
        setTotalPages(Number(data.totalPages || 1));
        setPage(Number(data.page || nextPage));
      } else {
        setNotice({ ok: false, text: data.error || 'Could not load bookings.' });
      }
    } catch {
      setNotice({ ok: false, text: 'Network error loading bookings.' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBookings(page, limit, search, statusFilter);
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, search, statusFilter]);

  async function changeStatus(id: number, status: 'pending' | 'confirmed' | 'cancelled') {
    const res = await fetch('/api/admin/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    const data = await res.json();
    if (data.success) {
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    }
  }

  async function handleSaveBooking(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setNotice(null);

    try {
      const method = editing.id ? 'PUT' : 'POST';
      const res = await fetch('/api/admin/bookings', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (data.success) {
        setNotice({
          ok: true,
          text: editing.id ? 'Booking updated.' : `Booking created (${data.referenceCode}).`,
        });
        setEditing(null);
        await loadBookings(page, limit, search, statusFilter);
      } else {
        setNotice({ ok: false, text: data.error || 'Failed to save booking.' });
      }
    } catch {
      setNotice({ ok: false, text: 'Network error saving booking.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteBooking(id: number, refCode: string) {
    if (!confirm(`Delete booking "${refCode}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/bookings?id=${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      setNotice({ ok: true, text: `Booking ${refCode} deleted.` });
      await loadBookings(page, limit, search, statusFilter);
    } else {
      setNotice({ ok: false, text: data.error || 'Failed to delete booking.' });
    }
  }

  function toggleServiceSelection(svcId: number) {
    if (!editing) return;
    const exists = editing.serviceIds.includes(svcId);
    const next = exists
      ? editing.serviceIds.filter((id) => id !== svcId)
      : [...editing.serviceIds, svcId];
    setEditing({ ...editing, serviceIds: next });
  }

  if (editing) {
    return (
      <div className="admin-card">
        <div className="admin-topbar" style={{ marginBottom: '18px' }}>
          <h2 style={{ fontSize: '24px' }}>
            {editing.id ? 'Edit Booking' : 'Create New Booking'}
          </h2>
          <button
            type="button"
            className="admin-btn admin-btn-outline admin-btn-sm"
            onClick={() => setEditing(null)}
          >
            ← Back to Bookings
          </button>
        </div>

        {notice && (
          <div className={`admin-alert ${notice.ok ? 'admin-alert-ok' : 'admin-alert-err'}`}>
            {notice.text}
          </div>
        )}

        <form onSubmit={handleSaveBooking}>
          <div className="admin-grid-2">
            <div className="admin-field">
              <label>Client Name *</label>
              <input
                type="text"
                className="admin-input"
                required
                value={editing.customerName}
                onChange={(e) => setEditing({ ...editing, customerName: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Client Email *</label>
              <input
                type="email"
                className="admin-input"
                required
                value={editing.customerEmail}
                onChange={(e) => setEditing({ ...editing, customerEmail: e.target.value })}
              />
            </div>
          </div>

          <div className="admin-grid-2">
            <div className="admin-field">
              <label>Phone</label>
              <input
                type="tel"
                className="admin-input"
                value={editing.customerPhone}
                onChange={(e) => setEditing({ ...editing, customerPhone: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Status</label>
              <select
                className="admin-select"
                value={editing.status}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    status: e.target.value as 'pending' | 'confirmed' | 'cancelled',
                  })
                }
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="admin-grid-2">
            <div className="admin-field">
              <label>Appointment Date *</label>
              <input
                type="date"
                className="admin-input"
                required
                value={editing.appointmentDate}
                onChange={(e) => setEditing({ ...editing, appointmentDate: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Appointment Time *</label>
              <select
                className="admin-select"
                value={editing.appointmentTime}
                onChange={(e) => setEditing({ ...editing, appointmentTime: e.target.value })}
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-field">
            <label>Services * (Select at least 1)</label>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                gap: '8px',
                padding: '12px',
                border: '1px solid #d8d0c6',
                borderRadius: '4px',
                background: '#faf8f5',
              }}
            >
              {SERVICES.map((svc) => (
                <label
                  key={svc.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '13px',
                    textTransform: 'none',
                    letterSpacing: 0,
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={editing.serviceIds.includes(svc.id)}
                    onChange={() => toggleServiceSelection(svc.id)}
                  />
                  <span>
                    {svc.name} ({svc.priceLabel})
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="admin-field">
            <label>Notes</label>
            <textarea
              rows={3}
              className="admin-textarea"
              value={editing.notes}
              onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="submit" disabled={saving} className="admin-btn admin-btn-primary">
              {saving ? 'Saving…' : 'Save Booking'}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              onClick={() => setEditing(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="admin-card">
      <div className="admin-topbar" style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', flex: 1 }}>
          <input
            type="search"
            className="admin-input"
            placeholder="Search by reference, name, email, or phone…"
            style={{ maxWidth: '340px' }}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <select
            className="admin-select"
            style={{ maxWidth: '170px' }}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <button
          type="button"
          className="admin-btn admin-btn-primary"
          onClick={() => {
            setEditing({
              ...EMPTY_BOOKING,
              appointmentDate: new Date().toISOString().split('T')[0],
            });
            setNotice(null);
          }}
        >
          <i className="ph ph-plus" /> Add Booking
        </button>
      </div>

      {notice && (
        <div className={`admin-alert ${notice.ok ? 'admin-alert-ok' : 'admin-alert-err'}`}>
          {notice.text}
        </div>
      )}

      {loading ? (
        <p>Loading bookings…</p>
      ) : bookings.length === 0 ? (
        <p style={{ color: '#6e6a66' }}>No bookings found.</p>
      ) : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Client</th>
                  <th>Services</th>
                  <th>Date &amp; Time</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <strong>{b.referenceCode}</strong>
                      <div style={{ fontSize: '11px', color: '#6e6a66' }}>{b.source}</div>
                    </td>
                    <td>
                      <strong>{b.customerName}</strong>
                      <div style={{ fontSize: '12px', color: '#6e6a66' }}>{b.customerEmail}</div>
                      <div style={{ fontSize: '12px', color: '#6e6a66' }}>{b.customerPhone}</div>
                    </td>
                    <td>
                      {b.services}
                      {b.notes && (
                        <div style={{ fontSize: '12px', color: '#6e6a66', marginTop: '4px' }}>
                          Note: {b.notes}
                        </div>
                      )}
                    </td>
                    <td>
                      {b.appointmentDate}
                      <div style={{ fontSize: '12px', color: '#6e6a66' }}>{b.appointmentTime}</div>
                    </td>
                    <td>${b.totalPrice}</td>
                    <td>
                      <select
                        className="admin-select"
                        style={{ minWidth: '120px', padding: '6px 8px', fontSize: '12px' }}
                        value={b.status}
                        onChange={(e) =>
                          changeStatus(
                            b.id,
                            e.target.value as 'pending' | 'confirmed' | 'cancelled'
                          )
                        }
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn-view"
                          title="View Booking Details"
                          aria-label={`View booking ${b.referenceCode}`}
                          onClick={() => setViewing(b)}
                        >
                          <i className="ph ph-eye" />
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn-edit"
                          title="Edit Booking"
                          aria-label={`Edit booking ${b.referenceCode}`}
                          onClick={() => {
                            setEditing({
                              id: b.id,
                              customerName: b.customerName,
                              customerEmail: b.customerEmail,
                              customerPhone: b.customerPhone,
                              appointmentDate: b.appointmentDate,
                              appointmentTime: b.appointmentTime,
                              status: b.status,
                              notes: b.notes,
                              serviceIds: b.serviceIds.length ? b.serviceIds : [1],
                            });
                            setNotice(null);
                          }}
                        >
                          <i className="ph ph-pencil-simple" />
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn-delete"
                          title="Delete Booking"
                          aria-label={`Delete booking ${b.referenceCode}`}
                          onClick={() => handleDeleteBooking(b.id, b.referenceCode)}
                        >
                          <i className="ph ph-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(1);
            }}
          />
        </>
      )}

      {viewing && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewing(null);
          }}
        >
          <div className="admin-modal-card">
            <div className="admin-topbar" style={{ marginBottom: '16px' }}>
              <h2 style={{ fontSize: '24px' }}>Booking {viewing.referenceCode}</h2>
              <button
                type="button"
                className="admin-icon-btn"
                aria-label="Close"
                onClick={() => setViewing(null)}
              >
                <i className="ph ph-x" />
              </button>
            </div>
            <div style={{ display: 'grid', gap: '10px', fontSize: '14px' }}>
              <div><strong>Client:</strong> {viewing.customerName}</div>
              <div><strong>Email:</strong> {viewing.customerEmail}</div>
              <div><strong>Phone:</strong> {viewing.customerPhone || '—'}</div>
              <div><strong>Services:</strong> {viewing.services || '—'}</div>
              <div><strong>Date &amp; Time:</strong> {viewing.appointmentDate} at {viewing.appointmentTime}</div>
              <div><strong>Duration:</strong> {viewing.totalDuration} min</div>
              <div><strong>Total:</strong> ${viewing.totalPrice} CAD</div>
              <div><strong>Status:</strong> <span className={`admin-badge admin-badge-${viewing.status}`}>{viewing.status}</span></div>
              <div><strong>Source:</strong> {viewing.source}</div>
              <div><strong>Notes:</strong> {viewing.notes || 'None'}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface ContactFormState {
  id?: number;
  name: string;
  email: string;
  phone: string;
  message: string;
  source: string;
}

const EMPTY_CONTACT: ContactFormState = {
  name: '',
  email: '',
  phone: '',
  message: '',
  source: 'admin',
};

export function ContactsManager() {
  const [contacts, setContacts] = useState<AdminContactRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [editing, setEditing] = useState<ContactFormState | null>(null);
  const [viewing, setViewing] = useState<AdminContactRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  async function loadContacts(nextPage = page, nextLimit = limit, nextSearch = search) {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(nextPage),
        limit: String(nextLimit),
        search: nextSearch,
      });
      const res = await fetch(`/api/admin/contacts?${qs.toString()}`);
      const data = await res.json();
      if (data.success) {
        setContacts(data.contacts || []);
        setTotal(Number(data.total || 0));
        setTotalPages(Number(data.totalPages || 1));
        setPage(Number(data.page || nextPage));
      } else {
        setNotice({ ok: false, text: data.error || 'Could not load contacts.' });
      }
    } catch {
      setNotice({ ok: false, text: 'Network error loading contacts.' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadContacts(page, limit, search);
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, search]);

  async function handleSaveContact(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setNotice(null);

    try {
      const method = editing.id ? 'PUT' : 'POST';
      const res = await fetch('/api/admin/contacts', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (data.success) {
        setNotice({ ok: true, text: editing.id ? 'Inquiry updated.' : 'Contact inquiry added.' });
        setEditing(null);
        await loadContacts(page, limit, search);
      } else {
        setNotice({ ok: false, text: data.error || 'Failed to save contact.' });
      }
    } catch {
      setNotice({ ok: false, text: 'Network error saving contact.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteContact(id: number, name: string) {
    if (!confirm(`Delete inquiry from "${name}"?`)) return;
    const res = await fetch(`/api/admin/contacts?id=${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      setNotice({ ok: true, text: 'Contact inquiry deleted.' });
      await loadContacts(page, limit, search);
    } else {
      setNotice({ ok: false, text: data.error || 'Delete failed.' });
    }
  }

  if (editing) {
    return (
      <div className="admin-card">
        <div className="admin-topbar" style={{ marginBottom: '18px' }}>
          <h2 style={{ fontSize: '24px' }}>
            {editing.id ? 'Edit Contact Inquiry' : 'Add Contact Inquiry'}
          </h2>
          <button
            type="button"
            className="admin-btn admin-btn-outline admin-btn-sm"
            onClick={() => setEditing(null)}
          >
            ← Back to Contacts
          </button>
        </div>

        {notice && (
          <div className={`admin-alert ${notice.ok ? 'admin-alert-ok' : 'admin-alert-err'}`}>
            {notice.text}
          </div>
        )}

        <form onSubmit={handleSaveContact}>
          <div className="admin-grid-2">
            <div className="admin-field">
              <label>Name *</label>
              <input
                type="text"
                className="admin-input"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Email *</label>
              <input
                type="email"
                className="admin-input"
                required
                value={editing.email}
                onChange={(e) => setEditing({ ...editing, email: e.target.value })}
              />
            </div>
          </div>

          <div className="admin-grid-2">
            <div className="admin-field">
              <label>Phone</label>
              <input
                type="tel"
                className="admin-input"
                value={editing.phone}
                onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Source</label>
              <select
                className="admin-select"
                value={editing.source}
                onChange={(e) => setEditing({ ...editing, source: e.target.value })}
              >
                <option value="contact-page">contact-page</option>
                <option value="blog-sidebar">blog-sidebar</option>
                <option value="admin">admin</option>
              </select>
            </div>
          </div>

          <div className="admin-field">
            <label>Message *</label>
            <textarea
              rows={4}
              className="admin-textarea"
              required
              value={editing.message}
              onChange={(e) => setEditing({ ...editing, message: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="submit" disabled={saving} className="admin-btn admin-btn-primary">
              {saving ? 'Saving…' : 'Save Inquiry'}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              onClick={() => setEditing(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="admin-card">
      <div className="admin-topbar" style={{ marginBottom: '16px' }}>
        <input
          type="search"
          className="admin-input"
          placeholder="Search inquiries by name, email, phone, or message…"
          style={{ maxWidth: '380px' }}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <button
          type="button"
          className="admin-btn admin-btn-primary"
          onClick={() => {
            setEditing({ ...EMPTY_CONTACT });
            setNotice(null);
          }}
        >
          <i className="ph ph-plus" /> Add Contact
        </button>
      </div>

      {notice && (
        <div className={`admin-alert ${notice.ok ? 'admin-alert-ok' : 'admin-alert-err'}`}>
          {notice.text}
        </div>
      )}

      {loading ? (
        <p>Loading inquiries…</p>
      ) : contacts.length === 0 ? (
        <p style={{ color: '#6e6a66' }}>No contact inquiries found.</p>
      ) : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>From</th>
                  <th>Message</th>
                  <th>Source</th>
                  <th>Received</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.name}</strong>
                      <div style={{ fontSize: '12px', color: '#6e6a66' }}>{c.email}</div>
                      <div style={{ fontSize: '12px', color: '#6e6a66' }}>{c.phone}</div>
                    </td>
                    <td style={{ maxWidth: '420px', whiteSpace: 'pre-line' }}>{c.message}</td>
                    <td>{c.source}</td>
                    <td style={{ fontSize: '12px', color: '#6e6a66' }}>
                      {c.createdAt ? new Date(c.createdAt).toLocaleString() : ''}
                    </td>
                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn-view"
                          title="View Inquiry"
                          aria-label={`View inquiry from ${c.name}`}
                          onClick={() => setViewing(c)}
                        >
                          <i className="ph ph-eye" />
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn-edit"
                          title="Edit Inquiry"
                          aria-label={`Edit inquiry from ${c.name}`}
                          onClick={() => {
                            setEditing({
                              id: c.id,
                              name: c.name,
                              email: c.email,
                              phone: c.phone,
                              message: c.message,
                              source: c.source,
                            });
                            setNotice(null);
                          }}
                        >
                          <i className="ph ph-pencil-simple" />
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn-delete"
                          title="Delete Inquiry"
                          aria-label={`Delete inquiry from ${c.name}`}
                          onClick={() => handleDeleteContact(c.id, c.name)}
                        >
                          <i className="ph ph-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(1);
            }}
          />
        </>
      )}

      {viewing && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewing(null);
          }}
        >
          <div className="admin-modal-card">
            <div className="admin-topbar" style={{ marginBottom: '16px' }}>
              <h2 style={{ fontSize: '24px' }}>Inquiry from {viewing.name}</h2>
              <button
                type="button"
                className="admin-icon-btn"
                aria-label="Close"
                onClick={() => setViewing(null)}
              >
                <i className="ph ph-x" />
              </button>
            </div>
            <div style={{ display: 'grid', gap: '10px', fontSize: '14px' }}>
              <div><strong>Name:</strong> {viewing.name}</div>
              <div><strong>Email:</strong> {viewing.email}</div>
              <div><strong>Phone:</strong> {viewing.phone || '—'}</div>
              <div><strong>Source:</strong> {viewing.source}</div>
              <div><strong>Received:</strong> {viewing.createdAt ? new Date(viewing.createdAt).toLocaleString() : '—'}</div>
              <div>
                <strong>Message:</strong>
                <p style={{ marginTop: '6px', whiteSpace: 'pre-line', color: '#55504c', background: '#faf8f5', padding: '12px', borderRadius: '4px', border: '1px solid #ece6de' }}>
                  {viewing.message}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
