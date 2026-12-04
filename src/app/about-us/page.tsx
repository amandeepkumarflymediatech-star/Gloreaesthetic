import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { ABOUT_DATA } from '@/data/about';
import { getBeautySalonGraphSchema, SITE_URL } from '@/data/site';
import { getDynamicCustomJsonLd, getDynamicPageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata('/about-us', {
    title: ABOUT_DATA.seo.title,
    description: ABOUT_DATA.seo.description,
  });
}

export default async function AboutUsPage() {
  const customJsonLd = await getDynamicCustomJsonLd('/about-us');
  const schema =
    customJsonLd ||
    getBeautySalonGraphSchema(
      ABOUT_DATA.seo.title,
      ABOUT_DATA.seo.description,
      `${SITE_URL}/about-us`
    );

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
            <span>About</span>
          </div>
          <span className="section-label">{ABOUT_DATA.hero.label}</span>
          <h1>
            {ABOUT_DATA.hero.titlePrefix}
            <em style={{ fontStyle: 'italic', color: 'var(--color-accent)' }}>
              {ABOUT_DATA.hero.titleHighlight}
            </em>
          </h1>
          <p>{ABOUT_DATA.hero.description}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="about-story">
            <div className="about-story-image reveal">
              <img
                src={ABOUT_DATA.story.image}
                alt={ABOUT_DATA.story.imageAlt}
                loading="lazy"
                style={{ width: '100%', borderRadius: '2px' }}
              />
            </div>
            <div className="reveal reveal-delay-1">
              <span className="section-label">{ABOUT_DATA.story.label}</span>
              <h2 className="section-title" style={{ marginBottom: '20px' }}>
                {ABOUT_DATA.story.titlePrefix}
                <em>{ABOUT_DATA.story.titleHighlight}</em>
              </h2>
              {ABOUT_DATA.story.paragraphs.map((p) => (
                <p
                  key={p}
                  style={{
                    color: 'var(--color-text-secondary)',
                    lineHeight: 1.9,
                    marginBottom: '16px',
                  }}
                >
                  {p}
                </p>
              ))}
              <Link href={ABOUT_DATA.story.ctaHref} className="btn btn-dark">
                {ABOUT_DATA.story.ctaLabel}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-bg">
        <div className="container" style={{ maxWidth: '760px', textAlign: 'center' }}>
          <div className="reveal">
            <span className="section-label">{ABOUT_DATA.approach.label}</span>
            <h3 className="section-title" style={{ marginBottom: '20px' }}>
              {ABOUT_DATA.approach.titlePrefix}
              <em>{ABOUT_DATA.approach.titleHighlight}</em>
            </h3>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.9 }}>
              {ABOUT_DATA.approach.description}
            </p>
          </div>
        </div>
      </section>

      <section className="how-it-works">
        <div className="container">
          <div className="section-header section-header-center reveal">
            <div>
              <span className="section-label">{ABOUT_DATA.process.label}</span>
              <h4 className="section-title">
                {ABOUT_DATA.process.titlePrefix}
                <em>{ABOUT_DATA.process.titleHighlight}</em>
              </h4>
              <p className="section-intro about-process-intro">{ABOUT_DATA.process.intro}</p>
            </div>
          </div>
          <div className="how-steps">
            {ABOUT_DATA.process.steps.map((step, idx) => (
              <div
                key={step.title}
                className={`how-step reveal${idx > 0 ? ` reveal-delay-${idx}` : ''}`}
              >
                <div className="how-step-icon">
                  <i className={`ph ${step.icon}`} />
                </div>
                <h4>{step.title}</h4>
                <p>{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section about-difference" aria-labelledby="difference-title">
        <div className="container">
          <div className="about-difference-heading reveal">
            <span className="section-label">{ABOUT_DATA.difference.label}</span>
            <h5 id="difference-title" className="section-title">
              {ABOUT_DATA.difference.titlePrefix}
              <em>{ABOUT_DATA.difference.titleHighlight}</em>
            </h5>
          </div>
          <div className="about-difference-list">
            {ABOUT_DATA.difference.items.map((item, idx) => (
              <article
                key={item.index}
                className={`about-difference-item reveal${idx > 0 ? ` reveal-delay-${idx}` : ''}`}
              >
                <div className="about-difference-index" aria-hidden="true">
                  {item.index}
                </div>
                <div className="about-difference-title">
                  <i className={`ph ${item.icon} about-difference-icon`} aria-hidden="true" />
                  <h4>{item.title}</h4>
                </div>
                <p className="about-difference-copy">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="banner-section">
        <div className="banner-bg">
          <img src="/assets/images/hero/banner-bg.jpg" alt="" aria-hidden="true" />
        </div>
        <div className="banner-overlay" />
        <div className="container banner-content reveal">
          <span className="section-label">{ABOUT_DATA.banner.label}</span>
          <h6 className="section-title">
            {ABOUT_DATA.banner.titlePrefix}
            <em>{ABOUT_DATA.banner.titleHighlight}</em>
          </h6>
          <p>{ABOUT_DATA.banner.description}</p>
          <Link href={ABOUT_DATA.banner.ctaHref} className="btn btn-outline-white">
            {ABOUT_DATA.banner.ctaLabel}
          </Link>
        </div>
      </section>

      <section className="faq-section">
        <div className="container">
          <div className="section-header section-header-center reveal">
            <div>
              <span className="section-label">FAQ’S</span>
              <h2 className="section-title">
                Your Questions, <em>Answered</em>
              </h2>
            </div>
          </div>
          <div className="faq-list reveal">
            {ABOUT_DATA.faqs.map((faq) => (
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
