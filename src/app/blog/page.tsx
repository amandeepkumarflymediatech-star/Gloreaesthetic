import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { getBeautySalonGraphSchema, SITE_URL } from '@/data/site';
import { getPublishedBlogCategories, getPublishedBlogs } from '@/lib/content';
import { getDynamicCustomJsonLd, getDynamicPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const PAGE_TITLE = 'Beauty & Skin Care Tips Chestermere | Glore Blog';
const PAGE_DESCRIPTION =
  'Read skincare tips, facial guides and beauty advice from Glore Aesthetic in Chestermere to keep your skin healthy, glowing and refreshed.';

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata('/blog', {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  });
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  const { cat } = await searchParams;
  const activeCat = cat || '';

  const [allPosts, categories, customJsonLd] = await Promise.all([
    getPublishedBlogs(),
    getPublishedBlogCategories(),
    getDynamicCustomJsonLd('/blog'),
  ]);

  const posts = activeCat
    ? allPosts.filter((p) => p.category.toLowerCase() === activeCat.toLowerCase())
    : allPosts;

  const schema =
    customJsonLd || getBeautySalonGraphSchema(PAGE_TITLE, PAGE_DESCRIPTION, `${SITE_URL}/blog`);

  return (
    <>
      <JsonLd data={schema} />

      <section className="blog-hero">
        <div className="container">
          <p
            style={{
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '2px',
              textTransform: 'uppercase',
              color: 'var(--color-accent)',
              marginBottom: '10px',
            }}
          >
            Our Journal
          </p>
          <h1>
            Skincare Tips &amp; <em>Expert Advice</em>
          </h1>
          <p>Insights, guides, and treatment wisdom from the Glore Aesthetic team.</p>

          <div className="blog-filter" style={{ marginTop: '28px' }}>
            <Link href="/blog" className={!activeCat ? 'active' : undefined}>
              All
            </Link>
            {categories.map((category) => (
              <Link
                key={category}
                href={`/blog?cat=${encodeURIComponent(category)}`}
                className={
                  activeCat.toLowerCase() === category.toLowerCase() ? 'active' : undefined
                }
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="blog-section">
        <div className="container">
          <div className="blog-grid">
            {posts.map((post) => (
              <article key={post.slug} className="blog-card">
                {post.image && (
                  <Link href={`/blog/${post.slug}`}>
                    <img
                      src={post.image}
                      alt={post.title}
                      className="blog-card-img"
                      loading="lazy"
                    />
                  </Link>
                )}
                <div className="blog-card-body">
                  {post.category && <span className="blog-card-cat">{post.category}</span>}
                  <h2 className="blog-card-title">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>
                  {post.excerpt && <p className="blog-card-excerpt">{post.excerpt}</p>}
                  <div className="blog-card-meta">
                    <span>{post.dateShort}</span>
                    {post.readTime && <span>· {post.readTime}</span>}
                  </div>
                  <Link href={`/blog/${post.slug}`} className="blog-card-read-more">
                    Read More →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
