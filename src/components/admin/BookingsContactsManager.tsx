'use client';

import { useEffect, useState } from 'react';
import type { AdminBookingRow, AdminContactRow } from '@/lib/db';
import { Pagination } from './Pagination';

export function BookingsManager() {
  const [bookings, setBookings] = useState<AdminBookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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
        setError(data.error || 'Could not load bookings.');
      }
    } catch {
      setError('Network error loading bookings.');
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
      </div>

      {error && <div className="admin-alert admin-alert-err">{error}</div>}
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
    </div>
  );
}

export function ContactsManager() {
  const [contacts, setContacts] = useState<AdminContactRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      const qs = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        search,
      });
      fetch(`/api/admin/contacts?${qs.toString()}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setContacts(data.contacts || []);
            setTotal(Number(data.total || 0));
            setTotalPages(Number(data.totalPages || 1));
            setPage(Number(data.page || page));
          } else {
            setError(data.error || 'Could not load contacts.');
          }
        })
        .catch(() => setError('Network error loading contacts.'))
        .finally(() => setLoading(false));
    }, 150);
    return () => clearTimeout(timer);
  }, [page, limit, search]);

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
      </div>

      {error && <div className="admin-alert admin-alert-err">{error}</div>}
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
    </div>
  );
}
