import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="section" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center' }}>
      <div className="container" style={{ textAlign: 'center', maxWidth: '600px' }}>
        <span className="section-label">404</span>
        <h1 className="section-title" style={{ marginBottom: '16px' }}>
          Page Not <em>Found</em>
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '28px' }}>
          The page you are looking for might have been moved or does not exist. Explore our
          treatments or return home.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/" className="btn btn-dark">
            Back to Home
          </Link>
          <Link href="/skin-treatments" className="btn btn-outline">
            Explore Services
          </Link>
        </div>
      </div>
    </section>
  );
}
