'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { PageSeoRecord } from '@/lib/db';
import { ImageUploadField } from './ImageUploadField';
import { Pagination } from './Pagination';

const EMPTY_SEO: PageSeoRecord = {
  pagePath: '',
  pageLabel: '',
  seoTitle: '',
  seoDescription: '',
  keywords: '',
  robots: 'index, follow',
  canonicalUrl: '',
  ogTitle: '',
  ogDescription: '',
  ogImage: '',
  twitterTitle: '',
  twitterDescription: '',
  twitterImage: '',
  jsonLd: '',
};

export function SeoManager() {
  const [pages, setPages] = useState<PageSeoRecord[]>([]);
  const [selected, setSelected] = useState<PageSeoRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  async function loadSeo(nextPage = page, nextLimit = limit, nextSearch = search) {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(nextPage),
        limit: String(nextLimit),
        search: nextSearch,
      });
      const res = await fetch(`/api/admin/seo?${qs.toString()}`);
      const data = await res.json();
      if (data.success) {
        setPages(data.pages || []);
        setTotal(Number(data.total || 0));
        setTotalPages(Number(data.totalPages || 1));
        setPage(Number(data.page || nextPage));
      } else {
        setNotice({ ok: false, text: data.error || 'Could not load SEO settings.' });
      }
    } catch {
      setNotice({ ok: false, text: 'Network error loading SEO records.' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadSeo(page, limit, search);
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, search]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setNotice(null);

    try {
      const res = await fetch('/api/admin/seo', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selected),
      });
      const data = await res.json();
      if (data.success) {
        setNotice({ ok: true, text: `SEO updated for ${data.pagePath}.` });
        setSelected(null);
        await loadSeo(page, limit, search);
      } else {
        setNotice({ ok: false, text: data.error || 'Failed to save SEO.' });
      }
    } catch {
      setNotice({ ok: false, text: 'Network error saving SEO.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number, path: string) {
    if (!confirm(`Delete SEO record for "${path}"?`)) return;
    setNotice(null);
    const res = await fetch(`/api/admin/seo?id=${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      setNotice({ ok: true, text: `Deleted SEO record for ${path}.` });
      await loadSeo(page, limit, search);
    } else {
      setNotice({ ok: false, text: data.error || 'Delete failed.' });
    }
  }

  if (selected) {
    return (
      <div className="admin-card">
        <div className="admin-topbar" style={{ marginBottom: '18px' }}>
          <h2 style={{ fontSize: '24px' }}>
            {selected.pagePath ? `Edit SEO: ${selected.pagePath}` : 'Add Custom Route SEO'}
          </h2>
          <button
            type="button"
            className="admin-btn admin-btn-outline admin-btn-sm"
            onClick={() => setSelected(null)}
          >
            ← Back to Pages
          </button>
        </div>

        {notice && (
          <div className={`admin-alert ${notice.ok ? 'admin-alert-ok' : 'admin-alert-err'}`}>
            {notice.text}
          </div>
        )}

        <form onSubmit={handleSave}>
          <div className="admin-grid-2">
            <div className="admin-field">
              <label>Page Route Path *</label>
              <input
                type="text"
                className="admin-input"
                placeholder="/about-us"
                required
                value={selected.pagePath}
                onChange={(e) => setSelected({ ...selected, pagePath: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Page Label</label>
              <input
                type="text"
                className="admin-input"
                placeholder="About Us"
                value={selected.pageLabel}
                onChange={(e) => setSelected({ ...selected, pageLabel: e.target.value })}
              />
            </div>
          </div>

          <div className="admin-grid-2">
            <div className="admin-field">
              <label>
                <span>SEO Title *</span>
                <span>{selected.seoTitle.length}/60</span>
              </label>
              <input
                type="text"
                className="admin-input"
                required
                value={selected.seoTitle}
                onChange={(e) => setSelected({ ...selected, seoTitle: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Robots</label>
              <select
                className="admin-select"
                value={selected.robots}
                onChange={(e) => setSelected({ ...selected, robots: e.target.value })}
              >
                <option value="index, follow">index, follow</option>
                <option value="noindex, follow">noindex, follow</option>
                <option value="index, nofollow">index, nofollow</option>
                <option value="noindex, nofollow">noindex, nofollow</option>
              </select>
            </div>
          </div>

          <div className="admin-field">
            <label>
              <span>Meta Description *</span>
              <span>{selected.seoDescription.length}/160</span>
            </label>
            <textarea
              rows={3}
              className="admin-textarea"
              required
              value={selected.seoDescription}
              onChange={(e) => setSelected({ ...selected, seoDescription: e.target.value })}
            />
          </div>

          <div className="admin-grid-2">
            <div className="admin-field">
              <label>Keywords (comma-separated)</label>
              <input
                type="text"
                className="admin-input"
                value={selected.keywords}
                onChange={(e) => setSelected({ ...selected, keywords: e.target.value })}
              />
            </div>
            <div className="admin-field">
              <label>Canonical URL</label>
              <input
                type="text"
                className="admin-input"
                placeholder="https://gloreaesthetic.ca/..."
                value={selected.canonicalUrl}
                onChange={(e) => setSelected({ ...selected, canonicalUrl: e.target.value })}
              />
            </div>
          </div>

          <h3 style={{ fontSize: '19px', margin: '18px 0 12px' }}>Open Graph &amp; Twitter</h3>

          <div className="admin-grid-2">
            <div className="admin-field">
              <label>OG Title</label>
              <input
                type="text"
                className="admin-input"
                value={selected.ogTitle}
                onChange={(e) => setSelected({ ...selected, ogTitle: e.target.value })}
              />
            </div>
            <ImageUploadField
              label="OG Image URL (URL or Local Upload)"
              folder="seo"
              value={selected.ogImage}
              onChange={(url) => setSelected((prev) => (prev ? { ...prev, ogImage: url } : prev))}
              placeholder="/api/uploads/seo/... or /assets/images/..."
              onNotice={setNotice}
            />
          </div>

          <div className="admin-field">
            <label>OG Description</label>
            <textarea
              rows={2}
              className="admin-textarea"
              value={selected.ogDescription}
              onChange={(e) => setSelected({ ...selected, ogDescription: e.target.value })}
            />
          </div>

          <div className="admin-grid-2">
            <div className="admin-field">
              <label>Twitter Title</label>
              <input
                type="text"
                className="admin-input"
                value={selected.twitterTitle}
                onChange={(e) => setSelected({ ...selected, twitterTitle: e.target.value })}
              />
            </div>
            <ImageUploadField
              label="Twitter Image URL (URL or Local Upload)"
              folder="seo"
              value={selected.twitterImage}
              onChange={(url) =>
                setSelected((prev) => (prev ? { ...prev, twitterImage: url } : prev))
              }
              placeholder="/api/uploads/seo/... or /assets/images/..."
              onNotice={setNotice}
            />
          </div>

          <div className="admin-field">
            <label>Custom JSON-LD Schema (Optional JSON override)</label>
            <textarea
              rows={5}
              className="admin-textarea admin-code"
              placeholder='{"@context":"https://schema.org","@type":"WebPage","name":"..."}'
              value={selected.jsonLd}
              onChange={(e) => setSelected({ ...selected, jsonLd: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="submit" disabled={saving} className="admin-btn admin-btn-primary">
              {saving ? 'Saving SEO…' : 'Save Page SEO'}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-outline"
              onClick={() => setSelected(null)}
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
          placeholder="Search pages by route, label, or title…"
          style={{ maxWidth: '340px' }}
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
            setSelected({ ...EMPTY_SEO });
            setNotice(null);
          }}
        >
          <i className="ph ph-plus" /> Add Custom Route SEO
        </button>
      </div>

      {notice && (
        <div className={`admin-alert ${notice.ok ? 'admin-alert-ok' : 'admin-alert-err'}`}>
          {notice.text}
        </div>
      )}

      {loading ? (
        <p>Loading SEO pages…</p>
      ) : pages.length === 0 ? (
        <p style={{ color: '#6e6a66' }}>No SEO pages found.</p>
      ) : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Page</th>
                  <th>SEO Title</th>
                  <th>Robots</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pages.map((p) => (
                  <tr key={p.pagePath}>
                    <td>
                      <strong>{p.pageLabel}</strong>
                      <div style={{ fontSize: '12px', color: '#6e6a66' }}>{p.pagePath}</div>
                    </td>
                    <td style={{ maxWidth: '400px' }}>
                      <div>{p.seoTitle}</div>
                      <div style={{ fontSize: '12px', color: '#6e6a66', marginTop: '3px' }}>
                        {p.seoDescription.slice(0, 95)}
                        {p.seoDescription.length > 95 ? '…' : ''}
                      </div>
                    </td>
                    <td>{p.robots}</td>
                    <td>
                      <div className="admin-actions">
                        <a
                          href={p.pagePath}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="admin-icon-btn admin-icon-btn-view"
                          title="View Page"
                          aria-label={`View ${p.pagePath}`}
                        >
                          <i className="ph ph-eye" />
                        </a>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn-edit"
                          title="Edit SEO"
                          aria-label={`Edit SEO for ${p.pagePath}`}
                          onClick={() => {
                            setSelected(p);
                            setNotice(null);
                          }}
                        >
                          <i className="ph ph-pencil-simple" />
                        </button>
                        {p.id && (
                          <button
                            type="button"
                            className="admin-icon-btn admin-icon-btn-delete"
                            title="Delete SEO"
                            aria-label={`Delete SEO for ${p.pagePath}`}
                            onClick={() => handleDelete(p.id!, p.pagePath)}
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
