import Link from 'next/link';
import { Suspense } from 'react';
import { JsonLd } from '@/components/JsonLd';
import { ServicesCatalog } from '@/components/ServicesCatalog';
import type { ServiceCategory } from '@/data/services';
import { getBeautySalonGraphSchema, SITE_URL } from '@/data/site';
import { getDynamicCustomJsonLd } from '@/lib/seo';

export async function ServicesLandingPage({
  pathname,
  pageTitle,
  pageDescription,
  heroTitlePrefix = 'Our ',
  heroTitleHighlight = 'Services',
  heroSubtitle = 'Expert treatments crafted for your skin, your brows, and your confidence',
  breadcrumbLabel = 'Services',
  initialCategory = 'all',
}: {
  pathname: string;
  pageTitle: string;
  pageDescription: string;
  heroTitlePrefix?: string;
  heroTitleHighlight?: string;
  heroSubtitle?: string;
  breadcrumbLabel?: string;
  initialCategory?: 'all' | ServiceCategory;
}) {
  const customJsonLd = await getDynamicCustomJsonLd(pathname);
  const schema =
    customJsonLd ||
    getBeautySalonGraphSchema(pageTitle, pageDescription, `${SITE_URL}${pathname}`);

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
            <span>{breadcrumbLabel}</span>
          </div>
          <span className="section-label">What We Offer</span>
          <h1>
            {heroTitlePrefix}
            <em style={{ fontStyle: 'italic', color: 'var(--color-accent)' }}>
              {heroTitleHighlight}
            </em>
          </h1>
          <p>{heroSubtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Suspense fallback={<div>Loading services…</div>}>
            <ServicesCatalog initialCategory={initialCategory} />
          </Suspense>
        </div>
      </section>

      <section className="banner-section">
        <div className="banner-bg">
          <img src="/assets/images/hero/banner-bg.jpg" alt="" aria-hidden="true" />
        </div>
        <div className="banner-overlay" />
        <div className="container banner-content reveal">
          <span className="section-label">Not Sure Where To Start?</span>
          <h2 className="section-title">
            Let Us Help You <em>Choose</em>
          </h2>
          <p>
            Every appointment begins with a personalized consultation to recommend the right
            treatment for your skin.
          </p>
          <Link href="/book-appointment" className="btn btn-outline-white">
            Book a Consultation
          </Link>
        </div>
      </section>
    </>
  );
}
