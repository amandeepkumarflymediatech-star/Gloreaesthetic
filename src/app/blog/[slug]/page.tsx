import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { SidebarConsultationForm } from '@/components/SidebarConsultationForm';
import { buildPageMetadata, BUSINESS_INFO, SITE_URL } from '@/data/site';
import { getPublishedBlogBySlug, getPublishedBlogs } from '@/lib/content';
import { getTurnstileSiteKey } from '@/lib/turnstile';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogBySlug(slug);
  if (!post) return {};

  const ogImg = post.image
    ? post.image.startsWith('http')
      ? post.image
      : `${SITE_URL}${post.image}`
    : BUSINESS_INFO.defaultOgImage;

  const canonical =
    'canonicalUrl' in post && post.canonicalUrl
      ? post.canonicalUrl
      : `${SITE_URL}/blog/${post.slug}`;

  const base = buildPageMetadata({
    title: post.seo.title || post.title,
    description: post.seo.description || post.excerpt,
    pathname: `/blog/${post.slug}`,
    ogTitle: post.seo.ogTitle || post.seo.title || post.title,
    ogDescription: post.seo.ogDescription || post.seo.description || post.excerpt,
    ogImage: post.seo.ogImage || ogImg,
    type: 'article',
  });

  if ('robots' in post && post.robots) {
    const r = post.robots.toLowerCase();
    base.robots = { index: !r.includes('noindex'), follow: !r.includes('nofollow') };
  }
  base.alternates = { canonical };

  return base;
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([
    getPublishedBlogBySlug(slug),
    getPublishedBlogs(),
  ]);
  if (!post) notFound();

  const relatedBySlug = (post.relatedSlugs || [])
    .map((relSlug) => allPosts.find((p) => p.slug === relSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const relatedPosts =
    relatedBySlug.length > 0
      ? relatedBySlug
      : allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  const schemaList =
    post.seo.jsonLd && post.seo.jsonLd.length > 0
      ? post.seo.jsonLd
      : [
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.seo.description || post.excerpt,
            image: post.image
              ? post.image.startsWith('http')
                ? post.image
                : `${SITE_URL}${post.image}`
              : BUSINESS_INFO.defaultOgImage,
            author: {
              '@type': 'Organization',
              name: post.author,
            },
            publisher: {
              '@type': 'Organization',
              name: BUSINESS_INFO.name,
            },
            mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
          },
        ];

  return (
    <>
      {schemaList.map((schema, i) => (
        <JsonLd key={i} data={schema} />
      ))}

      <section className="post-hero-wrap">
        <div className="container">
          <nav className="post-breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep">/</span>
            <Link href="/blog">Blog</Link>
            {post.category && (
              <>
                <span className="sep">/</span>
                <Link href={`/blog?cat=${encodeURIComponent(post.category)}`}>{post.category}</Link>
              </>
            )}
          </nav>

          {post.category && <span className="post-category-badge">{post.category}</span>}

          <h1 className="post-hero-title">{post.title}</h1>

          <div className="post-meta">
            <span className="post-meta-item">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              {post.dateLong}
            </span>
            {post.readTime && (
              <span className="post-meta-item">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                {post.readTime}
              </span>
            )}
            <span className="post-meta-item author-tag">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              {post.author}
            </span>
          </div>
        </div>
      </section>

      <section className="post-body-wrap">
        <div className="container">
          <div className="post-layout-grid">
            <article className="post-main-column">
              {post.image && (
                <div className="post-featured-wrapper">
                  <img
                    src={post.image}
                    alt={post.title}
                    loading="eager"
                    className="post-featured-img"
                  />
                </div>
              )}

              <div
                className="post-content"
                dangerouslySetInnerHTML={{ __html: post.contentHtml }}
              />

              {post.faqs.length > 0 && (
                <div className="post-faqs-block">
                  <h3 className="post-faqs-title">Frequently Asked Questions</h3>
                  <div className="faq-accordion-list">
                    {post.faqs.map((faq) => (
                      <details key={faq.question} className="post-faq-item">
                        <summary>{faq.question}</summary>
                        <div className="post-faq-answer">
                          <p>{faq.answer}</p>
                        </div>
                      </details>
                    ))}
                  </div>
                </div>
              )}

              <div className="post-bottom-nav">
                <Link href="/blog" className="btn-back-link">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="19" y1="12" x2="5" y2="12" />
                    <polyline points="12 19 5 12 12 5" />
                  </svg>
                  Back to All Articles
                </Link>
              </div>
            </article>

            <aside className="post-sidebar-column">
              <SidebarConsultationForm turnstileSiteKey={getTurnstileSiteKey()} />

              {relatedPosts.length > 0 && (
                <div className="sidebar-widget-card sidebar-articles-widget">
                  <h3 className="widget-card-heading">Related Articles</h3>
                  <div className="sidebar-posts-list">
                    {relatedPosts.map((rel) => (
                      <Link
                        key={rel.slug}
                        href={`/blog/${rel.slug}`}
                        className="sidebar-post-item"
                      >
                        {rel.image && (
                          <div className="sidebar-post-thumb">
                            <img src={rel.image} alt={rel.title} loading="lazy" />
                          </div>
                        )}
                        <div className="sidebar-post-info">
                          <span className="sidebar-post-cat">{rel.category}</span>
                          <h4 className="sidebar-post-title">{rel.title}</h4>
                          <span className="sidebar-post-date">{rel.dateShort}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="sidebar-widget-card sidebar-contact-widget">
                <h3 className="widget-card-heading">Questions? Talk to Us</h3>
                <p className="sidebar-contact-text">
                  We are here to help you choose the right treatment with zero pressure.
                </p>
                <a href={BUSINESS_INFO.phoneHref} className="sidebar-phone-btn">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  {BUSINESS_INFO.phone}
                </a>
              </div>
            </aside>
          </div>

          {relatedPosts.length > 0 && (
            <section className="post-bottom-related">
              <div className="section-title-wrap">
                <span className="section-badge">Keep Reading</span>
                <h3 className="section-heading">More Aesthetic Insights</h3>
              </div>
              <div className="related-articles-grid">
                {relatedPosts.map((rel) => (
                  <article key={rel.slug} className="related-article-card">
                    <Link href={`/blog/${rel.slug}`} className="related-article-link">
                      {rel.image && (
                        <div className="related-img-wrap">
                          <img src={rel.image} alt={rel.title} loading="lazy" />
                        </div>
                      )}
                      <div className="related-body">
                        <span className="related-cat">{rel.category}</span>
                        <h4 className="related-title">{rel.title}</h4>
                        <span className="related-date">{rel.dateLong}</span>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </section>
    </>
  );
}
