'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AdminLoginForm } from './AdminLoginForm';
import { BlogsManager } from './BlogsManager';
import { BookingsManager, ContactsManager } from './BookingsContactsManager';
import { EmailSettingsManager } from './EmailSettingsManager';
import { GlobalScriptsManager } from './GlobalScriptsManager';
import { SeoManager } from './SeoManager';

type AdminTab = 'blogs' | 'seo' | 'scripts' | 'bookings' | 'contacts' | 'email';

const TAB_TITLES: Record<AdminTab, string> = {
  blogs: 'Blog Posts Manager',
  seo: 'Dynamic Page SEO Manager',
  scripts: 'Global Header & Footer Scripts',
  bookings: 'Appointments & Bookings',
  contacts: 'Contact Inquiries',
  email: 'Email Notification Recipients',
};

export function AdminDashboard({
  initialUsername,
  adminConfigured,
  dbConfigured,
}: {
  initialUsername: string | null;
  adminConfigured: boolean;
  dbConfigured: boolean;
}) {
  const [username, setUsername] = useState<string | null>(initialUsername);
  const [tab, setTab] = useState<AdminTab>('blogs');

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setUsername(null);
  }

  if (!username) {
    return (
      <AdminLoginForm
        adminConfigured={adminConfigured}
        dbConfigured={dbConfigured}
        onLoggedIn={(user) => setUsername(user)}
      />
    );
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div>
          <div className="admin-brand">
            <div className="admin-brand-title">GLORE</div>
            <div className="admin-brand-sub">Admin CMS</div>
          </div>

          <nav className="admin-nav">
            <button
              type="button"
              className={`admin-nav-btn${tab === 'blogs' ? ' active' : ''}`}
              onClick={() => setTab('blogs')}
            >
              <i className="ph ph-article" /> Blogs
            </button>
            <button
              type="button"
              className={`admin-nav-btn${tab === 'seo' ? ' active' : ''}`}
              onClick={() => setTab('seo')}
            >
              <i className="ph ph-magnifying-glass" /> Page SEO
            </button>
            <button
              type="button"
              className={`admin-nav-btn${tab === 'scripts' ? ' active' : ''}`}
              onClick={() => setTab('scripts')}
            >
              <i className="ph ph-code" /> Global Header &amp; Footer
            </button>
            <button
              type="button"
              className={`admin-nav-btn${tab === 'bookings' ? ' active' : ''}`}
              onClick={() => setTab('bookings')}
            >
              <i className="ph ph-calendar-check" /> Bookings
            </button>
            <button
              type="button"
              className={`admin-nav-btn${tab === 'contacts' ? ' active' : ''}`}
              onClick={() => setTab('contacts')}
            >
              <i className="ph ph-envelope-simple" /> Contacts
            </button>
            <button
              type="button"
              className={`admin-nav-btn${tab === 'email' ? ' active' : ''}`}
              onClick={() => setTab('email')}
            >
              <i className="ph ph-at" /> Email Recipients
            </button>
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.65)', padding: '0 6px' }}>
            Signed in as <strong>{username}</strong>
          </div>
          <Link href="/" className="admin-nav-btn" style={{ padding: '9px 12px' }}>
            <i className="ph ph-arrow-square-out" /> View Live Site
          </Link>
          <button
            type="button"
            className="admin-nav-btn"
            style={{ padding: '9px 12px', color: '#f3b4ae' }}
            onClick={handleLogout}
          >
            <i className="ph ph-sign-out" /> Sign Out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <h1 className="admin-page-title">{TAB_TITLES[tab]}</h1>
        </div>

        {!dbConfigured && (
          <div className="admin-alert admin-alert-err">
            <strong>MySQL not configured:</strong> Set <code>MYSQL_*</code> or{' '}
            <code>DATABASE_URL</code> in <code>.env.local</code> before saving changes.
          </div>
        )}

        {tab === 'blogs' && <BlogsManager />}
        {tab === 'seo' && <SeoManager />}
        {tab === 'scripts' && <GlobalScriptsManager />}
        {tab === 'bookings' && <BookingsManager />}
        {tab === 'contacts' && <ContactsManager />}
        {tab === 'email' && <EmailSettingsManager />}
      </main>
    </div>
  );
}
