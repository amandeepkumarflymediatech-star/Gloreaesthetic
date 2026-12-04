'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { BlogFaq } from '@/data/blog';
import { Pagination } from './Pagination';

export interface AdminBlogItem {
  id?: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  contentHtml: string;
  image: string;
  author: string;
  readTime: string;
  dateLong: string;
  faqs: BlogFaq[];
  status: 'published' | 'draft';
  canonicalUrl: string;
  robots: string;
  rawJsonLd: string;
  seo: {
    title: string;
    description: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
  };
}

const EMPTY_BLOG: AdminBlogItem = {
  slug: '',
  title: '',
  category: 'Skin Tips',
  excerpt: '',
  contentHtml: '<p>Write your article content here...</p>',
  image: '/assets/uploads/blog/oxygen-facial-blog.jpg',
  author: 'Glore Aesthetic Clinic',
  readTime: '4 min read',
  dateLong: '',
  faqs: [],
  status: 'published',
  canonicalUrl: '',
  robots: 'index, follow',
  rawJsonLd: '',
  seo: {
    title: '',
    description: '',
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
  },
};

function makeSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function BlogsManager() {
  const [posts, setPosts] = useState<AdminBlogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<AdminBlogItem | null>(null);
  const [previewHtml, setPreviewHtml] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  async function loadPosts(nextPage = page, nextLimit = limit, nextSearch = search, nextStatus = statusFilter) {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(nextPage),
        limit: String(nextLimit),
        search: nextSearch,
        status: nextStatus,
      });
      const res = await fetch(`/api/admin/blogs?${qs.toString()}`);
      const data = await res.json();
      if (data.success) {
        setPosts(data.posts || []);
        setTotal(Number(data.total || 0));
        setTotalPages(Number(data.totalPages || 1));
        setPage(Number(data.page || nextPage));
      } else {
        setNotice({ ok: false, text: data.error || 'Could not load blog posts.' });
      }
    } catch {
      setNotice({ ok: false, text: 'Network error loading blogs.' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPosts(page, limit, search, statusFilter);
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, search, statusFilter]);

  function startNew() {
    const today = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    setEditing({ ...EMPTY_BLOG, dateLong: today });
    setPreviewHtml(false);
    setNotice(null);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setNotice(null);

    try {
      const res = await fetch('/api/admin/blogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editing.id,
          title: editing.title,
          slug: editing.slug || makeSlug(editing.title),
          category: editing.category,
          excerpt: editing.excerpt,
          contentHtml: editing.contentHtml,
          image: editing.image,
          author: editing.author,
          readTime: editing.readTime,
          dateLong: editing.dateLong,
          faqs: editing.faqs,
          status: editing.status,
          seoTitle: editing.seo.title,
          seoDescription: editing.seo.description,
          ogTitle: editing.seo.ogTitle,
          ogDescription: editing.seo.ogDescription,
          ogImage: editing.seo.ogImage,
          canonicalUrl: editing.canonicalUrl,
          robots: editing.robots,
          jsonLd: editing.rawJsonLd,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setNotice({ ok: true, text: 'Blog post saved to MySQL.' });
        setEditing(null);
        await loadPosts();
      } else {
        setNotice({ ok: false, text: data.error || 'Failed to save blog post.' });
      }
    } catch {
      setNotice({ ok: false, text: 'Network error saving blog post.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/blogs?id=${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      setNotice({ ok: true, text: 'Blog post deleted.' });
      await loadPosts();
    } else {
      setNotice({ ok: false, text: data.error || 'Delete failed.' });
    }
  }

  function insertSnippet(snippet: string) {
    if (!editing) return;
    setEditing({ ...editing, contentHtml: `${editing.contentHtml}\n${snippet}` });
  }

  if (editing) {
    return (
      <div className="admin-card">
        <div className="admin-topbar" style={{ marginBottom: '18px' }}>
          <h2 style={{ fontSize: '24px' }}>
            {editing.id ? 'Edit Blog Post' : 'Create New Blog Post'}
          </h2>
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
          <div className="admin-grid-2">
            <div className="admin-field">
              <label>Title *</label>
              <input
                type="text"
                className="admin-input"
                required
                value={editing.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setEditing({
                    ...editing,
                    title,
                    slug: editing.id ? editing.slug : makeSlug(title),
                  });
                }}
              />
            </div>

            <div className="admin-field">
              <label>URL Slug *</label>
              <input
                type="text"
                className="admin-input"
                required
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: makeSlug(e.target.value) })}
              />
            </div>
          </div>

          <div className="admin-grid-2">
            <div className="admin-field">
              <label>Category</label>
              <input
                type="text"
                className="admin-input"
                placeholder="Skin Tips, Skin Care, Laser Hair Removal..."
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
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

          <div className="admin-grid-2">
            <div className="admin-field">
              <label>Featured Image URL</label>
              <input
                type="text"
                className="admin-input"
                placeholder="/assets/uploads/blog/..."
                value={editing.image}
                onChange={(e) => setEditing({ ...editing, image: e.target.value })}
              />
            </div>

            <div className="admin-grid-2" style={{ gap: '10px' }}>
              <div className="admin-field">
                <label>Published Date</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editing.dateLong}
                  onChange={(e) => setEditing({ ...editing, dateLong: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Read Time</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editing.readTime}
                  onChange={(e) => setEditing({ ...editing, readTime: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="admin-field">
            <label>Excerpt</label>
            <textarea
              rows={2}
              className="admin-textarea"
              value={editing.excerpt}
              onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label>
              <span>Article Body (HTML)</span>
              <button
                type="button"
                className="admin-btn admin-btn-outline admin-btn-sm"
                onClick={() => setPreviewHtml((p) => !p)}
              >
                {previewHtml ? 'Edit HTML' : 'Live Preview'}
              </button>
            </label>

            {!previewHtml ? (
              <>
                <div className="admin-toolbar">
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                    onClick={() => insertSnippet('<h2>Section Heading</h2>')}
                  >
                    + H2
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                    onClick={() => insertSnippet('<h3>Subheading</h3>')}
                  >
                    + H3
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                    onClick={() => insertSnippet('<p>Paragraph text here.</p>')}
                  >
                    + Paragraph
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                    onClick={() =>
                      insertSnippet('<ul>\n  <li>Point 1</li>\n  <li>Point 2</li>\n</ul>')
                    }
                  >
                    + List
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-outline admin-btn-sm"
                    onClick={() => insertSnippet('<a href="/book-appointment">Book Appointment</a>')}
                  >
                    + Link
                  </button>
                </div>
                <textarea
                  rows={12}
                  className="admin-textarea admin-code"
                  value={editing.contentHtml}
                  onChange={(e) => setEditing({ ...editing, contentHtml: e.target.value })}
                />
              </>
            ) : (
              <div
                className="post-content"
                style={{
                  border: '1px solid #d8d0c6',
                  borderRadius: '4px',
                  padding: '20px',
                  background: '#faf8f5',
                }}
                dangerouslySetInnerHTML={{ __html: editing.contentHtml }}
              />
            )}
          </div>

          {/* FAQs */}
          <div
            style={{
              borderTop: '1px solid #ece6de',
              paddingTop: '18px',
              marginTop: '18px',
              marginBottom: '18px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px',
              }}
            >
              <h3 style={{ fontSize: '20px' }}>Article FAQs ({editing.faqs.length})</h3>
              <button
                type="button"
                className="admin-btn admin-btn-outline admin-btn-sm"
                onClick={() =>
                  setEditing({
                    ...editing,
                    faqs: [...editing.faqs, { question: '', answer: '' }],
                  })
                }
              >
                + Add FAQ
              </button>
            </div>
            {editing.faqs.map((faq, idx) => (
              <div
                key={idx}
                className="admin-grid-2"
                style={{
                  background: '#faf8f5',
                  padding: '12px',
                  borderRadius: '4px',
                  marginBottom: '10px',
                }}
              >
                <div className="admin-field" style={{ marginBottom: 0 }}>
                  <label>Question</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={faq.question}
                    onChange={(e) => {
                      const next = [...editing.faqs];
                      next[idx] = { ...next[idx], question: e.target.value };
                      setEditing({ ...editing, faqs: next });
                    }}
                  />
                </div>
                <div className="admin-field" style={{ marginBottom: 0 }}>
                  <label>
                    <span>Answer</span>
                    <button
                      type="button"
                      className="admin-btn admin-btn-danger admin-btn-sm"
                      onClick={() => {
                        const next = editing.faqs.filter((_, i) => i !== idx);
                        setEditing({ ...editing, faqs: next });
                      }}
                    >
                      Remove
                    </button>
                  </label>
                  <input
                    type="text"
                    className="admin-input"
                    value={faq.answer}
                    onChange={(e) => {
                      const next = [...editing.faqs];
                      next[idx] = { ...next[idx], answer: e.target.value };
                      setEditing({ ...editing, faqs: next });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Blog SEO */}
          <div style={{ borderTop: '1px solid #ece6de', paddingTop: '18px' }}>
            <h3 style={{ fontSize: '20px', marginBottom: '14px' }}>Blog Post SEO Metadata</h3>
            <div className="admin-grid-2">
              <div className="admin-field">
                <label>
                  <span>SEO Title</span>
                  <span>{editing.seo.title.length}/60</span>
                </label>
                <input
                  type="text"
                  className="admin-input"
                  value={editing.seo.title}
                  onChange={(e) =>
                    setEditing({ ...editing, seo: { ...editing.seo, title: e.target.value } })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Robots</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editing.robots}
                  onChange={(e) => setEditing({ ...editing, robots: e.target.value })}
                />
              </div>
            </div>

            <div className="admin-field">
              <label>
                <span>Meta Description</span>
                <span>{editing.seo.description.length}/160</span>
              </label>
              <textarea
                rows={2}
                className="admin-textarea"
                value={editing.seo.description}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    seo: { ...editing.seo, description: e.target.value },
                  })
                }
              />
            </div>

            <div className="admin-grid-2">
              <div className="admin-field">
                <label>OG Title</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editing.seo.ogTitle}
                  onChange={(e) =>
                    setEditing({ ...editing, seo: { ...editing.seo, ogTitle: e.target.value } })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Canonical URL</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="https://gloreaesthetic.ca/blog/..."
                  value={editing.canonicalUrl}
                  onChange={(e) => setEditing({ ...editing, canonicalUrl: e.target.value })}
                />
              </div>
            </div>

            <div className="admin-field">
              <label>Custom JSON-LD Schema (Optional JSON)</label>
              <textarea
                rows={4}
                className="admin-textarea admin-code"
                value={editing.rawJsonLd}
                onChange={(e) => setEditing({ ...editing, rawJsonLd: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
            <button type="submit" disabled={saving} className="admin-btn admin-btn-primary">
              {saving ? 'Saving…' : 'Save Blog Post'}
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
            placeholder="Search blogs by title, slug, or category…"
            style={{ maxWidth: '320px' }}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <select
            className="admin-select"
            style={{ maxWidth: '160px' }}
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
          <i className="ph ph-plus" /> Add New Blog
        </button>
      </div>

      {notice && (
        <div className={`admin-alert ${notice.ok ? 'admin-alert-ok' : 'admin-alert-err'}`}>
          {notice.text}
        </div>
      )}

      {loading ? (
        <p>Loading blog posts…</p>
      ) : posts.length === 0 ? (
        <p style={{ color: '#6e6a66' }}>No matching blog posts found.</p>
      ) : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.slug}>
                    <td>
                      <strong>{post.title}</strong>
                      <div style={{ fontSize: '12px', color: '#6e6a66' }}>/blog/{post.slug}</div>
                    </td>
                    <td>{post.category}</td>
                    <td>
                      <span className={`admin-badge admin-badge-${post.status}`}>
                        {post.status}
                      </span>
                    </td>
                    <td>{post.dateLong}</td>
                    <td>
                      <div className="admin-actions">
                        <a
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="admin-icon-btn admin-icon-btn-view"
                          title="View Live Post"
                          aria-label={`View ${post.title}`}
                        >
                          <i className="ph ph-eye" />
                        </a>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn-edit"
                          title="Edit Post"
                          aria-label={`Edit ${post.title}`}
                          onClick={() => setEditing(post)}
                        >
                          <i className="ph ph-pencil-simple" />
                        </button>
                        {post.id && (
                          <button
                            type="button"
                            className="admin-icon-btn admin-icon-btn-delete"
                            title="Delete Post"
                            aria-label={`Delete ${post.title}`}
                            onClick={() => handleDelete(post.id!, post.title)}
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
