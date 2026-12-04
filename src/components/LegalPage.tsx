import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import type { LegalPageData } from '@/data/legal';
import { getBeautySalonGraphSchema, SITE_URL } from '@/data/site';

export function LegalPage({
  data,
  pathname,
  breadcrumbLabel,
}: {
  data: LegalPageData;
  pathname: string;
  breadcrumbLabel: string;
}) {
  const schema = getBeautySalonGraphSchema(
    data.seo.title,
    data.seo.description,
    `${SITE_URL}${pathname}`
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
            <span>{breadcrumbLabel}</span>
          </div>
          <span className="section-label">{data.heroLabel}</span>
          <h1 dangerouslySetInnerHTML={{ __html: data.heroTitleHtml }} />
          <p>{data.heroSubtitle}</p>
        </div>
      </section>

      <main className="section">
        <div className="container legal-content">
          <p className="legal-intro">{data.intro}</p>
          {data.sections.map((section) => (
            <section key={section.heading} className="legal-section">
              <h2>{section.heading}</h2>
              <div dangerouslySetInnerHTML={{ __html: section.html }} />
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
