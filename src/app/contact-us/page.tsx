import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactForm } from '@/components/ContactForm';
import { JsonLd } from '@/components/JsonLd';
import {
  BUSINESS_INFO,
  getBeautySalonGraphSchema,
  SITE_URL,
} from '@/data/site';
import { getDynamicCustomJsonLd, getDynamicPageMetadata } from '@/lib/seo';
import { getTurnstileSiteKey } from '@/lib/turnstile';

const PAGE_TITLE = 'Contact Glore Aesthetic | Beauty Salon Chestermere';
const PAGE_DESCRIPTION =
  'Contact Glore Aesthetic in Chestermere to book facials, waxing, brow services and skin treatments. Call, email or visit us today.';

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata('/contact-us', {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  });
}

export default async function ContactUsPage() {
  const customJsonLd = await getDynamicCustomJsonLd('/contact-us');
  const schema =
    customJsonLd ||
    getBeautySalonGraphSchema(PAGE_TITLE, PAGE_DESCRIPTION, `${SITE_URL}/contact-us`);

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
            <span>Contact</span>
          </div>
          <span className="section-label">Get In Touch</span>
          <h1>
            Contact <em style={{ fontStyle: 'italic', color: 'var(--color-accent)' }}>Us</em>
          </h1>
          <p>We&apos;d love to hear from you — reach out with any questions</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="contact-grid">
            <div className="reveal">
              <span className="section-label">Reach Us</span>
              <h2 className="section-title" style={{ marginBottom: '28px' }}>
                We&apos;re Here <em>For You</em>
              </h2>
              <div className="contact-info-cards">
                <div className="contact-info-card">
                  <i className="ph ph-map-pin" />
                  <div>
                    <h4>Address</h4>
                    <p>
                      214 West Creek Mews, T1X1S1
                      <br />
                      Chestermere, AB, Canada
                    </p>
                  </div>
                </div>
                <div className="contact-info-card">
                  <i className="ph ph-phone" />
                  <div>
                    <h4>Phone</h4>
                    <p>
                      <a href={BUSINESS_INFO.phoneHref}>{BUSINESS_INFO.phone}</a>
                    </p>
                  </div>
                </div>
                <div className="contact-info-card">
                  <i className="ph ph-envelope" />
                  <div>
                    <h4>Email</h4>
                    <p>
                      <a href={BUSINESS_INFO.emailHref}>{BUSINESS_INFO.email}</a>
                    </p>
                  </div>
                </div>
                <div className="contact-info-card">
                  <i className="ph ph-clock" />
                  <div>
                    <h4>Hours</h4>
                    <p>
                      Monday – Sunday
                      <br />
                      9:00 AM – 7:00 PM
                    </p>
                  </div>
                </div>
                <div className="contact-info-card">
                  <i className="ph ph-share-network" />
                  <div>
                    <h4>Social Media</h4>
                    <div className="contact-social-links">
                      <a href={BUSINESS_INFO.instagram} target="_blank" rel="noopener noreferrer">
                        <i className="ph ph-instagram-logo" /> {BUSINESS_INFO.instagramHandle}
                      </a>
                      <a href={BUSINESS_INFO.facebook} target="_blank" rel="noopener noreferrer">
                        <i className="ph ph-facebook-logo" /> {BUSINESS_INFO.facebookHandle}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="reveal reveal-delay-1">
              <ContactForm turnstileSiteKey={getTurnstileSiteKey()} />
            </div>
          </div>

          <div className="map-embed reveal" style={{ marginTop: '60px' }}>
            <iframe
              src={BUSINESS_INFO.mapEmbedUrl}
              width="600"
              height="450"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              title="Glore Aesthetic Location"
            />
          </div>
        </div>
      </section>
    </>
  );
}
