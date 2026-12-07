import Link from 'next/link';
import { getAdminSession } from '@/lib/admin-auth';
import { getAdminDashboardStats, isDbConfigured } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const session = await getAdminSession();
  if (!session) return null;

  let stats = {
    blogsTotal: 0,
    blogsPublished: 0,
    seoPagesTotal: 0,
    bookingsTotal: 0,
    bookingsPending: 0,
    contactsTotal: 0,
    faqsTotal: 0,
    faqsPublished: 0,
  };
  let dbError = '';

  if (isDbConfigured()) {
    try {
      stats = await getAdminDashboardStats();
    } catch {
      dbError = 'Unable to connect to MySQL. Check your .env.local MySQL credentials.';
    }
  }

  const cards = [
    {
      title: 'Blog Posts',
      value: stats.blogsTotal,
      sub: `${stats.blogsPublished} published`,
      href: '/admin/blogs',
      cta: 'Manage Blogs',
      icon: 'ph-article',
    },
    {
      title: 'Page SEO Routes',
      value: stats.seoPagesTotal,
      sub: 'Titles, meta, OG & JSON-LD',
      href: '/admin/seo',
      cta: 'Manage SEO',
      icon: 'ph-magnifying-glass',
    },
    {
      title: 'Bookings',
      value: stats.bookingsTotal,
      sub: `${stats.bookingsPending} pending`,
      href: '/admin/bookings',
      cta: 'Manage Bookings',
      icon: 'ph-calendar-check',
    },
    {
      title: 'Contact Inquiries',
      value: stats.contactsTotal,
      sub: 'Form & sidebar leads',
      href: '/admin/contacts',
      cta: 'Manage Contacts',
      icon: 'ph-envelope-simple',
    },
  ];

  return (
    <>
      <div className="admin-topbar">
        <h1 className="admin-page-title">Admin Dashboard</h1>
      </div>

      {dbError && <div className="admin-alert admin-alert-err">{dbError}</div>}

      <div className="admin-stats-grid">
        {cards.map((card) => (
          <div key={card.href} className="admin-card admin-stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: '#6e6a66' }}>
                {card.title}
              </span>
              <i className={`ph ${card.icon}`} style={{ fontSize: '20px', color: '#9a705d' }} />
            </div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '42px', fontWeight: 600, margin: '8px 0 4px' }}>
              {card.value}
            </div>
            <div style={{ fontSize: '13px', color: '#6e6a66', marginBottom: '16px' }}>{card.sub}</div>
            <Link href={card.href} className="admin-btn admin-btn-outline admin-btn-sm">
              {card.cta} →
            </Link>
          </div>
        ))}
      </div>

      <div className="admin-grid-2" style={{ marginTop: '20px' }}>
        <div className="admin-card">
          <h2 style={{ fontSize: '24px', marginBottom: '8px' }}>Global Header &amp; Footer Scripts</h2>
          <p style={{ fontSize: '14px', color: '#6e6a66', marginBottom: '16px' }}>
            Inject Google Tag Manager, Meta Pixel, verification meta tags, or chat widgets globally across the website.
          </p>
          <Link href="/admin/scripts" className="admin-btn admin-btn-primary admin-btn-sm">
            Open Global Scripts Editor →
          </Link>
        </div>

        <div className="admin-card">
          <h2 style={{ fontSize: '24px', marginBottom: '8px' }}>Email Notification Recipients</h2>
          <p style={{ fontSize: '14px', color: '#6e6a66', marginBottom: '16px' }}>
            Manage To, CC, and BCC email addresses that receive contact inquiry and appointment notifications.
          </p>
          <Link href="/admin/email-settings" className="admin-btn admin-btn-primary admin-btn-sm">
            Manage Email Recipients →
          </Link>
        </div>
      </div>

      <div className="admin-card" style={{ marginTop: '20px' }}>
        <h2 style={{ fontSize: '24px', marginBottom: '8px' }}>
          FAQs Section ({stats.faqsTotal} total, {stats.faqsPublished} published)
        </h2>
        <p style={{ fontSize: '14px', color: '#6e6a66', marginBottom: '16px' }}>
          Add, edit, reorder, or hide frequently asked questions displayed dynamically on the Home and About Us pages.
        </p>
        <Link href="/admin/faqs" className="admin-btn admin-btn-primary admin-btn-sm">
          Manage Dynamic FAQs →
        </Link>
      </div>
    </>
  );
}
