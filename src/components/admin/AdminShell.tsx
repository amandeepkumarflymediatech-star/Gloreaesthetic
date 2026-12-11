'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AdminLoginForm } from './AdminLoginForm';

const ADMIN_NAV = [
  { href: '/admin', label: 'Dashboard', icon: 'ph-squares-four', exact: true },
  { href: '/admin/blogs', label: 'Blogs', icon: 'ph-article', exact: false },
  { href: '/admin/faqs', label: 'FAQs', icon: 'ph-question', exact: false },
  { href: '/admin/seo', label: 'Page SEO', icon: 'ph-magnifying-glass', exact: false },
  { href: '/admin/scripts', label: 'Global Header & Footer', icon: 'ph-code', exact: false },
  { href: '/admin/bookings', label: 'Bookings', icon: 'ph-calendar-check', exact: false },
  { href: '/admin/contacts', label: 'Contacts', icon: 'ph-envelope-simple', exact: false },
  { href: '/admin/email-settings', label: 'Email Recipients', icon: 'ph-at', exact: false },
];

export function AdminShell({
  initialUsername,
  adminConfigured,
  dbConfigured,
  children,
}: {
  initialUsername: string | null;
  adminConfigured: boolean;
  dbConfigured: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [username, setUsername] = useState<string | null>(initialUsername);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setUsername(null);
    router.refresh();
  }

  if (!username) {
    return (
      <AdminLoginForm
        adminConfigured={adminConfigured}
        dbConfigured={dbConfigured}
        onLoggedIn={(user) => {
          setUsername(user);
          router.refresh();
        }}
      />
    );
  }

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${mobileMenuOpen ? ' open' : ''}`}>
        <div>
          <div className="admin-brand">
            <div>
              <div className="admin-brand-title">GLORE</div>
              <div className="admin-brand-sub">Admin CMS</div>
            </div>
            <button
              type="button"
              className="admin-mobile-toggle"
              aria-label={mobileMenuOpen ? 'Close admin menu' : 'Open admin menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <i className={`ph ${mobileMenuOpen ? 'ph-x' : 'ph-list'}`} />
            </button>
          </div>

          <div className="admin-sidebar-collapsible">
            <nav className="admin-nav" aria-label="Admin navigation">
              {ADMIN_NAV.map((item) => {
                const active = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`admin-nav-btn${active ? ' active' : ''}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <i className={`ph ${item.icon}`} /> {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="admin-sidebar-footer admin-sidebar-collapsible">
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
        {!dbConfigured && (
          <div className="admin-alert admin-alert-err">
            <strong>MySQL not configured:</strong> Set <code>MYSQL_*</code> or{' '}
            <code>DATABASE_URL</code> in <code>.env.local</code> before saving changes.
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
