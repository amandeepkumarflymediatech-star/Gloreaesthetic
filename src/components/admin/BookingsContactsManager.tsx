'use client';

import { useEffect, useState } from 'react';
import type { AdminBookingRow, AdminContactRow } from '@/lib/db';

export function BookingsManager() {
  const [bookings, setBookings] = useState<AdminBookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadBookings() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/bookings');
      const data = await res.json();
      if (data.success) setBookings(data.bookings || []);
      else setError(data.error || 'Could not load bookings.');
    } catch {
      setError('Network error loading bookings.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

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

  return (
    <div className="admin-card">
      {error && <div className="admin-alert admin-alert-err">{error}</div>}
      {loading ? (
        <p>Loading bookings…</p>
      ) : bookings.length === 0 ? (
        <p style={{ color: '#6e6a66' }}>No bookings found yet.</p>
      ) : (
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
                      style={{ minWidth: '125px', padding: '6px 8px', fontSize: '12px' }}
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function ContactsManager() {
  const [contacts, setContacts] = useState<AdminContactRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/contacts')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setContacts(data.contacts || []);
        else setError(data.error || 'Could not load contacts.');
      })
      .catch(() => setError('Network error loading contacts.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="admin-card">
      {error && <div className="admin-alert admin-alert-err">{error}</div>}
      {loading ? (
        <p>Loading inquiries…</p>
      ) : contacts.length === 0 ? (
        <p style={{ color: '#6e6a66' }}>No contact inquiries yet.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>From</th>
                <th>Message</th>
                <th>Source</th>
                <th>Received</th>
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
                  <td style={{ maxWidth: '460px', whiteSpace: 'pre-line' }}>{c.message}</td>
                  <td>{c.source}</td>
                  <td style={{ fontSize: '12px', color: '#6e6a66' }}>
                    {c.createdAt ? new Date(c.createdAt).toLocaleString() : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
