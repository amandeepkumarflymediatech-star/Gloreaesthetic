import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '404 — Page Not Found | Glore Aesthetic',
  description:
    'The page you are looking for could not be found. Explore skincare, brow, and waxing services at Glore Aesthetic.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <section
      className="section"
      style={{
        minHeight: '65vh',
        display: 'flex',
        alignItems: 'center',
        padding: '72px 0',
      }}
    >
      <div className="container" style={{ textAlign: 'center', maxWidth: '640px' }}>
        <span className="section-label">Error 404</span>
        <div
          aria-hidden="true"
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: 'clamp(64px, 14vw, 112px)',
            fontWeight: 400,
            lineHeight: 0.95,
            color: 'var(--color-accent)',
            marginBottom: '12px',
          }}
        >
          404
        </div>
        <h1 className="section-title" style={{ marginBottom: '16px' }}>
          Page Not <em>Found</em>
        </h1>
        <p
          style={{
            color: 'var(--color-text-secondary)',
            marginBottom: '32px',
            lineHeight: 1.75,
          }}
        >
          The page you are looking for might have been moved, contains an invalid URL, or does not
          exist. Explore our treatments or return home.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/" className="btn btn-dark">
            Back to Home
          </Link>
          <Link href="/skin-treatments" className="btn btn-outline">
            Explore Services
          </Link>
          <Link href="/book-appointment" className="btn btn-outline">
            Book Appointment
          </Link>
        </div>
      </div>
    </section>
  );
}
