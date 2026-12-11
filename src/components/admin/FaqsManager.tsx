'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Pagination } from './Pagination';

export type FaqPlacement = 'home' | 'about-us' | 'both';

export interface AdminFaqItem {
  id?: number;
  question: string;
  answer: string;
  pagePlacement: FaqPlacement;
  sortOrder: number;
  status: 'published' | 'draft';
}

const EMPTY_FAQ: AdminFaqItem = {
  question: '',
  answer: '',
  pagePlacement: 'home',
  sortOrder: 0,
  status: 'published',
};

const PLACEMENT_LABELS: Record<FaqPlacement, string> = {
  home: 'Home Page',
  'about-us': 'About Us Page',
  both: 'Home & About Us',
};

export function FaqsManager() {
  const [faqs, setFaqs] = useState<AdminFaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<AdminFaqItem | null>(null);
  const [viewing, setViewing] = useState<AdminFaqItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [search, setSearch] = useState('');
  const [placementFilter, setPlacementFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  async function loadFaqs(
    nextPage = page,
    nextLimit = limit,
    nextSearch = search,
    nextPlacement = placementFilter,
    nextStatus = statusFilter
  ) {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(nextPage),
        limit: String(nextLimit),
        search: nextSearch,
        placement: nextPlacement,
        status: nextStatus,
      });
      const res = await fetch(`/api/admin/faqs?${qs.toString()}`);
      const data = await res.json();
      if (data.success) {
        setFaqs(data.faqs || []);
        setTotal(Number(data.total || 0));
        setTotalPages(Number(data.totalPages || 1));
        setPage(Number(data.page || nextPage));
      } else {
        setNotice({ ok: false, text: data.error || 'Could not load FAQs.' });
      }
    } catch {
      setNotice({ ok: false, text: 'Network error loading FAQs.' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadFaqs(page, limit, search, placementFilter, statusFilter);
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, search, placementFilter, statusFilter]);

  function startNew() {
    setEditing({ ...EMPTY_FAQ, sortOrder: total + 1 });
    setViewing(null);
    setNotice(null);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setNotice(null);

    try {
      const res = await fetch('/api/admin/faqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (data.success) {
        setNotice({ ok: true, text: 'FAQ saved to MySQL.' });
        setEditing(null);
        await loadFaqs();
      } else {
        setNotice({ ok: false, text: data.error || 'Failed to save FAQ.' });
      }
    } catch {
      setNotice({ ok: false, text: 'Network error saving FAQ.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number, question: string) {
    if (!confirm(`Delete "${question}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/faqs?id=${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      setNotice({ ok: true, text: 'FAQ deleted.' });
      if (viewing?.id === id) setViewing(null);
      await loadFaqs();
    } else {
      setNotice({ ok: false, text: data.error || 'Delete failed.' });
    }
  }

  if (editing) {
    return (
      <div className="admin-card">
        <div className="admin-topbar" style={{ marginBottom: '18px' }}>
          <h2 style={{ fontSize: '24px' }}>{editing.id ? 'Edit FAQ' : 'Create New FAQ'}</h2>
          <button
            type="button"
            className="admin-btn admin-btn-outline admin-btn-sm"
            onClick={() => setEditing(null)}
          >
            ← Back to List
          </button>
        </div>

        {notice && (
          <div className={`admin-alert ${notice.ok ? 'admin-alert-ok' : 'admin-alert-err'}`}>
            {notice.text}
          </div>
        )}

        <form onSubmit={handleSave}>
          <div className="admin-field">
            <label>Question *</label>
            <input
              type="text"
              className="admin-input"
              required
              placeholder="e.g., Will I feel any pain during a Hydra facial?"
              value={editing.question}
              onChange={(e) => setEditing({ ...editing, question: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label>Answer *</label>
            <textarea
              rows={5}
              className="admin-textarea"
              required
              placeholder="Write a clear, helpful answer..."
              value={editing.answer}
              onChange={(e) => setEditing({ ...editing, answer: e.target.value })}
            />
          </div>

          <div className="admin-grid-2">
            <div className="admin-field">
              <label>Show On Page</label>
              <select
                className="admin-select"
                value={editing.pagePlacement}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    pagePlacement:
                      e.target.value === 'about-us' || e.target.value === 'both'
                        ? e.target.value
                        : 'home',
                  })
                }
              >
                <option value="home">Home Page (/)</option>
                <option value="about-us">About Us Page (/about-us)</option>
                <option value="both">Both Home &amp; About Us</option>
              </select>
            </div>

            <div className="admin-grid-2" style={{ gap: '10px' }}>
              <div className="admin-field">
                <label>Display Order</label>
                <input
                  type="number"
                  className="admin-input"
                  value={editing.sortOrder}
                  onChange={(e) =>
                    setEditing({ ...editing, sortOrder: Number(e.target.value || 0) })
                  }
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
                      status: e.target.value === 'draft' ? 'draft' : 'published',
                    })
                  }
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
            <button type="submit" disabled={saving} className="admin-btn admin-btn-primary">
              {saving ? 'Saving…' : 'Save FAQ'}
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
            placeholder="Search FAQs by question or answer…"
            style={{ maxWidth: '300px' }}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <select
            className="admin-select"
            style={{ maxWidth: '190px' }}
            value={placementFilter}
            onChange={(e) => {
              setPlacementFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Pages</option>
            <option value="home">Home Page</option>
            <option value="about-us">About Us Page</option>
            <option value="both">Home &amp; About Us</option>
          </select>
          <select
            className="admin-select"
            style={{ maxWidth: '150px' }}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
        <button type="button" className="admin-btn admin-btn-primary" onClick={startNew}>
          + New FAQ
        </button>
      </div>

      {notice && (
        <div className={`admin-alert ${notice.ok ? 'admin-alert-ok' : 'admin-alert-err'}`}>
          {notice.text}
        </div>
      )}

      {viewing && (
        <div
          style={{
            background: '#faf8f5',
            border: '1px solid #d8d0c6',
            borderRadius: '6px',
            padding: '16px 18px',
            marginBottom: '16px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '8px',
            }}
          >
            <div>
              <span className="admin-badge" style={{ marginRight: '8px' }}>
                {PLACEMENT_LABELS[viewing.pagePlacement]}
              </span>
              <span className={`admin-badge ${viewing.status}`}>{viewing.status}</span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="admin-btn admin-btn-outline admin-btn-sm"
                onClick={() => {
                  setEditing(viewing);
                  setViewing(null);
                }}
              >
                Edit
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-outline admin-btn-sm"
                onClick={() => setViewing(null)}
              >
                Close
              </button>
            </div>
          </div>
          <h3 style={{ fontSize: '20px', marginBottom: '6px', color: '#222222' }}>
            {viewing.question}
          </h3>
          <p style={{ fontSize: '14px', color: '#4c4743', lineHeight: 1.6 }}>{viewing.answer}</p>
        </div>
      )}

      {loading ? (
        <p>Loading FAQs…</p>
      ) : faqs.length === 0 ? (
        <p style={{ color: '#6e6a66' }}>No FAQs match your filters.</p>
      ) : (
        <>
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Question &amp; Answer</th>
                  <th>Page</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {faqs.map((faq) => (
                  <tr key={faq.id}>
                    <td>{faq.sortOrder}</td>
                    <td style={{ maxWidth: '460px' }}>
                      <strong>{faq.question}</strong>
                      <div
                        style={{
                          fontSize: '12px',
                          color: '#6e6a66',
                          marginTop: '4px',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {faq.answer}
                      </div>
                    </td>
                    <td>{PLACEMENT_LABELS[faq.pagePlacement]}</td>
                    <td>
                      <span className={`admin-badge ${faq.status}`}>{faq.status}</span>
                    </td>
                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn-view"
                          title="View FAQ"
                          aria-label={`View ${faq.question}`}
                          onClick={() => setViewing(faq)}
                        >
                          <i className="ph ph-eye" />
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn-edit"
                          title="Edit FAQ"
                          aria-label={`Edit ${faq.question}`}
                          onClick={() => setEditing(faq)}
                        >
                          <i className="ph ph-pencil-simple" />
                        </button>
                        {faq.id && (
                          <button
                            type="button"
                            className="admin-icon-btn admin-icon-btn-delete"
                            title="Delete FAQ"
                            aria-label={`Delete ${faq.question}`}
                            onClick={() => handleDelete(faq.id!, faq.question)}
                          >
                            <i className="ph ph-trash" />
                          </button>
                        )}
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
    </div>
  );
}
