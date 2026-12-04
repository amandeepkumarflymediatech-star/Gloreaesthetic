import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { TestimonialsSlider } from '@/components/TestimonialsSlider';
import { HOME_DATA } from '@/data/home';
import {
  BUSINESS_INFO,
  getBeautySalonGraphSchema,
  SITE_URL,
} from '@/data/site';
import { getDynamicCustomJsonLd, getDynamicPageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata('/', {
    title: HOME_DATA.seo.title,
    description: HOME_DATA.seo.description,
  });
}

export default async function HomePage() {
  const customJsonLd = await getDynamicCustomJsonLd('/');
  const schema =
    customJsonLd ||
    getBeautySalonGraphSchema(
      HOME_DATA.seo.title,
      'Discover personalized facials, skin treatments, waxing and brow services at Glore Aesthetic in Chestermere, Alberta.',
      `${SITE_URL}/`
    );

  return (
    <>
      <JsonLd data={schema} />

      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label animate-hero-label">{HOME_DATA.hero.label}</span>
          <h1 className="hero-title animate-hero-title">
            {HOME_DATA.hero.titleLine1}
            <em>{HOME_DATA.hero.titleHighlight}</em>
          </h1>
          <p className="hero-sub animate-hero-sub">{HOME_DATA.hero.subtitle}</p>
          <div className="hero-actions animate-hero-action">
            <Link href={HOME_DATA.hero.primaryCta.href} className="btn btn-dark">
              {HOME_DATA.hero.primaryCta.label}
            </Link>
            <Link href={HOME_DATA.hero.secondaryCta.href} className="btn btn-outline">
              <i className="ph ph-play-circle" /> {HOME_DATA.hero.secondaryCta.label}
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <img
            src={HOME_DATA.hero.image}
            alt={HOME_DATA.hero.imageAlt}
            loading="eager"
          />
        </div>
      </section>

      {/* Services */}
      <section className="section">
        <div className="hero-marquee" aria-label="Glore Aesthetic services">
          <div className="hero-marquee-track">
            {HOME_DATA.marqueeItems.map((item) => (
              <span key={`m1-${item}`} style={{ display: 'contents' }}>
                <span>{item}</span>
                <i className="ph ph-sparkle" />
              </span>
            ))}
            {HOME_DATA.marqueeItems.map((item) => (
              <span key={`m2-${item}`} style={{ display: 'contents' }}>
                <span aria-hidden="true">{item}</span>
                <i className="ph ph-sparkle" aria-hidden="true" />
              </span>
            ))}
          </div>
        </div>

        <div className="container">
          <div className="section-header reveal">
            <div>
              <span className="section-label" style={{ paddingTop: '15px' }}>
                {HOME_DATA.servicesSection.label}
              </span>
              <h2 className="section-title">
                {HOME_DATA.servicesSection.titlePrefix}
                <em>{HOME_DATA.servicesSection.titleHighlight}</em>
              </h2>
              <p className="section-intro">{HOME_DATA.servicesSection.intro}</p>
            </div>
            <Link href="/skin-treatments" className="view-all">
              View All Services <i className="ph ph-arrow-right" />
            </Link>
          </div>

          <h3 className="services-subtitle">
            {HOME_DATA.servicesSection.subtitlePrefix}
            <em>{HOME_DATA.servicesSection.subtitleHighlight}</em>
          </h3>

          <div className="services-grid">
            {HOME_DATA.servicesSection.cards.map((card, idx) => (
              <div key={card.href} className={`service-card reveal reveal-delay-${idx}`}>
                <div className="service-card-image">
                  <img src={card.image} alt={card.title} loading="lazy" />
                </div>
                <div className="service-card-body">
                  <h4>{card.title}</h4>
                  <p>{card.description}</p>
                  <Link href={card.href} className="service-card-link">
                    Learn More <i className="ph ph-arrow-right" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Care Promise */}
      <section className="trust-bar care-promise-section">
        <div className="trust-intro">
          {HOME_DATA.carePromise.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p>
            {HOME_DATA.carePromise.ctaPrefix}
            <Link href={HOME_DATA.carePromise.ctaHref} className="trust-intro-link">
              {HOME_DATA.carePromise.ctaLabel}
            </Link>
          </p>
        </div>

        <div className="trust-bar-grid">
          {HOME_DATA.carePromise.items.map((item, idx) => (
            <div
              key={item.title}
              className={`trust-item reveal${idx > 0 ? ` reveal-delay-${idx}` : ''}`}
            >
              <div className="trust-icon">
                <i className={`ph ${item.icon}`} />
              </div>
              <div className="trust-text">
                <strong>{item.title}</strong>
                <span>{item.description}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Philosophy Split */}
      <section className="philosophy-split reveal">
        <div className="philosophy-image">
          <img
            src={HOME_DATA.philosophy.image}
            alt={HOME_DATA.philosophy.imageAlt}
            loading="lazy"
          />
        </div>
        <div className="philosophy-content">
          <span className="section-label">{HOME_DATA.philosophy.label}</span>
          <h4 className="section-title">
            {HOME_DATA.philosophy.titlePrefix}
            <em>{HOME_DATA.philosophy.titleHighlight}</em>
          </h4>
          <p className="philosophy-intro">{HOME_DATA.philosophy.intro}</p>
          <div className="philosophy-points">
            {HOME_DATA.philosophy.points.map((point) => (
              <div key={point.title} className="philosophy-point">
                <strong>{point.title}</strong>
                {point.description}
              </div>
            ))}
          </div>
          <Link href={HOME_DATA.philosophy.ctaHref} className="btn btn-dark">
            {HOME_DATA.philosophy.ctaLabel}
          </Link>
        </div>
      </section>

      {/* Brow Dark Section */}
      <section className="brow-section">
        <div className="container">
          <div className="brow-header reveal">
            <span className="section-label">{HOME_DATA.browSection.label}</span>
            <h5 className="section-title">
              {HOME_DATA.browSection.titlePrefix}
              <em>{HOME_DATA.browSection.titleHighlight}</em>
            </h5>
            <p className="brow-intro">{HOME_DATA.browSection.intro}</p>
          </div>
          <div className="brow-grid">
            {HOME_DATA.browSection.cards.map((card, idx) => (
              <div
                key={card.title}
                className={`brow-card${card.featured ? ' featured' : ''} reveal reveal-delay-${idx}`}
              >
                <div className="brow-card-icon">
                  <i className={`ph ${card.icon}`} />
                </div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </div>
            ))}
          </div>
          <div className="brow-cta reveal">
            <Link href={HOME_DATA.browSection.ctaHref}>
              {HOME_DATA.browSection.ctaLabel} <i className="ph ph-arrow-right" />
            </Link>
          </div>
        </div>
      </section>

      {/* Banner */}
      <section className="banner-section">
        <div className="banner-bg">
          <img src={HOME_DATA.banner.image} alt="" aria-hidden="true" />
        </div>
        <div className="banner-overlay" />
        <div className="container banner-content reveal">
          <span className="section-label">{HOME_DATA.banner.label}</span>
          <h6 className="section-title">
            <em>{HOME_DATA.banner.titlePrefix}</em>
            {HOME_DATA.banner.titleSuffix}
          </h6>
          <p>{HOME_DATA.banner.description}</p>
          <Link href={HOME_DATA.banner.ctaHref} className="btn btn-outline-white">
            {HOME_DATA.banner.ctaLabel}
          </Link>
          <div className="banner-trust">
            {HOME_DATA.banner.trustItems.map((item) => (
              <div key={item.label} className="banner-trust-item">
                <i className={`ph ${item.icon}`} /> {item.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials-section">
        <div className="container">
          <div className="section-header section-header-center reveal">
            <div>
              <span className="section-label">Client Love</span>
              <h2 className="section-title">
                Notes Of Our Happy Faces – <em>Our Glow Stories</em>
              </h2>
            </div>
          </div>
          <TestimonialsSlider />
        </div>
      </section>

      {/* Location */}
      <section className="section home-location">
        <div className="container">
          <div className="section-header section-header-center reveal">
            <div>
              <span className="section-label">Visit Us</span>
              <h2 className="section-title">
                Find Glore <em>Aesthetic</em>
              </h2>
              <p className="section-sub">Visit us at {BUSINESS_INFO.address.full}.</p>
            </div>
          </div>
          <div className="map-embed reveal">
            <iframe
              src={BUSINESS_INFO.mapEmbedUrl}
              width="600"
              height="450"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              title="Glore Aesthetic Chestermere location"
            />
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="faq-section">
        <div className="container">
          <div className="section-header section-header-center reveal">
            <div>
              <span className="section-label">FAQs</span>
              <h2 className="section-title">
                Your Skin Glow <em>Questions</em>
              </h2>
            </div>
          </div>
          <div className="faq-list reveal">
            {HOME_DATA.faqs.map((faq) => (
              <details key={faq.question} className="faq-item">
                <summary>
                  {faq.question}
                  <i className="ph ph-plus" />
                </summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
