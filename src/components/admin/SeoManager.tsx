'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { PageSeoRecord } from '@/lib/db';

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

  async function loadSeo(selectPath?: string) {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/seo');
      const data = await res.json();
      if (data.success) {
        const list: PageSeoRecord[] = data.pages || [];
        setPages(list);
        if (selectPath) {
          setSelected(list.find((p) => p.pagePath === selectPath) || list[0] || null);
        } else if (!selected && list.length > 0) {
          setSelected(list[0]);
        }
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
    loadSeo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        await loadSeo(data.pagePath);
      } else {
        setNotice({ ok: false, text: data.error || 'Failed to save SEO.' });
      }
    } catch {
      setNotice({ ok: false, text: 'Network error saving SEO.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-card">
      <div className="admin-topbar" style={{ marginBottom: '18px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
          <select
            className="admin-select"
            style={{ maxWidth: '380px' }}
            value={selected?.pagePath || ''}
            onChange={(e) => {
              const found = pages.find((p) => p.pagePath === e.target.value);
              if (found) {
                setSelected(found);
                setNotice(null);
              }
            }}
          >
            {pages.map((p) => (
              <option key={p.pagePath} value={p.pagePath}>
                {p.pageLabel} ({p.pagePath})
              </option>
            ))}
          </select>
          <button
            type="button"
            className="admin-btn admin-btn-outline admin-btn-sm"
            onClick={() => {
              setSelected({ ...EMPTY_SEO });
              setNotice(null);
            }}
          >
            + Custom Route Path
          </button>
        </div>
      </div>

      {notice && (
        <div className={`admin-alert ${notice.ok ? 'admin-alert-ok' : 'admin-alert-err'}`}>
          {notice.text}
        </div>
      )}

      {loading ? (
        <p>Loading SEO pages…</p>
      ) : selected ? (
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
            <div className="admin-field">
              <label>OG Image URL</label>
              <input
                type="text"
                className="admin-input"
                value={selected.ogImage}
                onChange={(e) => setSelected({ ...selected, ogImage: e.target.value })}
              />
            </div>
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
            <div className="admin-field">
              <label>Twitter Image URL</label>
              <input
                type="text"
                className="admin-input"
                value={selected.twitterImage}
                onChange={(e) => setSelected({ ...selected, twitterImage: e.target.value })}
              />
            </div>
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

          <button type="submit" disabled={saving} className="admin-btn admin-btn-primary">
            {saving ? 'Saving SEO…' : 'Save Page SEO'}
          </button>
        </form>
      ) : null}
    </div>
  );
}
