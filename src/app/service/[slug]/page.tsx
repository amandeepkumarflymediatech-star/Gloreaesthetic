import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookServiceButton } from '@/components/BookServiceButton';
import { JsonLd } from '@/components/JsonLd';
import { getServiceBySlug, SERVICES } from '@/data/services';
import { BUSINESS_INFO, SITE_URL } from '@/data/site';
import { getDynamicCustomJsonLd, getDynamicPageMetadata } from '@/lib/seo';

export function generateStaticParams() {
  return SERVICES.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return {};

  return getDynamicPageMetadata(`/service/${service.slug}`, {
    title: service.seo.title,
    description: service.seo.description,
    ogTitle: service.seo.ogTitle,
    ogDescription: service.seo.ogDescription,
    ogImage: service.seo.ogImage || `${SITE_URL}${service.image}`,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  const customJsonLd = await getDynamicCustomJsonLd(`/service/${service.slug}`);

  const relatedServices = service.relatedSlugs
    .map((relSlug) => getServiceBySlug(relSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const categoryUrl =
    service.category === 'Brow Services'
      ? '/brow-services'
      : service.category === 'Waxing'
      ? '/waxing-services'
      : '/skin-treatments';

  const serviceSchema = customJsonLd || {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.fullDescription,
    image: `${SITE_URL}${service.image}`,
    url: `${SITE_URL}/service/${service.slug}`,
    provider: {
      '@type': 'BeautySalon',
      name: BUSINESS_INFO.name,
      telephone: BUSINESS_INFO.phoneSchema,
      url: SITE_URL,
    },
    offers: {
      '@type': 'Offer',
      price: service.price.toFixed(2),
      priceCurrency: 'CAD',
    },
  };

  return (
    <>
      <JsonLd data={serviceSchema} />

      <section className="section">
        <div className="container">
          <div className="breadcrumb" style={{ color: 'var(--color-text-secondary)', marginBottom: '36px' }}>
            <Link href="/">Home</Link>
            <i className="ph ph-caret-right" style={{ fontSize: '12px' }} />
            <Link href="/skin-treatments">Services</Link>
            <i className="ph ph-caret-right" style={{ fontSize: '12px' }} />
            <span>{service.name}</span>
          </div>

          <div className="service-detail-grid">
            <div className="service-detail-image reveal">
              <img src={service.image} alt={service.name} />
            </div>

            <div className="reveal reveal-delay-1">
              <span className="service-badge">{service.category}</span>
              <h1 style={{ fontSize: 'clamp(36px,4vw,56px)', marginBottom: '8px' }}>
                {service.name}
              </h1>
              <div className="service-detail-price">{service.priceLabel}</div>
              <p className="service-detail-desc">{service.fullDescription}</p>

              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginBottom: '40px' }}>
                <BookServiceButton serviceId={service.id} />
                <Link href="/contact-us" className="btn btn-outline">
                  Ask a Question
                </Link>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  padding: '24px',
                  background: 'var(--color-bg-secondary)',
                  borderRadius: '2px',
                  border: '1px solid var(--color-border)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '13px',
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  <i
                    className="ph ph-shield-check"
                    style={{ color: 'var(--color-accent)', fontSize: '18px' }}
                  />
                  Safe, professional-grade products and techniques
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '13px',
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  <i
                    className="ph ph-user-circle"
                    style={{ color: 'var(--color-accent)', fontSize: '18px' }}
                  />
                  Personalized to your skin type and concerns
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '13px',
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  <i
                    className="ph ph-clock"
                    style={{ color: 'var(--color-accent)', fontSize: '18px' }}
                  />
                  Available Mon–Sun, 9:00 AM – 7:00 PM
                </div>
              </div>
            </div>
          </div>

          {relatedServices.length > 0 && (
            <div style={{ marginTop: '80px' }}>
              <div className="section-header reveal" style={{ marginBottom: '36px' }}>
                <div>
                  <span className="section-label">More {service.category}</span>
                  <h2 className="section-title">
                    You Might Also <em>Like</em>
                  </h2>
                </div>
                <Link href={categoryUrl} className="view-all">
                  View All <i className="ph ph-arrow-right" />
                </Link>
              </div>

              <div className="services-page-grid">
                {relatedServices.map((rel, idx) => (
                  <div key={rel.slug} className={`service-page-card reveal reveal-delay-${idx}`}>
                    <div className="service-page-card-image">
                      <img src={rel.image} alt={rel.name} loading="lazy" />
                    </div>
                    <div className="service-page-card-body">
                      <span className="service-badge">{rel.category}</span>
                      <h3>{rel.name}</h3>
                      <div className="service-price">{rel.priceLabel}</div>
                      <p>{rel.shortDescription}</p>
                      <Link
                        href={`/service/${rel.slug}`}
                        className="btn btn-dark"
                        style={{ fontSize: '11px', padding: '10px 22px' }}
                      >
                        Learn More
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
