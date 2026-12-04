import type { Metadata } from 'next';
import Link from 'next/link';
import { GalleryGrid } from '@/components/GalleryGrid';
import { JsonLd } from '@/components/JsonLd';
import { getBeautySalonGraphSchema, SITE_URL } from '@/data/site';
import { getDynamicCustomJsonLd, getDynamicPageMetadata } from '@/lib/seo';

const PAGE_TITLE = 'Beauty Gallery | Glore Aesthetic';
const PAGE_DESCRIPTION =
  'View Glore Aesthetic’s beauty gallery in Chestermere and see our skin care, brow and waxing service experience before booking your visit.';

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata('/gallery', {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  });
}

export default async function GalleryPage() {
  const customJsonLd = await getDynamicCustomJsonLd('/gallery');
  const schema =
    customJsonLd || getBeautySalonGraphSchema(PAGE_TITLE, PAGE_DESCRIPTION, `${SITE_URL}/gallery`);

  return (
    <>
      <JsonLd data={schema} />

      <section className="page-hero page-hero-dark">
        <div className="page-hero-bg">
          <div
            style={{
              width: '100%',
              height: '100%',
              background: 'linear-gradient(135deg,#1a1a1a,#2d2520)',
            }}
          />
        </div>
        <div className="page-hero-content">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <i className="ph ph-caret-right" style={{ fontSize: '12px' }} />
            <span>Gallery</span>
          </div>
          <span className="section-label">Our Work</span>
          <h1>
            The Glore <em style={{ fontStyle: 'italic', color: 'var(--color-accent)' }}>Gallery</em>
          </h1>
          <p>A glimpse into the treatments and transformations we love creating</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <GalleryGrid />
        </div>
      </section>

      <section className="banner-section">
        <div className="banner-bg">
          <img src="/assets/images/hero/banner-bg.jpg" alt="" aria-hidden="true" />
        </div>
        <div className="banner-overlay" />
        <div className="container banner-content reveal">
          <span className="section-label">Experience It Yourself</span>
          <h2 className="section-title">
            Ready For Your <em>Transformation?</em>
          </h2>
          <p>Book your appointment today and experience the Glore difference.</p>
          <Link href="/book-appointment" className="btn btn-outline-white">
            Book Appointment
          </Link>
        </div>
      </section>
    </>
  );
}
